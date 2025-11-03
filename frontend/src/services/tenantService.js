/**
 * Servicio para interactuar con los endpoints de configuración del tenant
 */

import { getJWT, getTenantId } from '../utils/auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

/**
 * Obtiene la configuración actual del tenant incluyendo ciudades activas
 *
 * @returns {Promise<object>} - Configuración del tenant
 * @throws {Error} - Si falla la petición
 */
export const getTenantConfig = async () => {
  const jwt = getJWT();
  const tenantId = getTenantId();

  if (!jwt || !tenantId) {
    throw new Error('No authentication data available');
  }

  const response = await fetch(`${API_BASE_URL}/tenant/onboarding/status`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${jwt}`,
      'X-Tenant-Id': tenantId.toString(),
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to fetch tenant configuration');
  }

  return await response.json();
};

/**
 * Obtiene las ciudades activas del tenant
 *
 * Estrategia:
 * 1. Primero intenta obtener de localStorage (guardado durante onboarding)
 * 2. Si no existe en localStorage, intenta obtener del backend
 * 3. Si ambos fallan, devuelve array vacío
 *
 * @returns {Promise<number[]>} - Array de IDs de ciudades activas
 */
export const getActiveCityIds = async () => {
  try {
    // 1. PRIMERO: Intentar obtener del localStorage (guardado durante onboarding)
    const stored = localStorage.getItem('tenant_active_cities');
    if (stored) {
      try {
        const cityIds = JSON.parse(stored);
        console.log('[TenantService] ✅ Active cities loaded from cache:', cityIds);
        return cityIds;
      } catch (e) {
        console.error('[TenantService] Error parsing stored active cities:', e);
      }
    }

    // 2. SEGUNDO: Si no hay en localStorage, intentar obtener del backend
    console.log('[TenantService] No cached cities, attempting to fetch from backend...');
    try {
      const config = await getTenantConfig();

      // Si el backend devuelve las ciudades en el config, usarlas
      if (config.activeCityIds && Array.isArray(config.activeCityIds)) {
        console.log('[TenantService] ✅ Active cities loaded from backend:', config.activeCityIds);
        // Cachear para futuras llamadas
        cacheActiveCities(config.activeCityIds);
        return config.activeCityIds;
      }
    } catch (backendError) {
      console.warn('[TenantService] Backend endpoint not available or failed:', backendError.message);
    }

    // 3. Si no hay ciudades en ningún lado, retornar array vacío
    console.warn('[TenantService] ⚠️ No active cities found for tenant (neither cache nor backend)');
    return [];

  } catch (error) {
    console.error('[TenantService] Unexpected error in getActiveCityIds:', error);
    return [];
  }
};

/**
 * Guarda las ciudades activas en localStorage (temporal)
 * Esto se usa después del onboarding para cache local
 *
 * @param {number[]} cityIds - Array de IDs de ciudades
 */
export const cacheActiveCities = (cityIds) => {
  try {
    localStorage.setItem('tenant_active_cities', JSON.stringify(cityIds));
    console.log('[TenantService] Active cities cached:', cityIds);
  } catch (error) {
    console.error('[TenantService] Error caching active cities:', error);
  }
};

/**
 * Limpia el cache de ciudades activas
 */
export const clearActiveCitiesCache = () => {
  localStorage.removeItem('tenant_active_cities');
};
