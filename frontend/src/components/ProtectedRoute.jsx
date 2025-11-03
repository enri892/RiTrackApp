import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { hasAuthData, getJWT, getTenantId, clearAuthData } from '../utils/auth';

/**
 * ProtectedRoute Component - RiTrack Multi-Tenant
 *
 * Protege rutas verificando:
 * 1. Que el usuario tenga token JWT válido
 * 2. Que haya un tenantId seleccionado (guardado en localStorage)
 * 3. Que el tenant esté configurado (onboarding completado)
 *
 * Si el tenant no está configurado, redirige a /onboarding
 * NOTA: Ya NO usa orgName de la URL, todo se maneja por JWT + tenantId en localStorage
 */
const ProtectedRoute = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    checkAccess();
  }, [location.pathname]); // Re-verificar en cada cambio de ruta

  const checkAccess = async () => {
    try {
      // 1. Verificar que hay JWT
      const jwt = getJWT();
      if (!jwt) {
        console.error('[ProtectedRoute] No JWT found');
        clearAuthData();
        window.location.href = 'http://localhost:3000/dashboard/applications';
        return;
      }

      // 2. Verificar que hay tenantId seleccionado
      const tenantId = getTenantId();
      if (!tenantId) {
        console.error('[ProtectedRoute] No tenantId found, redirecting to tenant selector');
        navigate('/select-tenant', { replace: true });
        setLoading(false);
        return;
      }

      console.log('[ProtectedRoute] Tenant ID:', tenantId);

      // 3. Verificar estado de onboarding con backend
      const response = await fetch('http://localhost:8080/api/v1/tenant/onboarding/status', {
        headers: {
          'Authorization': `Bearer ${jwt}`,
          'X-Tenant-Id': tenantId.toString(),
        },
      });

      if (!response.ok) {
        console.error('[ProtectedRoute] Error verificando onboarding:', response.status);
        if (response.status === 401 || response.status === 403) {
          // Token inválido, limpiar y redirigir a HargosWeb
          clearAuthData();
          window.location.href = 'http://localhost:3000/dashboard/applications';
          return;
        }
        throw new Error('Error al verificar estado del tenant');
      }

      const data = await response.json();

      console.log('[ProtectedRoute] Estado onboarding:', data);

      // 4. Verificar si necesita configuración
      if (data.needsSetup) {
        console.log('[ProtectedRoute] Tenant necesita configuración, redirigiendo a onboarding');
        navigate('/onboarding', { replace: true });
        setLoading(false);
        return;
      }

      // 5. Todo OK, conceder acceso
      console.log('[ProtectedRoute] Acceso concedido al tenant:', tenantId);
      setHasAccess(true);
      setLoading(false);

    } catch (error) {
      console.error('[ProtectedRoute] Error verificando acceso:', error);
      navigate('/onboarding', { replace: true });
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
        gap: '1rem',
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #3498db',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }} />
        <p style={{ color: '#666' }}>Verificando acceso...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!hasAccess) {
    return null;
  }

  return children;
};

export default ProtectedRoute;
