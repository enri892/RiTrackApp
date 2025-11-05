// App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import AuthProvider from "./components/AuthProvider";
import ProtectedRoute from "./components/ProtectedRoute";
import TenantSelector from "./components/TenantSelector";
import MapPage from "./pages/MapPage";
import OnboardingPage from "./pages/OnboardingPage";
import { DarkModeProvider } from "./context/DarkModeContext";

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
 */
function App() {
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
