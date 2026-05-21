/**
 * Centralized API Client for RiTrack
 * Handles authentication, tenant context, and HTTP requests
 * Includes automatic token refresh on 401/403 errors
 */

import {
  getJWT,
  getTenantId,
  clearAuthData,
  refreshAccessToken,
  isTokenExpired,
  redirectToHargosWeb
} from '../utils/auth';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
export const API_URL = `${API_BASE_URL}/api/v1`;

/**
 * Custom error class for API errors
 */
class ApiError extends Error {
  constructor(message, status, response) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.response = response;
  }
}

/**
 * Get authentication headers for API requests
 * @returns {Object} Headers object with Authorization and X-Tenant-Id
 */
const getAuthHeaders = () => {
  const jwt = getJWT();
  const tenantId = getTenantId();

  if (!jwt) {
    throw new ApiError('No JWT token found. Please authenticate.', 401, null);
  }

  if (!tenantId) {
    throw new ApiError('No tenant ID found. Please select a tenant.', 400, null);
  }

  return {
    'Authorization': `Bearer ${jwt}`,
    'X-Tenant-Id': tenantId.toString(),
  };
};

/**
 * Build query string from params object
 * @param {Object} params - Query parameters
 * @returns {string} Query string
 */
const buildQueryString = (params) => {
  if (!params || Object.keys(params).length === 0) {
    return '';
  }

  const queryParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    // Skip null, undefined, and empty strings
    if (value !== null && value !== undefined && value !== '') {
      queryParams.append(key, value);
    }
  });

  const queryString = queryParams.toString();
  return queryString ? `?${queryString}` : '';
};

/**
 * Core fetch wrapper with authentication and auto-refresh
 * @param {string} endpoint - API endpoint (e.g., '/api/v1/riders/search')
 * @param {Object} options - Fetch options
 * @param {boolean} isRetry - Whether this is a retry after token refresh
 * @returns {Promise<Object>} Response data
 */
const apiFetch = async (endpoint, options = {}, isRetry = false) => {
  try {
    const authHeaders = getAuthHeaders();

    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...authHeaders,
        ...options.headers,
      },
    };

    const url = `${API_BASE_URL}${endpoint}`;

    const response = await fetch(url, config);

    // Handle 401 - Unauthorized (token expired or invalid)
    if (response.status === 401 && !isRetry) {
      console.log('[API] Token expirado (401), intentando refresh...');

      const newToken = await refreshAccessToken();

      if (newToken) {
        console.log('[API] Token refrescado, reintentando petición...');
        return apiFetch(endpoint, options, true);
      }

      // Si el refresh falló, redirigir a HargosWeb
      console.log('[API] Refresh falló, redirigiendo a login...');
      redirectToHargosWeb();
      throw new ApiError('Session expired. Please login again.', 401, response);
    }

    // Handle 403 - Forbidden (could be expired token in some cases)
    if (response.status === 403 && !isRetry) {
      // Verificar si el token está expirado - si es así, intentar refresh
      if (isTokenExpired()) {
        console.log('[API] Token expirado (403), intentando refresh...');

        const newToken = await refreshAccessToken();

        if (newToken) {
          console.log('[API] Token refrescado, reintentando petición...');
          return apiFetch(endpoint, options, true);
        }

        // Si el refresh falló, redirigir a HargosWeb
        console.log('[API] Refresh falló, redirigiendo a login...');
        redirectToHargosWeb();
        throw new ApiError('Session expired. Please login again.', 403, response);
      }

      // Si el token no está expirado, es un error de permisos real
      throw new ApiError(
        'Access denied. You do not have permission to access this resource.',
        403,
        response
      );
    }

    // Handle 401/403 on retry - token refresh didn't help
    if ((response.status === 401 || response.status === 403) && isRetry) {
      console.log('[API] Error persistente después del refresh, redirigiendo a login...');
      redirectToHargosWeb();
      throw new ApiError('Session expired. Please login again.', response.status, response);
    }

    // Handle other error status codes
    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;

      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (e) {
        // If response is not JSON, use default message
      }

      throw new ApiError(errorMessage, response.status, response);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return null;
    }

    // Parse JSON response
    return await response.json();

  } catch (error) {
    // Re-throw ApiError as-is
    if (error instanceof ApiError) {
      throw error;
    }

    // Wrap other errors
    throw new ApiError(
      error.message || 'Network error. Please check your connection.',
      0,
      null
    );
  }
};

