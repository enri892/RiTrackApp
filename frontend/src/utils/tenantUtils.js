/**
 * Utilidades para manejo de tenants en RiTrack
 * Extrae información de tenants desde el JWT y gestiona el contexto actual
 */

/**
 * Decodifica un JWT sin validar la firma (solo para lectura de claims)
 * @param {string} token - JWT token
 * @returns {object} - Decoded payload
 */
const decodeJWT = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('[TenantUtils] Error decoding JWT:', error);
    return null;
  }
};

/**
 * Extrae la lista de tenants de RiTrack desde el JWT
 * @param {string} token - JWT token
 * @returns {Array} - Lista de tenants [{tenantId, tenantName, role}]
 */
export const extractTenantsFromJWT = (token) => {
  if (!token) {
    console.warn('[TenantUtils] No token provided');
    return [];
  }

  const payload = decodeJWT(token);
  if (!payload || !payload.tenants) {
    console.warn('[TenantUtils] No tenants found in JWT');
    return [];
  }

  // Filtrar solo tenants de RiTrack
  const ritrackTenants = payload.tenants.filter(
    (t) => t.appName === 'RiTrack'
  );

  return ritrackTenants.map((t) => ({
    tenantId: t.tenantId,
    tenantName: t.tenantName,
    appName: t.appName,
    role: t.role,
    // Extraer nombre corto de la organización (ej: "giinc-ritrack" -> "giinc")
    orgShortName: extractOrgShortName(t.tenantName),
  }));
};

/**
 * Extrae el nombre corto de la organización desde el tenant name
 * Ej: "giinc-ritrack" -> "giinc", "arendel-ritrack" -> "arendel"
 * Si no tiene "-", devuelve el nombre completo (ej: "GiINC" -> "GiINC")
 * @param {string} tenantName
 * @returns {string}
 */
export const extractOrgShortName = (tenantName) => {
  if (!tenantName) return '';

  // Si contiene "-", extraer la primera parte
  if (tenantName.includes('-')) {
    const parts = tenantName.split('-');
    return parts[0] || tenantName;
  }

  // Si no contiene "-", devolver el nombre completo
  return tenantName;
};

/**
 * Obtiene información del usuario desde el JWT
 * @param {string} token - JWT token
 * @returns {object} - {userId, email}
 */
export const extractUserInfoFromJWT = (token) => {
  if (!token) return null;

  const payload = decodeJWT(token);
  if (!payload) return null;

  return {
    userId: payload.userId,
    email: payload.email,
  };
};

/**
 * Verifica si un usuario tiene acceso a un tenant específico
 * @param {string} token - JWT token
 * @param {number} tenantId - ID del tenant a verificar
 * @returns {boolean}
 */
export const hasAccessToTenant = (token, tenantId) => {
  const tenants = extractTenantsFromJWT(token);
  return tenants.some((t) => t.tenantId === tenantId);
};

/**
 * Obtiene el tenant por nombre corto de organización
 * @param {string} token - JWT token
 * @param {string} orgShortName - Nombre corto (ej: "giinc")
 * @returns {object|null} - Tenant object o null
 */
export const getTenantByOrgName = (token, orgShortName) => {
  const tenants = extractTenantsFromJWT(token);
  // Comparación case-insensitive
  return tenants.find((t) => t.orgShortName.toLowerCase() === orgShortName.toLowerCase()) || null;
};

/**
 * Obtiene el tenant por ID
 * @param {string} token - JWT token
 * @param {number} tenantId - ID del tenant
 * @returns {object|null} - Tenant object o null
 */
export const getTenantById = (token, tenantId) => {
  const tenants = extractTenantsFromJWT(token);
  return tenants.find((t) => t.tenantId === tenantId) || null;
};
