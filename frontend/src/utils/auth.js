/**
 * Utilidades de autenticación para RiTrack
 *
 * Maneja la recepción y validación de tokens JWT desde HargosWeb
 * Incluye auto-refresh de tokens cuando expiran
 */

import { jwtDecode } from 'jwt-decode';
import { clearActiveCitiesCache } from '../services/tenantService';

const TOKEN_KEY = 'ritrack_jwt';
const TENANT_ID_KEY = 'ritrack_tenant_id';
const REFRESH_TOKEN_KEY = 'ritrack_refresh_token';

// URL del servicio de autenticación (HargosAuth)
const AUTH_API_URL = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:8081/api';

// Control de refresh concurrentes
let isRefreshing = false;
let refreshPromise = null;

/**
 * Guarda el JWT, tenant ID y opcionalmente refresh token en localStorage
 */
export const saveAuthData = (jwt, tenantId, refreshToken = null) => {
  localStorage.setItem(TOKEN_KEY, jwt);
  localStorage.setItem(TENANT_ID_KEY, tenantId.toString());

  // Guardar refresh token si se proporciona
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    console.log('[AUTH] Refresh token guardado');
  }
};

/**
 * Obtiene el JWT del localStorage
 */
export const getJWT = () => {
  return localStorage.getItem(TOKEN_KEY);
};

/**
 * Obtiene el tenant ID del localStorage
 */
export const getTenantId = () => {
  const tenantId = localStorage.getItem(TENANT_ID_KEY);
  return tenantId ? parseInt(tenantId, 10) : null;
};

/**
 * Limpia los datos de autenticación
 * IMPORTANTE: También limpia el cache de ciudades y filtros para evitar problemas multitenant
 */
export const clearAuthData = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TENANT_ID_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);

  // 🔥 CRÍTICO: Limpiar cache de ciudades al hacer logout
  // Evita que un tenant vea las ciudades de otro tenant
  clearActiveCitiesCache();

  // 🔥 CRÍTICO: Limpiar filtros guardados al hacer logout
  // Evita que los filtros persistan entre sesiones o cuentas
  localStorage.removeItem('ritrack_filter_formData');
  localStorage.removeItem('ritrack_filter_idrider');
  localStorage.removeItem('ritrack_filter_tenantId');
};

/**
 * Verifica si hay datos de autenticación guardados
 */
export const hasAuthData = () => {
  return !!getJWT() && !!getTenantId();
};

/**
 * Extrae parámetros de URL (token, tenantId y refreshToken)
 */
export const extractAuthParamsFromURL = () => {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token');
  const tenantId = params.get('tenantId');
  const refreshToken = params.get('refreshToken');

  return {
    token,
    tenantId: tenantId ? parseInt(tenantId, 10) : null,
    refreshToken,
  };
};

/**
 * Limpia los parámetros de la URL sin recargar la página
 */
export const cleanURLParams = () => {
  const url = new URL(window.location.href);
  url.search = '';
  window.history.replaceState({}, '', url);
};

// ============================================
// FUNCIONES DE ROLES Y PERMISOS
// ============================================

/**
 * Decodifica el JWT y obtiene la información del usuario
 * @returns {Object|null} Datos decodificados del token o null si hay error
 */
export const getDecodedToken = () => {
  const token = getJWT();

  if (!token) {
    return null;
  }

  try {
    const decoded = jwtDecode(token);
    return decoded;
  } catch (error) {
    console.error('[AUTH] Error decodificando token:', error);
    return null;
  }
};

/**
 * Obtiene los roles del usuario actual
 * IMPORTANTE: Los roles están en decoded.tenants[].role
 * @returns {string[]} Array de roles únicos, ej: ['TENANT_ADMIN', 'USER']
 */
export const getUserRoles = () => {
  const decoded = getDecodedToken();

  // Si tiene campo roles directo (legacy)
  if (decoded?.roles && Array.isArray(decoded.roles)) {
    return decoded.roles;
  }

  // Extraer roles del array tenants
  if (decoded?.tenants && Array.isArray(decoded.tenants)) {
    const roles = decoded.tenants.map(tenant => tenant.role).filter(Boolean);
    const uniqueRoles = [...new Set(roles)];
    return uniqueRoles;
  }

  return [];
};

/**
 * Verifica si el usuario tiene un rol específico
 * @param {string} role - Rol a verificar (ej: 'TENANT_ADMIN')
 * @returns {boolean}
 */
export const hasRole = (role) => {
  const roles = getUserRoles();
  return roles.includes(role);
};

/**
 * Verifica si el usuario es TENANT_ADMIN
 * @returns {boolean}
 */
export const isTenantAdmin = () => {
  return hasRole('TENANT_ADMIN');
};

/**
 * Verifica si el usuario es USER normal (sin privilegios de admin)
 * @returns {boolean}
 */
export const isUser = () => {
  return hasRole('USER') && !hasRole('TENANT_ADMIN');
};

