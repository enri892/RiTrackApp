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
      const { token, tenantId } = extractAuthParamsFromURL();

      if (token) {
        console.log('[AuthProvider] Token recibido desde HargosWeb');

        // Guardar token y tenantId en localStorage
        // Si viene tenantId, guardarlo; sino usar 0 y luego mostrar TenantSelector
        saveAuthData(token, tenantId || 0);

        // Limpiar URL
        cleanURLParams();

        // Redirigir a la raíz - ProtectedRoute manejará si necesita TenantSelector u onboarding
        console.log('[AuthProvider] Redirigiendo a aplicación');
        navigate('/', { replace: true });
        setLoading(false);
        return;
      }

      // 2. Verificar si hay JWT guardado (usuario retornando)
      const jwt = getJWT();

      if (!jwt) {
        console.error('[AuthProvider] No hay JWT');
        setError('No se encontraron datos de autenticación. Por favor, accede desde HargosWeb.');
        setLoading(false);
        return;
      }

      console.log('[AuthProvider] JWT encontrado - usuario retornando');

      // Si ya hay un JWT, dejar que las rutas manejen la navegación
      // ProtectedRoute verificará el acceso al tenant específico

      setLoading(false);
    } catch (err) {
      console.error('[AuthProvider] Error en inicialización:', err);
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
          onClick={() => window.location.href = 'http://localhost:3000/dashboard/applications'}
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
