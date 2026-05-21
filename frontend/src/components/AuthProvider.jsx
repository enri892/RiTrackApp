import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  extractAuthParamsFromURL,
  saveAuthData,
  cleanURLParams,
  hasAuthData,
  getJWT,
  getTenantId,
  clearAuthData,
} from '../utils/auth';
import { debugAuthState, autoFixTenantId } from '../utils/debugAuth';
import { clearActiveCitiesCache } from '../services/tenantService';
import { HARGOS_AUTH_ROUTES } from '../config/urls';

/**
 * AuthProvider Component - Multi-Tenant
 *
 * Componente que envuelve la aplicación y maneja:
 * 1. Recepción de token desde URL (desde HargosWeb)
 * 2. Validación básica del token (existencia)
 * 3. Redirección a TenantSelector (/) para selección de organización
 *
 * Nota: La validación completa de tenant y onboarding se hace en ProtectedRoute
 */
const AuthProvider = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      // 1. Verificar si vienen parámetros en la URL (desde HargosWeb)
      const { token, tenantId, refreshToken } = extractAuthParamsFromURL();

      if (token) {
        // 🔥 CRÍTICO: Limpiar cache de ciudades ANTES de guardar nuevo token
        // Esto previene que un tenant vea las ciudades del tenant anterior
        clearActiveCitiesCache();

        // Guardar token, tenantId y refreshToken (para auto-refresh)
        saveAuthData(token, tenantId || 0, refreshToken);
        cleanURLParams();
        debugAuthState();

        // 🔥 CRÍTICO: Disparar evento personalizado para notificar cambio de tenant
        // Esto permite que App.jsx re-verifique los límites con el nuevo tenant
        const event = new CustomEvent('ritrack:tenant-changed', {
          detail: { tenantId: tenantId || 0 }
        });
        window.dispatchEvent(event);

        navigate('/', { replace: true });
        setLoading(false);
        return;
      }

      const jwt = getJWT();

      if (!jwt) {
        setError('No se encontraron datos de autenticación. Por favor, accede desde HargosWeb.');
        setLoading(false);
        return;
      }

      debugAuthState();

      const wasFixed = autoFixTenantId();
      if (wasFixed) {
        window.location.reload();
        return;
      }

      setLoading(false);
    } catch (err) {
      setError(err.message || 'Error al inicializar la aplicación');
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
        <p style={{ color: '#666' }}>Cargando RiTrack...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
        gap: '1rem',
        padding: '2rem',
        textAlign: 'center',
      }}>
        <h1 style={{ color: '#e74c3c', fontSize: '1.5rem' }}>Error de Autenticación</h1>
        <p style={{ color: '#666' }}>{error}</p>
        <button
          onClick={() => window.location.href = HARGOS_AUTH_ROUTES.DASHBOARD}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#3498db',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: 'pointer',
            fontSize: '1rem',
          }}
        >
          Volver a HargosWeb
        </button>
      </div>
    );
  }

  return children;
};

export default AuthProvider;