/**
 * Obtiene el rol del usuario para el tenant actualmente seleccionado
 * @returns {string|null} El rol del usuario en el tenant actual o null
 */
export const getRoleForCurrentTenant = () => {
  const decoded = getDecodedToken();
  const currentTenantId = getTenantId();

  if (!decoded || !currentTenantId) {
    return null;
  }

  // Buscar el tenant actual en el array de tenants del JWT
  if (decoded.tenants && Array.isArray(decoded.tenants)) {
    const currentTenant = decoded.tenants.find(
      t => t.tenantId === currentTenantId || t.tenantId === String(currentTenantId)
    );
    return currentTenant?.role || null;
  }

  return null;
};

/**
 * Verifica si el usuario es TENANT_ADMIN en el tenant actualmente seleccionado
 * @returns {boolean}
 */
export const isTenantAdminForCurrentTenant = () => {
  const role = getRoleForCurrentTenant();
  return role === 'TENANT_ADMIN';
};

/**
 * Verifica si el usuario es USER (no admin) en el tenant actualmente seleccionado
 * @returns {boolean}
 */
export const isUserForCurrentTenant = () => {
  const role = getRoleForCurrentTenant();
  return role === 'USER';
};

/**
 * Obtiene información completa del usuario actual
 * @returns {Object|null} Información del usuario o null si no está autenticado
 */
export const getCurrentUser = () => {
  const decoded = getDecodedToken();
  if (!decoded) return null;

  const roles = getUserRoles();

  // Extraer tenant IDs del array de tenants
  const tenantIds = decoded.tenants
    ? decoded.tenants.map(t => t.tenantId).filter(Boolean)
    : (decoded.tenantIds || []);

  // Obtener información completa de tenants
  const tenants = decoded.tenants || [];

  return {
    userId: decoded.userId,
    email: decoded.sub || decoded.email,
    fullName: decoded.fullName || decoded.sub,
    tenantIds: tenantIds,
    tenants: tenants, // Array completo con {role, tenantName, tenantId, appName}
    roles: roles,
    isTenantAdmin: roles.includes('TENANT_ADMIN'),
    isUser: roles.includes('USER')
  };
};

/**
 * Verifica si el token ha expirado
 * @returns {boolean}
 */
export const isTokenExpired = () => {
  const decoded = getDecodedToken();
  if (!decoded || !decoded.exp) return true;

  const currentTime = Date.now() / 1000;
  return decoded.exp < currentTime;
};

/**
 * Verifica si el token necesita ser refrescado
 * (expira en menos de 10 minutos o ya expiró)
 * @returns {boolean}
 */
export const shouldRefreshToken = () => {
  const decoded = getDecodedToken();
  if (!decoded || !decoded.exp) return false;

  const currentTime = Date.now() / 1000;
  const timeUntilExpiration = decoded.exp - currentTime;

  // Refrescar si expira en menos de 10 minutos (600 segundos) o ya expiró
  return timeUntilExpiration < 600;
};

/**
 * Obtiene el refresh token del localStorage de RITRACK
 * @returns {string|null}
 */
const getRefreshToken = () => {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
};

/**
 * Refresca el access token usando el refresh token de HargosAuth
 * @returns {Promise<string|null>} Nuevo access token o null si falla
 */
