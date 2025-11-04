// src/MapPage.jsx
import React from 'react';
import RiderMap from '../components/application/map/Map';

function MapPage({ company }) {
  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <RiderMap company={company} />
    </div>
  );
}

export default MapPage;