/**
 * API Client - Main export with HTTP methods
 */
const apiClient = {
  /**
   * GET request
   * @param {string} endpoint - API endpoint
   * @param {Object} params - Query parameters
   * @param {Object} options - Additional fetch options
   * @returns {Promise<Object>}
   */
  get: async (endpoint, params = {}, options = {}) => {
    const queryString = buildQueryString(params);
    return apiFetch(`${endpoint}${queryString}`, {
      method: 'GET',
      ...options,
    });
  },

  /**
   * POST request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body
   * @param {Object} options - Additional fetch options
   * @returns {Promise<Object>}
   */
  post: async (endpoint, data = {}, options = {}) => {
    return apiFetch(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
      ...options,
    });
  },

  /**
   * PUT request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body
   * @param {Object} options - Additional fetch options
   * @returns {Promise<Object>}
   */
  put: async (endpoint, data = {}, options = {}) => {
    return apiFetch(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
      ...options,
    });
  },

  /**
   * PATCH request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body
   * @param {Object} options - Additional fetch options
   * @returns {Promise<Object>}
   */
  patch: async (endpoint, data = {}, options = {}) => {
    return apiFetch(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
      ...options,
    });
  },

  /**
   * DELETE request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Additional fetch options
   * @returns {Promise<Object>}
   */
  delete: async (endpoint, options = {}) => {
    return apiFetch(endpoint, {
      method: 'DELETE',
      ...options,
    });
  },

  /**
   * Upload file(s) with multipart/form-data
   * @param {string} endpoint - API endpoint
   * @param {FormData} formData - Form data with files
   * @param {Object} options - Additional fetch options
   * @returns {Promise<Object>}
   */
  upload: async (endpoint, formData, options = {}) => {
    const authHeaders = getAuthHeaders();

    const config = {
      method: 'POST',
      headers: {
        // Don't set Content-Type for FormData - browser will set it with boundary
        ...authHeaders,
      },
      body: formData,
      ...options,
    };

    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, config);

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch (e) {
        // Ignore JSON parse errors
      }
      throw new ApiError(errorMessage, response.status, response);
    }

    return await response.json();
  },

  /**
   * Download file (blob)
   * @param {string} endpoint - API endpoint
   * @param {Object} params - Query parameters
   * @returns {Promise<Blob>}
   */
  download: async (endpoint, params = {}) => {
    const authHeaders = getAuthHeaders();
    const queryString = buildQueryString(params);

    const config = {
      method: 'GET',
      headers: {
        ...authHeaders,
      },
    };

    const url = `${API_BASE_URL}${endpoint}${queryString}`;
    const response = await fetch(url, config);

    if (!response.ok) {
      throw new ApiError(`HTTP error! status: ${response.status}`, response.status, response);
    }

    return await response.blob();
  },
};

/**
 * Specific API services organized by domain
 */
