/**
 * User City Service
 * Handles user-city assignment API calls for granular access control
 *
 * Business Logic:
 * - TENANT_ADMIN can assign cities to users
 * - Users see only riders from their assigned cities
 * - Empty assignments = user can see all cities (backward compatibility)
 *
 * @version 2.1.0
 * @since 2025-11-19
 */

import { userCityApi } from './api';

/**
 * Get cities assigned to the current logged-in user
 * Any authenticated user can call this endpoint
 *
 * @returns {Promise<Object>} User city assignment
 * Response example:
 * {
 *   userId: 123,
 *   userEmail: "juan@arendel.com",
 *   assignedCityIds: [902, 804],  // Empty = can see all cities
 *   assignedCities: []
 * }
 */
export const getMyCities = async () => {
  try {
    const response = await userCityApi.getMyCities();

    // Cache the user's assigned cities for quick access
    if (response && response.assignedCityIds) {
      cacheUserCities(response.assignedCityIds);
    }

    return response;
  } catch (error) {
    console.error('[userCityService] Error getting my cities:', error);
    throw error;
  }
};

/**
 * Get cities assigned to a specific user
 * Only TENANT_ADMIN can call this endpoint
 *
 * @param {number} userId - User ID to query
 * @returns {Promise<Object>} User city assignment
 */
export const getUserCities = async (userId) => {
  try {
    return await userCityApi.getUserCities(userId);
  } catch (error) {
    console.error(`[userCityService] Error getting cities for user ${userId}:`, error);
    throw error;
  }
};

/**
 * Assign cities to a user (replaces existing assignments)
 * Only TENANT_ADMIN can call this endpoint
 *
 * @param {number} userId - User ID
 * @param {Array<number>} cityIds - Array of city IDs to assign
 * @returns {Promise<Object>} Assignment result
 *
 * Example:
 * assignCitiesToUser(123, [902, 804]) // Assign Madrid and Barcelona
 */
export const assignCitiesToUser = async (userId, cityIds) => {
  try {
    if (!userId) {
      throw new Error('userId is required');
    }

    if (!Array.isArray(cityIds) || cityIds.length === 0) {
      throw new Error('cityIds must be a non-empty array');
    }

    const response = await userCityApi.assignCities(userId, cityIds);

    console.log(`✅ Assigned ${cityIds.length} cities to user ${userId}`);

    return response;
  } catch (error) {
    console.error(`[userCityService] Error assigning cities to user ${userId}:`, error);
    throw error;
  }
};

/**
 * Remove a specific city from a user
 * Only TENANT_ADMIN can call this endpoint
 *
 * @param {number} userId - User ID
 * @param {number} cityId - City ID to remove
 * @returns {Promise<Object>} Removal result
 */
export const removeCityFromUser = async (userId, cityId) => {
  try {
    const response = await userCityApi.removeCity(userId, cityId);

    console.log(`✅ Removed city ${cityId} from user ${userId}`);

    return response;
  } catch (error) {
    console.error(`[userCityService] Error removing city ${cityId} from user ${userId}:`, error);
    throw error;
  }
};

/**
 * Remove all cities from a user
 * After this, the user will be able to see all cities
 * Only TENANT_ADMIN can call this endpoint
 *
 * @param {number} userId - User ID
 * @returns {Promise<Object>} Removal result
 */
export const removeAllCitiesFromUser = async (userId) => {
  try {
    const response = await userCityApi.removeAllCities(userId);

    console.log(`✅ Removed all cities from user ${userId} (can now see all cities)`);

    return response;
  } catch (error) {
    console.error(`[userCityService] Error removing all cities from user ${userId}:`, error);
    throw error;
  }
};

/**
 * Get all users with their city assignments
 * Only TENANT_ADMIN can call this endpoint
 * For admin panel to manage user-city assignments
 *
 * @returns {Promise<Array>} Array of user city assignments
 * Response example:
 * [
 *   { userId: 123, assignedCityIds: [902, 804] },
 *   { userId: 456, assignedCityIds: [882] }
 * ]
 */
export const getAllUsersWithCities = async () => {
  try {
    return await userCityApi.getAllUsersWithCities();
  } catch (error) {
    console.error('[userCityService] Error getting all users with cities:', error);
    throw error;
  }
};

/**
 * Check if the current user has city restrictions
 *
 * @returns {Promise<boolean>} true if user has city restrictions, false if can see all
 */
export const hasAnyCityRestrictions = async () => {
  try {
    const response = await getMyCities();
    return response.assignedCityIds && response.assignedCityIds.length > 0;
  } catch (error) {
    console.error('[userCityService] Error checking city restrictions:', error);
    return false; // Default to no restrictions on error
  }
};

/**
 * Get cached user cities from localStorage
 * Used for quick access without API call
 *
 * @returns {Array<number>|null} Array of city IDs or null if not cached
 */
export const getCachedUserCities = () => {
  try {
    const cached = localStorage.getItem('user_assigned_cities');
    if (cached) {
      const cityIds = JSON.parse(cached);
      if (Array.isArray(cityIds)) {
        return cityIds;
      }
    }
  } catch (error) {
    console.error('[userCityService] Error reading cached cities:', error);
  }
  return null;
};

/**
 * Cache user cities in localStorage
 *
 * @param {Array<number>} cityIds - Array of city IDs
 */
export const cacheUserCities = (cityIds) => {
  try {
    if (Array.isArray(cityIds)) {
      localStorage.setItem('user_assigned_cities', JSON.stringify(cityIds));
    }
  } catch (error) {
    console.error('[userCityService] Error caching cities:', error);
  }
};

/**
 * Clear cached user cities
 * Should be called when user logs out or tenant changes
 */
export const clearCachedUserCities = () => {
  try {
    localStorage.removeItem('user_assigned_cities');
  } catch (error) {
    console.error('[userCityService] Error clearing cached cities:', error);
  }
};

export default {
  getMyCities,
  getUserCities,
  assignCitiesToUser,
  removeCityFromUser,
  removeAllCitiesFromUser,
  getAllUsersWithCities,
  hasAnyCityRestrictions,
  getCachedUserCities,
  cacheUserCities,
  clearCachedUserCities,
};
