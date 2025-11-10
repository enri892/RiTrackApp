import { useState, useRef, useEffect } from 'react';

/**
 * Hook personalizado para manejar polígonos del mapa (GeoJSON)
 *
 * @param {Array} tenantCities - Array de ciudades del tenant
 * @returns {Object} Estados y funciones para manejar polígonos
 */
export const useMapPolygons = (tenantCities) => {
  // ===== ESTADOS =====
  const [activePolygon, setActivePolygon] = useState(null);
  const [polygonColor, setPolygonColor] = useState(() => {
    return localStorage.getItem("polygonColor") || "#daa4d5ff";
  });
  const [polygonOpacity, setPolygonOpacity] = useState(() => {
    return parseFloat(localStorage.getItem("polygonOpacity") || "0.08");
  });

  // ===== CACHE DE GEOJSON =====
  const geojsonCacheRef = useRef({});

  // ===== PERSISTENCIA EN LOCALSTORAGE =====
  useEffect(() => {
    localStorage.setItem("polygonColor", polygonColor);
  }, [polygonColor]);

  useEffect(() => {
    localStorage.setItem("polygonOpacity", polygonOpacity.toString());
  }, [polygonOpacity]);

  // ===== ACTUALIZAR ESTILOS DE POLÍGONOS =====
  const updatePolygonStyles = (newColor, newOpacity) => {
    if (activePolygon && Array.isArray(activePolygon)) {
      const updatedPolygons = activePolygon.map((polygon) => ({
        ...polygon,
        options: {
          ...polygon.options,
          color: newColor,
          fillColor: newColor,
          fillOpacity: newOpacity,
        },
      }));
      setActivePolygon(updatedPolygons);
    }
  };

  // Effect para actualizar polígonos cuando cambian color u opacidad
  useEffect(() => {
    updatePolygonStyles(polygonColor, polygonOpacity);
  }, [polygonColor, polygonOpacity]);

  // ===== CARGAR POLÍGONOS DE UNA CIUDAD =====
  const loadCityPolygons = async (button) => {
    try {
      let geojsonData = geojsonCacheRef.current[button.id];

      // Si no está en caché, descargarlo
      if (!geojsonData) {
        const response = await fetch(button.geojson);
        geojsonData = await response.json();
        geojsonCacheRef.current[button.id] = geojsonData; // Guardar en caché
      }

      if (geojsonData.type === "FeatureCollection" && geojsonData.features) {
        const polygonFeatures = geojsonData.features.filter(
          (feature) => feature.geometry.type === "Polygon"
        );

        const allPolygons = polygonFeatures.map((feature) => ({
          coordinates: feature.geometry.coordinates[0],
          options: {
            color: polygonColor,
            weight: 1,
            opacity: 0.1,
            fillColor: polygonColor,
            fillOpacity: polygonOpacity,
          },
        }));

        setActivePolygon(allPolygons);
      }
    } catch (error) {
      console.error('Error cargando polígonos de ciudad:', error);
    }
  };

  // ===== CARGAR TODOS LOS POLÍGONOS =====
  const loadAllPolygons = async () => {
    const buttonsToLoad = tenantCities;
    const allPolygonsArray = [];

    for (const button of buttonsToLoad) {
      if (button.geojson) {
        try {
          const response = await fetch(button.geojson);
          const geojsonData = await response.json();

          if (
            geojsonData.type === "FeatureCollection" &&
            geojsonData.features
          ) {
            const polygonFeatures = geojsonData.features.filter(
              (feature) => feature.geometry.type === "Polygon"
            );

            polygonFeatures.forEach((feature) => {
              allPolygonsArray.push({
                coordinates: feature.geometry.coordinates[0],
                options: {
                  color: polygonColor,
                  weight: 1,
                  opacity: 0.1,
                  fillColor: polygonColor,
                  fillOpacity: polygonOpacity,
                },
              });
            });
          }
        } catch (error) {
          console.error(`Error cargando polígono para ${button.name}:`, error);
        }
      }
    }

    return allPolygonsArray;
  };

  return {
    // Estados
    activePolygon,
    setActivePolygon,
    polygonColor,
    setPolygonColor,
    polygonOpacity,
    setPolygonOpacity,

    // Funciones
    loadCityPolygons,
    loadAllPolygons,
    updatePolygonStyles,
  };
};
