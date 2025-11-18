/**
 * Tenant Service
 * Handles tenant-related API calls and configuration
 */

import { tenantApi } from './api';

/**
 * Get tenant configuration including onboarding status
 * @returns {Promise<Object>} Tenant configuration
 */
export const getTenantConfig = async () => {
  // ⚡ IMPORTANTE: Usar getSettings() que devuelve activeCityIds
  // getOnboardingStatus() NO devuelve activeCityIds
  return await tenantApi.getSettings();
};

/**
 * Get active city IDs for the current tenant
 *
 * Strategy:
 * 1. ALWAYS fetch from backend to ensure tenant isolation
 * 2. Cache the result for performance (will be cleared on tenant change)
 * 3. If backend fails, return empty array
 *
 * @returns {Promise<number[]>} Array of active city IDs
 */
export const getActiveCityIds = async () => {
  try {
    // 🔥 CRÍTICO: SIEMPRE obtener desde el backend para evitar problemas multitenant
    // El cache se usa solo como respaldo temporal, pero se limpia al cambiar de tenant
    const config = await getTenantConfig();

    if (config.activeCityIds && Array.isArray(config.activeCityIds)) {
      // Cache for future calls (se limpiará al cambiar de tenant)
      cacheActiveCities(config.activeCityIds);
      return config.activeCityIds;
    }

    // Si el backend no devuelve ciudades, intentar usar cache como último recurso
    const stored = localStorage.getItem('tenant_active_cities');
    if (stored) {
      try {
        const cityIds = JSON.parse(stored);
        if (cityIds && Array.isArray(cityIds) && cityIds.length > 0) {
          return cityIds;
        }
      } catch (e) {
        // Error parsing stored cities
      }
    }

    // Return empty array if nothing found
    return [];

  } catch (error) {
    return [];
  }
};

/**
 * Cache active cities in localStorage
 * @param {number[]} cityIds - Array of city IDs
 */
export const cacheActiveCities = (cityIds) => {
  try {
    localStorage.setItem('tenant_active_cities', JSON.stringify(cityIds));
  } catch (error) {
  }
};

/**
 * Clear active cities cache
 */
export const clearActiveCitiesCache = () => {
  localStorage.removeItem('tenant_active_cities');
};

/**
 * Configure tenant (complete onboarding)
 * @param {Object} config - Configuration object
 * @param {File} config.pemFile - PEM file
 * @param {string} config.clientId - Glovo client ID
 * @param {string} config.keyId - Glovo key ID
 * @param {number} config.companyId - Glovo company ID
 * @param {number} config.contractId - Glovo contract ID
 * @param {Array<number>} config.activeCityIds - Active city IDs
 * @returns {Promise<Object>}
 */
export const configureTenant = async (config) => {
  const formData = new FormData();

  formData.append('pemFile', config.pemFile);
  formData.append('clientId', config.clientId);
  formData.append('keyId', config.keyId);
  formData.append('companyId', config.companyId.toString());
  formData.append('contractId', config.contractId.toString());

  // Handle active city IDs as array
  if (config.activeCityIds && Array.isArray(config.activeCityIds)) {
    config.activeCityIds.forEach(cityId => {
      formData.append('activeCityIds', cityId.toString());
    });
  }

  const result = await tenantApi.configure(formData);

  // Cache active cities after successful configuration
  if (config.activeCityIds && Array.isArray(config.activeCityIds)) {
    cacheActiveCities(config.activeCityIds);
  }

  return result;
};

/**
 * Update tenant configuration
 * @param {Object} config - Updated configuration
 * @returns {Promise<Object>}
 */
export const updateTenantConfig = async (config) => {
  const result = await tenantApi.updateConfig(config);

  // Update cached cities if provided
  if (config.activeCityIds && Array.isArray(config.activeCityIds)) {
    cacheActiveCities(config.activeCityIds);
  }

  return result;
};