export const ridersApi = {
  /**
   * Search riders with filters
   * @param {Object} filters - Search filters
   * @returns {Promise<Object>} Paginated response with riders
   */
  search: (filters) => apiClient.get('/api/v1/riders/search', filters),

  /**
   * Get rider details
   * @param {number} riderId - Rider ID
   * @returns {Promise<Object>} Rider details
   */
  getDetails: (riderId) => apiClient.get(`/api/v1/riders/${riderId}/details`),

  /**
   * Create new rider
   * @param {Object} riderData - Rider data
   * @returns {Promise<Object>} Created rider
   */
  create: (riderData) => apiClient.post('/api/v1/riders/create', riderData),

  /**
   * Update rider
   * @param {number} riderId - Rider ID
   * @param {Object} riderData - Updated rider data
   * @returns {Promise<Object>} Updated rider
   */
  update: (riderId, riderData) => apiClient.put(`/api/v1/riders/${riderId}`, riderData),

  /**
   * Update rider starting points
   * @param {number} riderId - Rider ID
   * @param {Array<number>} startingPointIds - Starting point IDs
   * @returns {Promise<Object>}
   */
  updateStartingPoints: (riderId, startingPointIds) =>
    apiClient.put(`/api/v1/riders/${riderId}/starting-points`, { starting_point_ids: startingPointIds }),

  /**
   * Update rider vehicles
   * @param {number} riderId - Rider ID
   * @param {Array<number>} vehicleTypeIds - Vehicle type IDs
   * @returns {Promise<Object>}
   */
  updateVehicles: (riderId, vehicleTypeIds) =>
    apiClient.put(`/api/v1/riders/${riderId}/vehicles`, { vehicle_type_ids: vehicleTypeIds }),

  /**
   * Block rider by removing all starting points
   * @param {number} riderId - Rider ID
   * @returns {Promise<Object>}
   */
  blockRider: (riderId) =>
    apiClient.post(`/api/v1/riders/${riderId}/block`),

  /**
   * Unblock rider by assigning all starting points of their city
   * @param {number} riderId - Rider ID
   * @returns {Promise<Object>}
   */
  unblockRider: (riderId) =>
    apiClient.post(`/api/v1/riders/${riderId}/unblock`),
};

export const riderLocationsApi = {
  /**
   * Get current rider locations (all cities)
   * @returns {Promise<Object>} Locations grouped by city
   */
  getCurrent: () => apiClient.get('/api/v1/rider-locations/current'),

  /**
   * Get current rider locations for specific city
   * @param {number} cityId - City ID
   * @returns {Promise<Object>} Locations for city
   */
  getCurrentByCity: (cityId) => apiClient.get(`/api/v1/rider-locations/current/city/${cityId}`),

  /**
   * Get riders with active deliveries
   * @returns {Promise<Object>} Riders with active deliveries
   */
  getActiveDeliveries: () => apiClient.get('/api/v1/rider-locations/active-deliveries'),

  /**
   * Get riders by status
   * @param {string} status - Rider status
   * @returns {Promise<Object>} Riders with specified status
   */
  getByStatus: (status) => apiClient.get(`/api/v1/rider-locations/by-status/${status}`),

  /**
   * Force refresh locations
   * @returns {Promise<Object>}
   */
  refresh: () => apiClient.post('/api/v1/rider-locations/refresh'),

  /**
   * Get location statistics
   * @returns {Promise<Object>} Statistics
   */
  getStats: () => apiClient.get('/api/v1/rider-locations/stats'),
};

export const tenantApi = {
  /**
   * Get tenant onboarding status
   * @returns {Promise<Object>} Onboarding status
   */
  getOnboardingStatus: () => apiClient.get('/api/v1/tenant/onboarding/status'),

  /**
   * Configure tenant (onboarding)
   * @param {FormData} formData - Configuration data with PEM file
   * @returns {Promise<Object>}
   */
  configure: (formData) => apiClient.upload('/api/v1/tenant/onboarding/configure', formData),

  /**
   * Update tenant configuration
   * @param {Object} config - Updated configuration
   * @returns {Promise<Object>}
   */
  updateConfig: (config) => apiClient.put('/api/v1/tenant/onboarding/update', config),

  /**
   * Validate Glovo credentials
   * @param {Object} credentials - Credentials to validate
   * @returns {Promise<Object>}
   */
  validateCredentials: (credentials) => apiClient.post('/api/v1/tenant/onboarding/validate-credentials', credentials),

  /**
   * Get tenant settings (NEW - uses REST pattern)
   * @returns {Promise<Object>} Current tenant settings
   */
  getSettings: () => apiClient.get('/api/v1/tenant/settings'),

  /**
   * Update tenant settings partially (NEW - uses REST pattern)
   * Only updates the fields provided (null fields are ignored)
   * @param {Object} settings - Partial settings to update
   * @param {Array<number>} settings.activeCityIds - Active city IDs
   * @param {string} settings.emailDomain - Email domain
   * @param {string} settings.emailBase - Email base
   * @param {string} settings.nameBase - Name base
   * @param {Array<number>} settings.defaultVehicleTypeIds - Default vehicle type IDs
   * @param {number} settings.companyId - Company ID
   * @param {number} settings.contractId - Contract ID
   * @param {string} settings.roosterBaseUrl - Rooster base URL
   * @param {string} settings.liveBaseUrl - Live base URL
   * @returns {Promise<Object>}
   */
  updateSettings: (settings) => apiClient.patch('/api/v1/tenant/settings', settings),

  /**
   * Get rider limit warning for current tenant
   * Requires authentication (JWT)
   * @returns {Promise<Object>} { currentCount, allowedLimit, excessCount, expiresAt, createdAt, isActive }
   */
  getRiderLimitWarning: () => apiClient.get('/api/v1/rider-limit/warning'),
};

