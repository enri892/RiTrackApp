/**
 * Debug utilities for authentication
 */

import { getJWT, getTenantId } from './auth';
import { extractTenantsFromJWT } from './tenantUtils';

/**
 * Print current authentication state
 */
export const debugAuthState = () => {
  const jwt = getJWT();
  const tenantId = getTenantId();

  if (!jwt) {
    return;
  }

  try {
    const tenants = extractTenantsFromJWT(jwt);

    if (tenantId) {
      const matchingTenant = tenants.find(t => t.tenantId === parseInt(tenantId));
      if (matchingTenant) {
      } else {
        tenants.forEach(t => {
        });
      }
    }

    // Decode JWT payload
    const base64Url = jwt.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(jsonPayload);
  } catch (err) {
  }
};

/**
 * Check if current tenant ID matches JWT
 */
export const isValidTenantId = () => {
  const jwt = getJWT();
  const tenantId = getTenantId();

  if (!jwt || !tenantId) {
    return false;
  }

  try {
    const tenants = extractTenantsFromJWT(jwt);
    return tenants.some(t => t.tenantId === parseInt(tenantId));
  } catch (err) {
    return false;
  }
};

/**
 * Fix tenant ID if mismatch detected
 * Returns true if fixed, false if no fix needed or can't fix
 */
export const autoFixTenantId = () => {
  const jwt = getJWT();
  const currentTenantId = getTenantId();

  if (!jwt) {
    return false;
  }

  try {
    const tenants = extractTenantsFromJWT(jwt);

    if (tenants.length === 0) {
      return false;
    }

    // Check if current tenant ID is valid
    const isValid = tenants.some(t => t.tenantId === parseInt(currentTenantId));

    if (isValid) {
      return false;
    }

    // Fix: Use first available tenant
    const firstTenant = tenants[0];
    localStorage.setItem('ritrack_tenant_id', firstTenant.tenantId.toString());
    return true;

  } catch (err) {
    return false;
  }
};

// Expose to window for manual debugging
if (typeof window !== 'undefined') {
  window.debugAuth = debugAuthState;
  window.fixTenantId = autoFixTenantId;
}

export default {
  debugAuthState,
  isValidTenantId,
  autoFixTenantId
};