/**
 * Get tenant settings (NEW - uses REST pattern)
 * @returns {Promise<Object>} Current tenant settings
 */
export const getTenantSettings = async () => {
  return await tenantApi.getSettings();
};

/**
 * Update tenant settings partially (NEW - uses REST pattern)
 * Only updates the fields provided in the settings object
 * @param {Object} settings - Partial settings to update
 * @param {Array<number>} settings.activeCityIds - Active city IDs (optional)
 * @param {string} settings.emailDomain - Email domain (optional)
 * @param {string} settings.emailBase - Email base (optional)
 * @param {string} settings.nameBase - Name base (optional)
 * @param {Array<number>} settings.defaultVehicleTypeIds - Default vehicle type IDs (optional)
 * @param {number} settings.companyId - Company ID (optional)
 * @param {number} settings.contractId - Contract ID (optional)
 * @param {string} settings.roosterBaseUrl - Rooster base URL (optional)
 * @param {string} settings.liveBaseUrl - Live base URL (optional)
 * @returns {Promise<Object>}
 */
export const updateTenantSettings = async (settings) => {
  const result = await tenantApi.updateSettings(settings);

  // Update cached cities if provided
  if (settings.activeCityIds && Array.isArray(settings.activeCityIds)) {
    cacheActiveCities(settings.activeCityIds);
  }

  return result;
};

/**
 * Validate Glovo credentials
 * @param {Object} credentials - Credentials to validate
 * @param {string} credentials.clientId - Glovo client ID
 * @param {string} credentials.keyId - Glovo key ID
 * @param {File} credentials.pemFile - PEM file
 * @returns {Promise<Object>}
 */
export const validateGlovoCredentials = async (credentials) => {
  // The API expects a regular POST with JSON for validation
  // Not multipart/form-data like the full configuration
  return await tenantApi.validateCredentials({
    clientId: credentials.clientId,
    keyId: credentials.keyId,
    // Note: PEM file validation might need to be handled differently
    // depending on backend implementation
  });
};

/**
 * Get rider limit information from backend
 * Uses authenticated endpoint to fetch active warning
 * @returns {Promise<Object>} { limit: number|null, currentCount: number, withinLimit: boolean, warning: Object|null }
 */
export const getRiderLimitInfo = async () => {
  try {

    // Call authenticated endpoint (JWT token will be sent automatically)
    const warningData = await tenantApi.getRiderLimitWarning();

    // Si no hay warning activo, retornar los datos del límite sin warning
    if (!warningData.isActive) {
      return {
        limit: warningData.allowedLimit,
        currentCount: warningData.currentCount || 0,
        withinLimit: true,
        warning: null
      };
    }

    // Hay warning activo
    const expiresAt = new Date(warningData.expiresAt);
    const createdAt = new Date(warningData.createdAt);
    const now = new Date();
    const isExpired = expiresAt < now;

    const warning = {
      currentCount: warningData.currentCount,
      allowedLimit: warningData.allowedLimit,
      excessCount: warningData.excessCount,
      expiresAt: expiresAt.toISOString(),
      createdAt: createdAt.toISOString(),
      isExpired: isExpired,
      isResolved: false
    };


    const result = {
      limit: warningData.allowedLimit,
      currentCount: warningData.currentCount,
      withinLimit: false, // Si hay warning, está fuera del límite
      warning
    };

    return result;

  } catch (error) {
    console.error('❌ [getRiderLimitInfo] Error:', error);
    return {
      limit: null,
      currentCount: 0,
      withinLimit: true,
      warning: null
    };
  }
};

export default {
  getTenantConfig,
  getActiveCityIds,
  cacheActiveCities,
  clearActiveCitiesCache,
  configureTenant,
  updateTenantConfig,
  validateGlovoCredentials,
  getTenantSettings,
  updateTenantSettings,
  getRiderLimitInfo // ✅ NUEVO
};
