import { useEffect } from 'react';

/**
 * Hook personalizado para manejar eventos del mapa
 *
 * @param {Object} params - Parámetros del hook
 * @param {Object} params.mapRef - Referencia al mapa
 * @param {Object} params.markersRef - Referencia a los marcadores
 * @param {Function} params.setForceOpenPopup - Setter para forzar apertura de popup
 */
export const useMapEvents = ({ mapRef, markersRef, setForceOpenPopup }) => {
  /**
   * Evento: Centrar el mapa en un rider específico
   * Se dispara cuando se selecciona un rider desde otra parte de la aplicación
   */
  useEffect(() => {
    const handleCenterMap = (event) => {
      const { riderId, latitude, longitude, riderData } = event.detail;
      if (mapRef.current && latitude && longitude) {
        mapRef.current.setView([latitude, longitude], 16);
        setForceOpenPopup(riderId);

        setTimeout(() => {
          const marker = markersRef.current[riderId];
          if (marker) {
            marker.openPopup();
          }
        }, 500);
      }
    };

    window.addEventListener("centerMapOnRider", handleCenterMap);

    return () => {
      window.removeEventListener("centerMapOnRider", handleCenterMap);
    };
  }, [mapRef, markersRef, setForceOpenPopup]);
};
