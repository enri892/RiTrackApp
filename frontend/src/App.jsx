// App.jsx
import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AuthProvider from "./components/AuthProvider";
import ProtectedRoute from "./components/ProtectedRoute";
import TenantSelector from "./components/TenantSelector";
import MapPage from "./pages/MapPage";
import OnboardingPage from "./pages/OnboardingPage";
import { DarkModeProvider } from "./context/DarkModeContext";
import RiderLimitExceededModal from "./components/common/RiderLimitExceededModal";
import { getRiderLimitInfo } from "./services/tenantService";
import { initVisibilityRefresh, initProactiveRefresh, hasAuthData } from "./utils/auth";

/**
 * RiTrack App - Multi-Tenant SAAS Application
 *
 * Flujo de Autenticación:
 * 1. AuthProvider recibe token y tenantId desde HargosWeb (URL params)
 * 2. Valida el token con el backend
 * 3. Si el usuario tiene múltiples tenants → muestra TenantSelector
 * 4. Usuario selecciona organización → redirige a /
 * 5. ProtectedRoute verifica si el tenant está configurado
 * 6. Si no está configurado → redirige a /onboarding
 * 7. Si está configurado → permite acceso a dashboard
 *
 * Estructura de Rutas (Multi-Tenant):
 * - "/" → MapPage (dashboard) - PROTEGIDA
 * - "/onboarding" → OnboardingPage - PÚBLICA
 * - "/select-tenant" → TenantSelector (si múltiples tenants)
 *
 * NOTA: El tenant se identifica por el token JWT, NO por la URL
 *
 * BLOQUEO POR LÍMITE DE RIDERS:
 * - Verifica cada 10 segundos si el período de gracia expiró
 * - Si expiró: Renderiza SOLO el modal de bloqueo (sin la app)
 * - Imposible bypasear eliminando el modal porque no hay nada detrás
 */
function App() {
  const [isAppBlocked, setIsAppBlocked] = useState(false);
  const [blockInfo, setBlockInfo] = useState(null);
  const [isCheckingLimits, setIsCheckingLimits] = useState(true);

  // Verificar límites de riders
  const checkRiderLimits = async () => {
    try {
      // 🔥 CRÍTICO: Si vienen parámetros de URL (token/tenantId), skip verificación
      // Esto permite que AuthProvider actualice el localStorage primero
      const urlParams = new URLSearchParams(window.location.search);
      const urlToken = urlParams.get('token');
      const urlTenantId = urlParams.get('tenantId');

      if (urlToken || urlTenantId) {
        setIsCheckingLimits(false);
        return;
      }

      // Solo verificar si hay token y tenantId (usuario autenticado)
      const token = localStorage.getItem('ritrack_jwt');
      const tenantId = localStorage.getItem('ritrack_tenant_id');

      if (!token || !tenantId) {
        setIsCheckingLimits(false);
        return;
      }

      const limitData = await getRiderLimitInfo();

      // Si hay warning y está expirado -> BLOQUEAR APLICACIÓN
      if (limitData.warning && limitData.warning.isExpired) {
        setIsAppBlocked(true);
        setBlockInfo({
          currentCount: limitData.currentCount,
          limit: limitData.limit,
          excessCount: limitData.warning.excessCount,
          warning: limitData.warning
        });
      } else {
        setIsAppBlocked(false);
        setBlockInfo(null);
      }
    } catch (error) {
      console.error('❌ [App] Error verificando límites:', error);
      // En caso de error, no bloquear (fail-open)
      setIsAppBlocked(false);
    } finally {
      setIsCheckingLimits(false);
    }
  };

  // Verificar solo al montar y cuando cambia el tenant
  useEffect(() => {
    checkRiderLimits();

    // 🔥 CRÍTICO: Listener para evento personalizado cuando AuthProvider actualiza tenant
    // Este evento se dispara desde AuthProvider después de guardar el token
    const handleTenantChange = () => {
      setTimeout(() => checkRiderLimits(), 500); // Small delay para asegurar que ambos valores se actualicen
    };

    window.addEventListener('ritrack:tenant-changed', handleTenantChange);

    return () => {
      window.removeEventListener('ritrack:tenant-changed', handleTenantChange);
    };
  }, []);

  // 🔥 AUTO-REFRESH: Inicializar refresh proactivo y listener de visibilidad
  useEffect(() => {
    // Solo inicializar si hay datos de autenticación
    if (!hasAuthData()) {
      return;
    }

    console.log('[App] Inicializando auto-refresh de tokens...');

    // Inicializar refresh proactivo (cada 4 minutos)
    const cleanupProactive = initProactiveRefresh();

    // Inicializar listener de visibilidad (refresh al volver a la pestaña)
    const cleanupVisibility = initVisibilityRefresh();

    return () => {
      cleanupProactive();
      cleanupVisibility();
    };
  }, []);

  // Si está bloqueado, renderizar SOLO el modal (sin la app)
  if (isAppBlocked && blockInfo) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        zIndex: 999999
      }}>
        <RiderLimitExceededModal
          forceOpen={true}
          limitInfo={blockInfo}
        />
      </div>
    );
  }

  // Si está verificando, mostrar loader
  if (isCheckingLimits) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1a1a1a',
        color: 'white'
      }}>
        <div>Verificando límites...</div>
      </div>
    );
  }

  // Aplicación normal
  return (
    <DarkModeProvider>
      <AuthProvider>
        <Routes>
        {/* Dashboard de riders (PROTEGIDA) */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MapPage />
            </ProtectedRoute>
          }
        />

        {/* Onboarding del tenant (PÚBLICA con auth) */}
        <Route path="/onboarding" element={<OnboardingPage />} />

        {/* Selector de tenant (multi-tenant support) */}
        <Route path="/select-tenant" element={<TenantSelector />} />

        {/* Cualquier otra ruta redirige al dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </AuthProvider>
    </DarkModeProvider>
  );
}

export default App;
