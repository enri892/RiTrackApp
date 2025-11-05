// src/MapPage.jsx
/**
 * ✅ MIGRATED TO MULTI-TENANT (2025-01-05)
 * - Removed company prop
 * - RiderMap now auto-detects tenant from JWT
 */
import React from 'react';
import RiderMap from '../components/application/map/Map';

function MapPage() {
  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <RiderMap />
    </div>
  );
}

export default MapPage;