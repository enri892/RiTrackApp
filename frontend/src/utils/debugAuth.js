/**
 * Debug utilities for authentication
 */

import { getJWT, getTenantId } from './auth';
import { extractTenantsFromJWT } from './tenantUtils';

/**
 * Print current authentication state
 */
export const debugAuthState = () => {
  console.group('🔐 Authentication Debug Info');

  const jwt = getJWT();
  const tenantId = getTenantId();

  if (!jwt) {
    console.error('❌ NO JWT TOKEN FOUND');
    console.groupEnd();
    return;
  }

  console.log('✅ JWT Token:', jwt.substring(0, 50) + '...');
  console.log('📝 Stored Tenant ID:', tenantId, `(type: ${typeof tenantId})`);

  try {
    const tenants = extractTenantsFromJWT(jwt);
    console.log('🏢 Available Tenants in JWT:', tenants);
    console.log('🔢 Available Tenant IDs:', tenants.map(t => `${t.tenantId} (${typeof t.tenantId})`));

    if (tenantId) {
      const matchingTenant = tenants.find(t => t.tenantId === parseInt(tenantId));
      if (matchingTenant) {
        console.log('✅ Current Tenant MATCHES JWT:', matchingTenant);
      } else {
        console.error('❌ MISMATCH: Current tenant ID not in JWT!');
        console.error('   Stored:', tenantId, `(type: ${typeof tenantId})`);
        console.error('   Stored (parsed):', parseInt(tenantId));
        console.error('   Available IDs:', tenants.map(t => t.tenantId));
        console.error('   Comparison Results:');
        tenants.forEach(t => {
          console.error(`     ${t.tenantId} === ${tenantId} ? ${t.tenantId === tenantId}`);
          console.error(`     ${t.tenantId} === ${parseInt(tenantId)} ? ${t.tenantId === parseInt(tenantId)}`);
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

    console.log('📦 Full JWT Payload:', payload);

  } catch (err) {
    console.error('❌ Error decoding JWT:', err);
  }

  console.groupEnd();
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
    console.error('Error validating tenant ID:', err);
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
    console.error('[autoFixTenantId] No JWT found');
    return false;
  }

  try {
    const tenants = extractTenantsFromJWT(jwt);

    if (tenants.length === 0) {
      console.error('[autoFixTenantId] No tenants in JWT');
      return false;
    }

    // Check if current tenant ID is valid
    const isValid = tenants.some(t => t.tenantId === parseInt(currentTenantId));

    if (isValid) {
      console.log('[autoFixTenantId] Tenant ID is valid, no fix needed');
      return false;
    }

    // Fix: Use first available tenant
    const firstTenant = tenants[0];
    console.warn('[autoFixTenantId] FIXING: Tenant ID mismatch detected');
    console.warn('   Current (invalid):', currentTenantId);
    console.warn('   Fixing to:', firstTenant.tenantId);

    localStorage.setItem('ritrack_tenant_id', firstTenant.tenantId.toString());

    console.log('[autoFixTenantId] ✅ Fixed! Reload page to apply changes.');
    return true;

  } catch (err) {
    console.error('[autoFixTenantId] Error:', err);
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
