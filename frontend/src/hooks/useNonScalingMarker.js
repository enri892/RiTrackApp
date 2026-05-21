import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';

/**
 * Hook personalizado para mantener el tamaño del marcador constante independientemente del zoom
 *
 * @param {Object} markerRef - Referencia al marcador de Leaflet
 * @param {boolean} enabled - Si el efecto está habilitado
 */
export const useNonScalingMarker = (markerRef, enabled = true) => {
  const map = useMap();
  const originalSizeRef = useRef(null);
  const zoomReferenceRef = useRef(13);

  useEffect(() => {
    if (!markerRef.current || !enabled) return;

    const marker = markerRef.current;
    const icon = marker.getElement();
    if (!icon) return;

    if (!originalSizeRef.current) {
      originalSizeRef.current = {
        width: icon.offsetWidth,
        height: icon.offsetHeight,
      };
    }

    const updateIconScale = () => {
      if (!icon) return;

      const currentZoom = map.getZoom();
      const zoomDiff = zoomReferenceRef.current - currentZoom;
      const scale = Math.pow(2, zoomDiff);

      const currentTransform = icon.style.transform || "";
      const newTransform = currentTransform.replace(/scale\([^)]*\)/g, "");

      icon.style.transform = `${newTransform} scale(${scale})`.trim();
      icon.style.transformOrigin = "center center";
      icon.style.transition = "none";
    };

    updateIconScale();
    map.on("zoomend", updateIconScale);
    map.on("zoom", updateIconScale);

    return () => {
      map.off("zoomend", updateIconScale);
      map.off("zoom", updateIconScale);
      if (icon) {
        icon.style.transform = "";
        icon.style.transformOrigin = "";
      }
    };
  }, [markerRef, map, enabled]);
};
