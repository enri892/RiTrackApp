/**
 * Utilidades de autenticación para RiTrack
 *
 * Maneja la recepción y validación de tokens JWT desde HargosWeb
 */

import { clearActiveCitiesCache } from '../services/tenantService';

const TOKEN_KEY = 'ritrack_jwt';
const TENANT_ID_KEY = 'ritrack_tenant_id';

/**
 * Guarda el JWT y tenant ID en localStorage
 */
export const saveAuthData = (jwt, tenantId) => {
  localStorage.setItem(TOKEN_KEY, jwt);
  localStorage.setItem(TENANT_ID_KEY, tenantId.toString());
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
 * Extrae parámetros de URL (token y tenantId)
 */
export const extractAuthParamsFromURL = () => {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token');
  const tenantId = params.get('tenantId');

  return {
    token,
    tenantId: tenantId ? parseInt(tenantId, 10) : null,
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
