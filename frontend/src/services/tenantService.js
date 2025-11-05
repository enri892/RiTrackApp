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
  return await tenantApi.getOnboardingStatus();
};

/**
 * Get active city IDs for the current tenant
 *
 * Strategy:
 * 1. First try to get from localStorage (cached during onboarding)
 * 2. If not in cache, fetch from backend
 * 3. If both fail, return empty array
 *
 * @returns {Promise<number[]>} Array of active city IDs
 */
export const getActiveCityIds = async () => {
  try {
    // 1. Try to get from localStorage (cached)
    const stored = localStorage.getItem('tenant_active_cities');
    if (stored) {
      try {
        const cityIds = JSON.parse(stored);
        return cityIds;
      } catch (e) {
        console.error('[TenantService] Error parsing stored active cities:', e);
      }
    }

    // 2. Fetch from backend if not cached
    try {
      const config = await getTenantConfig();

      if (config.activeCityIds && Array.isArray(config.activeCityIds)) {
        // Cache for future calls
        cacheActiveCities(config.activeCityIds);
        return config.activeCityIds;
      }
    } catch (backendError) {
    }

    // 3. Return empty array if nothing found
    return [];

  } catch (error) {
    console.error('[TenantService] Unexpected error in getActiveCityIds:', error);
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
    console.error('[TenantService] Error caching active cities:', error);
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

export default {
  getTenantConfig,
  getActiveCityIds,
  cacheActiveCities,
  clearActiveCitiesCache,
  configureTenant,
  updateTenantConfig,
  validateGlovoCredentials
};