export const refreshAccessToken = async () => {
  // Si ya hay un refresh en progreso, esperar a que termine
  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }

  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    console.log('[AUTH] No hay refresh token disponible');
    return null;
  }

  isRefreshing = true;

  refreshPromise = (async () => {
    try {
      console.log('[AUTH] Intentando refrescar token...');

      const response = await fetch(`${AUTH_API_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        console.error('[AUTH] Error al refrescar token:', response.status);
        return null;
      }

      const data = await response.json();

      if (data.accessToken) {
        // Guardar el nuevo token en RITRACK
        localStorage.setItem(TOKEN_KEY, data.accessToken);

        console.log('[AUTH] Token refrescado exitosamente');
        return data.accessToken;
      }

      return null;
    } catch (error) {
      console.error('[AUTH] Error en refresh token:', error);
      return null;
    } finally {
      isRefreshing = false;
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

/**
 * Asegura que el token es válido antes de hacer una petición
 * Si está expirado o próximo a expirar, intenta refrescarlo
 * @returns {Promise<string|null>} Token válido o null si no se pudo obtener
 */
export const ensureValidToken = async () => {
  if (shouldRefreshToken()) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return newToken;
    }
    // Si el refresh falló, devolver el token actual (puede que aún funcione)
  }
  return getJWT();
};

/**
 * Inicializa el listener de visibilidad para refrescar token al volver a la pestaña
 */
export const initVisibilityRefresh = () => {
  const handleVisibilityChange = async () => {
    if (document.visibilityState === 'visible' && hasAuthData()) {
      if (shouldRefreshToken()) {
        console.log('[AUTH] Pestaña visible, verificando token...');
        const newToken = await refreshAccessToken();
        if (!newToken && isTokenExpired()) {
          console.log('[AUTH] No se pudo refrescar token, redirigiendo a HargosWeb...');
          // Redirigir a HargosWeb para re-autenticación
          redirectToHargosWeb();
        }
      }
    }
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);

  // Retornar función de cleanup
  return () => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
};

/**
 * Inicia el intervalo de refresh proactivo
 * @returns {Function} Función para limpiar el intervalo
 */
export const initProactiveRefresh = () => {
  // Verificar cada 4 minutos
  const interval = setInterval(async () => {
    if (hasAuthData() && shouldRefreshToken()) {
      console.log('[AUTH] Refresh proactivo...');
      await refreshAccessToken();
    }
  }, 240000); // 4 minutos

  // Verificar inmediatamente
  if (hasAuthData() && shouldRefreshToken()) {
    refreshAccessToken();
  }

  return () => clearInterval(interval);
};

/**
 * Redirige a HargosWeb para re-autenticación
 */
export const redirectToHargosWeb = () => {
  const hargosWebUrl = import.meta.env.VITE_HARGOSWEB_URL || 'http://localhost:5173';
  clearAuthData();
  window.location.href = `${hargosWebUrl}/login?redirect=ritrack`;
};

/**
 * FUNCIÓN DE DEBUG - Ejecutar en consola del navegador
 * Muestra toda la información del token y roles
 *
 * Uso: Abre la consola del navegador y ejecuta:
 * window.debugAuth()
 */
export const debugAuth = () => {
  console.group('[AUTH DEBUG] Información de autenticación');

  // 1. Verificar localStorage
  console.log('LocalStorage Keys:');
  console.log('  - ritrack_jwt:', !!localStorage.getItem('ritrack_jwt'));
  console.log('  - ritrack_tenant_id:', localStorage.getItem('ritrack_tenant_id'));

  // 2. Obtener token
  const token = getJWT();
  console.log('\nToken:');
  if (!token) {
    console.error('NO HAY TOKEN EN LOCALSTORAGE');
    console.groupEnd();
    return;
  }
  console.log('  Primeros 50 caracteres:', token.substring(0, 50) + '...');
  console.log('  Longitud total:', token.length);

  // 3. Decodificar token
  console.log('\nDecodificando token...');
  try {
    const decoded = jwtDecode(token);
    console.log('Token decodificado exitosamente:');
    console.log(decoded);

    // 4. Verificar campos importantes
    console.log('\nCampos del token:');
    console.log('  - sub (email):', decoded.sub);
    console.log('  - userId:', decoded.userId);
    console.log('  - fullName:', decoded.fullName);
    console.log('  - tenants:', decoded.tenants);
    console.log('  - iat (issued at):', decoded.iat ? new Date(decoded.iat * 1000).toLocaleString() : 'N/A');
    console.log('  - exp (expires):', decoded.exp ? new Date(decoded.exp * 1000).toLocaleString() : 'N/A');

    // 5. Verificar expiración
    const isExpired = isTokenExpired();
    console.log('\nEstado del token:');
    console.log('  - Expirado:', isExpired ? 'SI (NECESITAS RE-LOGIN)' : 'NO (valido)');

    if (!isExpired && decoded.exp) {
      const now = Date.now() / 1000;
      const timeLeft = decoded.exp - now;
      const hoursLeft = Math.floor(timeLeft / 3600);
      const minutesLeft = Math.floor((timeLeft % 3600) / 60);
      console.log('  - Tiempo restante:', `${hoursLeft}h ${minutesLeft}m`);
    }

    // 6. Verificar roles
    console.log('\nRoles del usuario:');
    const roles = getUserRoles();
    if (!roles || roles.length === 0) {
      console.error('NO HAY ROLES EN EL TOKEN');
      console.warn('El JWT debe incluir roles en decoded.tenants[].role');
    } else {
      console.log('Roles encontrados:', roles);
      console.log('  - isTenantAdmin:', isTenantAdmin());
      console.log('  - isUser:', isUser());

      // Mostrar tenants individuales
      if (decoded.tenants && decoded.tenants.length > 0) {
        console.log('\nTenants del usuario:');
        decoded.tenants.forEach((tenant, index) => {
          console.log(`  ${index + 1}. ${tenant.tenantName} (ID: ${tenant.tenantId})`);
          console.log(`     - Rol: ${tenant.role}`);
          console.log(`     - App: ${tenant.appName}`);
        });
      }
    }

    // 7. Usuario actual
    console.log('\ngetCurrentUser():');
    const user = getCurrentUser();
    console.log(user);

  } catch (error) {
    console.error('ERROR AL DECODIFICAR TOKEN:', error);
    console.error('El token parece ser invalido o corrupto');
  }

  console.groupEnd();

  return {
    token: !!token,
    decoded: getDecodedToken(),
    roles: getUserRoles(),
    isAdmin: isTenantAdmin(),
    currentUser: getCurrentUser()
  };
};

// Exponer debugAuth globalmente para fácil acceso desde consola
if (typeof window !== 'undefined') {
  window.debugAuth = debugAuth;
}
