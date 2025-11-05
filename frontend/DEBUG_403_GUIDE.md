# Debugging 403 Forbidden Errors - Quick Guide

## What's Happening

You're getting a **403 Forbidden** error when trying to access rider details. This means the backend is rejecting your request because the `X-Tenant-Id` header doesn't match the tenants in your JWT token.

## How to Debug (Step by Step)

### 1. Open Browser Console
- Press `F12` or `Ctrl+Shift+I`
- Go to the "Console" tab

### 2. Reload the Page
- Press `Ctrl+R` or `F5`
- The AuthProvider will automatically run debug utilities

### 3. Look for Debug Output

You should see a section like this:

```
🔐 Authentication Debug Info
  ✅ JWT Token: eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ...
  📝 Stored Tenant ID: 1 (type: number)
  🏢 Available Tenants in JWT: [...]
  🔢 Available Tenant IDs: ["1 (number)", "2 (number)"]
```

### 4. Check for Mismatch

#### ✅ GOOD - Tenant ID matches:
```
✅ Current Tenant MATCHES JWT: { tenantId: 1, tenantName: 'arendel-ritrack', ... }
```

#### ❌ BAD - Tenant ID mismatch:
```
❌ MISMATCH: Current tenant ID not in JWT!
   Stored: 3 (type: number)
   Available IDs: [1, 2]
```

### 5. If There's a Mismatch

The app will **automatically fix** it and reload:
```
[autoFixTenantId] FIXING: Tenant ID mismatch detected
   Current (invalid): 3
   Fixing to: 1
[autoFixTenantId] ✅ Fixed! Reload page to apply changes.
⚠️ Tenant ID was invalid and has been fixed. Reloading...
```

### 6. Check API Requests

When you click on a rider to view details, you should see:

```
[API Client] GET /api/v1/riders/4117059/details
  URL: http://localhost:8080/api/v1/riders/4117059/details
  Headers:
    Authorization: Bearer eyJhbGciOiJIUzI1N...
    X-Tenant-Id: 1
    Content-Type: application/json
```

**Make sure `X-Tenant-Id` matches one of the tenant IDs in your JWT!**

## Common Issues

### Issue 1: Tenant ID is 0
```
📝 Stored Tenant ID: 0 (type: number)
```

**Fix**: You need to select a tenant from the TenantSelector page first.

### Issue 2: Tenant ID doesn't match JWT
```
❌ MISMATCH: Current tenant ID not in JWT!
   Stored: 3
   Available IDs: [1, 2]
```

**Fix**: The auto-fix should handle this. If it doesn't, run in console:
```javascript
window.fixTenantId()
```

### Issue 3: No tenants in JWT
```
🏢 Available Tenants in JWT: []
```

**Fix**: Your JWT doesn't have RiTrack tenants. You need to access from HargosWeb with a proper JWT.

## Manual Debugging Commands

Open browser console and run:

```javascript
// Show authentication state
window.debugAuth()

// Fix tenant ID mismatch
window.fixTenantId()

// Clear all auth data (logout)
localStorage.clear()
```

## What to Report

If the issue persists, copy and paste the following from your console:

1. The entire "🔐 Authentication Debug Info" section
2. The "📦 Full JWT Payload" object
3. Any "[API Client]" error messages
4. The exact 403 error message

## Backend Validation

The backend (`JwtAuthenticationFilter.java:181-195`) validates:

1. JWT token is valid
2. X-Tenant-Id header is present
3. **X-Tenant-Id matches a tenant in the JWT's tenants array**

If #3 fails, you get 403 Forbidden with message:
```
Access denied. You do not have permission to access this resource.
```

## Next Steps

1. Reload the page and check console output
2. If auto-fix runs, wait for page to reload
3. Try clicking on a rider again
4. Check if X-Tenant-Id matches available tenant IDs
5. Report console output if issue persists