export const userCityApi = {
  /**
   * Get cities assigned to current user
   * @returns {Promise<Object>} User city assignment
   */
  getMyCities: () => apiClient.get('/api/v1/user-cities/me'),

  /**
   * Get cities assigned to specific user (TENANT_ADMIN only)
   * @param {number} userId - User ID
   * @returns {Promise<Object>} User city assignment
   */
  getUserCities: (userId) => apiClient.get(`/api/v1/user-cities/${userId}`),

  /**
   * Assign cities to a user (TENANT_ADMIN only)
   * @param {number} userId - User ID
   * @param {Array<number>} cityIds - Array of city IDs to assign
   * @returns {Promise<Object>} Assignment result
   */
  assignCities: (userId, cityIds) =>
    apiClient.post('/api/v1/user-cities/assign', { userId, cityIds }),

  /**
   * Remove a specific city from a user (TENANT_ADMIN only)
   * @param {number} userId - User ID
   * @param {number} cityId - City ID to remove
   * @returns {Promise<Object>} Removal result
   */
  removeCity: (userId, cityId) =>
    apiClient.delete(`/api/v1/user-cities/${userId}/cities/${cityId}`),

  /**
   * Remove all cities from a user (TENANT_ADMIN only)
   * After this, user can see all cities
   * @param {number} userId - User ID
   * @returns {Promise<Object>} Removal result
   */
  removeAllCities: (userId) => apiClient.delete(`/api/v1/user-cities/${userId}`),

  /**
   * Get all users with their city assignments (TENANT_ADMIN only)
   * @returns {Promise<Array>} Array of user city assignments
   */
  getAllUsersWithCities: () => apiClient.get('/api/v1/user-cities/all'),
};

