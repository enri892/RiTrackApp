/**
 * Centralized URL Configuration for RiTrack
 * All external URLs should be defined here to avoid hardcoded values
 */

// HargosAuth URL (authentication system)
export const HARGOS_AUTH_URL = import.meta.env.VITE_HARGOS_AUTH_URL || 'http://localhost:3000';

// Frontend URL
export const FRONTEND_URL = import.meta.env.VITE_FRONTEND_URL || 'http://localhost:5173';

// Common HargosAuth routes
export const HARGOS_AUTH_ROUTES = {
  DASHBOARD: `${HARGOS_AUTH_URL}/dashboard/applications`,
  SUBSCRIPTION: (tenantId) => tenantId
    ? `${HARGOS_AUTH_URL}/subscription/${tenantId}`
    : `${HARGOS_AUTH_URL}/subscription/`,
};