export const metricsApi = {
  // ===== UPLOAD ENDPOINTS =====

  /**
   * Upload daily metrics from CSV file
   * @param {File} file - CSV file with daily metrics
   * @returns {Promise<Object>} Upload result with created/updated/errors count
   */
  uploadDailyMetrics: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.upload('/api/v1/metrics/upload/daily', formData);
  },

  /**
   * Upload weekly metrics from CSV file
   * @param {File} file - CSV file with weekly metrics
   * @returns {Promise<Object>} Upload result with created/updated/errors count
   */
  uploadWeeklyMetrics: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.upload('/api/v1/metrics/upload/weekly', formData);
  },

  // ===== DAILY METRICS ENDPOINTS =====

  /**
   * Get daily metrics for a rider on a specific day
   * @param {number} riderId - Rider ID
   * @param {string} date - Date in YYYY-MM-DD format
   * @returns {Promise<Object>} Daily metrics
   */
  getDailyMetrics: (riderId, date) =>
    apiClient.get(`/api/v1/metrics/daily/rider/${riderId}/day/${date}`),

  /**
   * Get daily metrics for all riders within a date range (paginated)
   * @param {string} startDate - Start date in YYYY-MM-DD format
   * @param {string} endDate - End date in YYYY-MM-DD format
   * @param {number} page - Page number (default: 0)
   * @param {number} size - Page size (default: 20)
   * @returns {Promise<Object>} Paginated response with daily metrics totals per rider
   */
  getDailyMetricsAllRiders: (startDate, endDate, page = 0, size = 20) =>
    apiClient.get('/api/v1/metrics/daily/date-range', {
      startDate,
      endDate,
      page,
      size
    }),

  /**
   * Get daily metrics for a rider within a date range (paginated)
   * @param {number} riderId - Rider ID
   * @param {string} startDate - Start date in YYYY-MM-DD format
   * @param {string} endDate - End date in YYYY-MM-DD format
   * @param {number} page - Page number (default: 0)
   * @param {number} size - Page size (default: 20)
   * @returns {Promise<Object>} Paginated response with daily metrics
   */
  getDailyMetricsRange: (riderId, startDate, endDate, page = 0, size = 20) =>
    apiClient.get(`/api/v1/metrics/daily/rider/${riderId}/date-range`, {
      startDate,
      endDate,
      page,
      size
    }),

  /**
   * Get daily metrics summary for a rider (totals)
   * @param {number} riderId - Rider ID
   * @param {string} startDate - Start date in YYYY-MM-DD format
   * @param {string} endDate - End date in YYYY-MM-DD format
   * @returns {Promise<Object>} Aggregated totals for the date range
   */
  getDailyMetricsSummary: (riderId, startDate, endDate) =>
    apiClient.get(`/api/v1/metrics/daily/rider/${riderId}/summary`, {
      startDate,
      endDate
    }),

  // ===== WEEKLY METRICS ENDPOINTS =====

  /**
   * Get weekly metrics for a rider on a specific week
   * @param {number} riderId - Rider ID
   * @param {string} week - Week in YYYY-Www format (e.g., "2024-W01")
   * @returns {Promise<Object>} Weekly metrics
   */
  getWeeklyMetrics: (riderId, week) =>
    apiClient.get(`/api/v1/metrics/weekly/rider/${riderId}/week/${week}`),

  /**
   * Get weekly metrics for all riders in a specific week (paginated)
   * @param {string} week - Week in YYYY-Www format (e.g., "2024-W01")
   * @param {number} page - Page number (default: 0)
   * @param {number} size - Page size (default: 20)
   * @returns {Promise<Object>} Paginated response with weekly metrics
   */
  getWeeklyMetricsAllRiders: (week, page = 0, size = 20) =>
    apiClient.get(`/api/v1/metrics/weekly/week/${week}`, {
      page,
      size
    }),

  /**
   * Get weekly metrics summary for a rider (totals)
   * @param {number} riderId - Rider ID
   * @param {string} startWeek - Start week in YYYY-Www format
   * @param {string} endWeek - End week in YYYY-Www format
   * @returns {Promise<Object>} Aggregated totals for the week range
   */
  getWeeklyMetricsSummary: (riderId, startWeek, endWeek) =>
    apiClient.get(`/api/v1/metrics/weekly/rider/${riderId}/summary`, {
      startWeek,
      endWeek
    }),

  /**
   * Get weekly metrics for a rider within a week range (paginated)
   * @param {number} riderId - Rider ID
   * @param {string} startWeek - Start week in YYYY-Www format
   * @param {string} endWeek - End week in YYYY-Www format
   * @param {number} page - Page number (default: 0)
   * @param {number} size - Page size (default: 20)
   * @returns {Promise<Object>} Paginated response with weekly metrics
   */
  getWeeklyMetricsRange: (riderId, startWeek, endWeek, page = 0, size = 20) =>
    apiClient.get(`/api/v1/metrics/weekly/rider/${riderId}/weeks`, {
      startWeek,
      endWeek,
      page,
      size
    }),
};

// Export main API client and ApiError
export { apiClient, ApiError };
export default apiClient;
