import { useState, useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polygon,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./Map.css";
import Filter from "../../filters/Filter";
import RiderDetailModal from "../../riders/RiderDetailModal";

import {
  getApiConfig,
  getCities,
  getDefaultCenter,
} from "../../../../config/companies";
import { STATUS_COLORS, MAPBOX_TOKEN } from "../../../../utils/constants";
import { getActiveCityIds } from "../../../../services/tenantService";
import { getTenantActiveCities, getDefaultCenterForCities } from "../../../../utils/glovoCities";

// ===================================================
// Hook personalizado para mantener el tamaño del marcador constante
// ===================================================
const useNonScalingMarker = (markerRef, enabled = true) => {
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

// ===================================================
// Componente wrapper para los Markers que no escalan
// ===================================================
const NonScalingMarker = ({
  position,
  icon,
  children,
  eventHandlers,
  ...props
}) => {
  const markerRef = useRef(null);
  useNonScalingMarker(markerRef, true);

  return (
    <Marker
      ref={markerRef}
      position={position}
      icon={icon}
      eventHandlers={eventHandlers}
      {...props}
    >
      {children}
    </Marker>
  );
};

export default function RiderMap({ company }) {
  const [riders, setRiders] = useState([]);
  const [wsStatus, setWsStatus] = useState("Desconectado");
  const wsRef = useRef(null);
  const markersRef = useRef({});
  const [selectedCity, setSelectedCity] = useState(null);
  const mapRef = useRef(null);
  const [selectedRiderId, setSelectedRiderId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [forceOpenPopup, setForceOpenPopup] = useState(null);
  const isConnectingRef = useRef(false);
  const [activePolygon, setActivePolygon] = useState(null);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [selectedRiderForRoute, setSelectedRiderForRoute] = useState(null);
  const [deliveryMarkers, setDeliveryMarkers] = useState([]);
  const [riderDetailsCache, setRiderDetailsCache] = useState({});
  const [selectedMapStyle, setSelectedMapStyle] = useState(() => {
    return localStorage.getItem("selectedMapStyle") || "cartodb-dark";
  });
  const [mapSelectorOpen, setMapSelectorOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  // ===== MULTI-TENANT: Ciudades dinámicas del tenant =====
  const [tenantCities, setTenantCities] = useState([]);
  const [loadingCities, setLoadingCities] = useState(true);

  // Estados para personalización de polígonos con persistencia
  const [polygonColor, setPolygonColor] = useState(() => {
    return localStorage.getItem("polygonColor") || "#daa4d5ff";
  });
  const [polygonOpacity, setPolygonOpacity] = useState(() => {
    return parseFloat(localStorage.getItem("polygonOpacity") || "0.08");
  });

  const urls = getApiConfig(company);

  // ===== Cargar ciudades activas del tenant (MULTI-TENANT SAAS) =====
  useEffect(() => {
    const loadTenantCities = async () => {
      try {
        console.log('[Map] 🏙️ Cargando ciudades activas del tenant...');
        setLoadingCities(true);

        // Obtener IDs de ciudades activas del tenant
        const activeCityIds = await getActiveCityIds();

        if (!activeCityIds || activeCityIds.length === 0) {
          console.error('[Map] ❌ No se encontraron ciudades activas para este tenant.');
          console.error('[Map] ℹ️ Asegúrate de que el tenant haya completado el onboarding.');
          console.error('[Map] ℹ️ El onboarding guarda las ciudades seleccionadas en localStorage.');

          alert('⚠️ No hay ciudades configuradas para este tenant.\n\nPor favor, completa el proceso de onboarding primero para seleccionar las ciudades que deseas monitorear.');

          setTenantCities([]);
          setLoadingCities(false);
          return;
        }

        console.log('[Map] ✅ Active city IDs:', activeCityIds);

        // Obtener configuración completa de cada ciudad desde glovoCities.js
        const cities = getTenantActiveCities(activeCityIds);
        console.log('[Map] ✅ Loaded tenant cities:', cities);

        if (cities.length === 0) {
          console.error('[Map] ❌ No se pudieron mapear las ciudades. IDs no válidos:', activeCityIds);
          alert('⚠️ Error: Las ciudades configuradas no son válidas.\n\nPor favor, contacta al administrador.');
          setTenantCities([]);
          setLoadingCities(false);
          return;
        }

        setTenantCities(cities);
        setLoadingCities(false);

      } catch (error) {
        console.error('[Map] ❌ Error inesperado loading tenant cities:', error);
        setLoadingCities(false);
        setTenantCities([]);
      }
    };

    loadTenantCities();
  }, []); // Solo cargar una vez al montar el componente

  // Colores predefinidos para el selector
  const predefinedColors = [
    "#daa4d5ff", // Morado original
    "#ff6b6b", // Rojo
    "#4ecdc4", // Turquesa
    "#45b7d1", // Azul
    "#f9ca24", // Amarillo
    "#6c5ce7", // Morado oscuro
    "#00b894", // Verde
    "#fd79a8", // Rosa
    "#fdcb6e", // Naranja
    "#a29bfe", // Lavanda
    "#ff7675", // Coral
    "#74b9ff", // Azul claro
  ];

  // Configuración de mapas disponibles (TODOS GRATUITOS)
  const mapStyles = {
    "osm-standard": {
      name: "Standard",
      url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution: "© OpenStreetMap",
      preview:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iODAiIGZpbGw9IiNmMmVmZTkiLz48cGF0aCBkPSJNMTAgMTBMNzAgMTBMNzAgNzBMMTAgNzBaIiBzdHJva2U9IiNkZGQiIHN0cm9rZS13aWR0aD0iMiIgZmlsbD0ibm9uZSIvPjxyZWN0IHg9IjIwIiB5PSIyMCIgd2lkdGg9IjE1IiBoZWlnaHQ9IjE1IiBmaWxsPSIjZjZmNmY2Ii8+PHJlY3QgeD0iNDUiIHk9IjIwIiB3aWR0aD0iMTUiIGhlaWdodD0iMTUiIGZpbGw9IiNmNmY2ZjYiLz48dGV4dCB4PSI0MCIgeT0iNTUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSI5IiBmaWxsPSIjNjY2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5TdGFuZGFyZDwvdGV4dD48L3N2Zz4=",
    },
    "osm-hot": {
      name: "Humanitarian",
      url: "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
      attribution: "© OpenStreetMap",
      preview:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iODAiIGZpbGw9IiNmZmY4ZjAiLz48cGF0aCBkPSJNMTAgMTBMNzAgMTBMNzAgNzBMMTAgNzBaIiBzdHJva2U9IiNmZmNjOTkiIHN0cm9rZS13aWR0aD0iMiIgZmlsbD0ibm9uZSIvPjxyZWN0IHg9IjIwIiB5PSIyMCIgd2lkdGg9IjE1IiBoZWlnaHQ9IjE1IiBmaWxsPSIjZmZlNGIzIi8+PHJlY3QgeD0iNDUiIHk9IjIwIiB3aWR0aD0iMTUiIGhlaWdodD0iMTUiIGZpbGw9IiNmZmU0YjMiLz48dGV4dCB4PSI0MCIgeT0iNTUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSI4IiBmaWxsPSIjOTk2NjMzIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5IdW1hbml0YXJpYW48L3RleHQ+PC9zdmc+",
    },
    opentopomap: {
      name: "Topográfico",
      url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
      attribution: "© OpenTopoMap",
      preview:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iODAiIGZpbGw9IiNmNWYzZWYiLz48cGF0aCBkPSJNMTAgMzVRMjAgMjUgMzAgMzVUNTAgNDUiIHN0cm9rZT0iI2I4OTA2YSIgc3Ryb2tlLXdpZHRoPSIxLjUiIGZpbGw9Im5vbmUiLz48cGF0aCBkPSJNMTAgNDVRMjAgMzUgMzAgNDVUNTAgNTUiIHN0cm9rZT0iI2I4OTA2YSIgc3Ryb2tlLXdpZHRoPSIxLjUiIGZpbGw9Im5vbmUiLz48cGF0aCBkPSJNMTAgNTVRMjAgNDUgMzAgNTVUNTAgNjUiIHN0cm9rZT0iI2I4OTA2YSIgc3Ryb2tlLXdpZHRoPSIxLjUiIGZpbGw9Im5vbmUiLz48Y2lyY2xlIGN4PSIzNSIgY3k9IjI1IiByPSIzIiBmaWxsPSIjOGE3YTVhIi8+PHRleHQgeD0iNDAiIHk9IjcwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iOSIgZmlsbD0iIzY2NTUzMyIgdGV4dC1hbmNob3I9Im1pZGRsZSI+VG9wb2dyYXBpYzwvdGV4dD48L3N2Zz4=",
    },
    "cartodb-dark": {
      name: "Dark",
      url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      attribution: "© CartoDB",
      preview:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iODAiIGZpbGw9IiMxYTFhMWEiLz48cGF0aCBkPSJNMjAgMzBMMzAgMjBMNDAgMzBMNTAgMjBMNjAgMzAiIHN0cm9rZT0iIzMzMzMzMyIgc3Ryb2tlLXdpZHRoPSIxLjUiIGZpbGw9Im5vbmUiLz48dGV4dCB4PSI0MCIgeT0iNTAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iIzg4ODg4OCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+RGFyazwvdGV4dD48L3N2Zz4=",
    },
    "cartodb-light": {
      name: "Light",
      url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
      attribution: "© CartoDB",
      preview:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iODAiIGZpbGw9IiNmZmZmZmYiLz48cGF0aCBkPSJNMjAgMzBMMzAgMjBMNDAgMzBMNTAgMjBMNjAgMzAiIHN0cm9rZT0iI2NjY2NjYyIgc3Ryb2tlLXdpZHRoPSIxLjUiIGZpbGw9Im5vbmUiLz48dGV4dCB4PSI0MCIgeT0iNTUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iIzY2NjY2NiIgdGV4dC1hbmNob3I9Im1pZGRsZSI+TGlnaHQ8L3RleHQ+PC9zdmc+",
    },
    "cartodb-voyager": {
      name: "Voyager",
      url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
      attribution: "© CartoDB",
      preview:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iODAiIGZpbGw9IiNmYWY5ZjciLz48cGF0aCBkPSJNMjAgMzBMMzAgMjBMNDAgMzBMNTAgMjBMNjAgMzAiIHN0cm9rZT0iIzg4YmJkZCIgc3Ryb2tlLXdpZHRoPSIyIiBmaWxsPSJub25lIi8+PHRleHQgeD0iNDAiIHk9IjU1IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iOSIgZmlsbD0iIzU1NzciIHRleHQtYW5jaG9yPSJtaWRkbGUiPlZveWFnZXI8L3RleHQ+PC9zdmc+",
    },
    "esri-world": {
      name: "ESRI World",
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      attribution: "© Esri",
      preview:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iODAiIGZpbGw9IiNmZmZmZjAiLz48cGF0aCBkPSJNMTAgMTBMNzAgMTBMNzAgNzBMMTAgNzBaIiBzdHJva2U9IiNkZGQiIHN0cm9rZS13aWR0aD0iMiIgZmlsbD0ibm9uZSIvPjxyZWN0IHg9IjIwIiB5PSIyMCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjMiIGZpbGw9IiNmZmQ3MDAiLz48dGV4dCB4PSI0MCIgeT0iNTAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSI5IiBmaWxsPSIjMzMzIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5FU1JJPC90ZXh0Pjx0ZXh0IHg9IjQwIiB5PSI2MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjkiIGZpbGw9IiMzMzMiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlN0cmVldHM8L3RleHQ+PC9zdmc+",
    },
    "esri-satellite": {
      name: "Satélite",
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      attribution: "© Esri",
      preview:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiMzYTU1MzA7c3RvcC1vcGFjaXR5OjEiLz48c3RvcCBvZmZzZXQ9IjUwJSIgc3R5bGU9InN0b3AtY29sb3I6IzRhNjU0MDtzdG9wLW9wYWNpdHk6MSIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzJhNDUyMDtzdG9wLW9wYWNpdHk6MSIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxyZWN0IHdpZHRoPSI4MCIgaGVpZ2h0PSI4MCIgZmlsbD0idXJsKCNnKSIvPjxjaXJjbGUgY3g9IjMwIiBjeT0iMzAiIHI9IjgiIGZpbGw9IiM1YTc1NTAiIG9wYWNpdHk9IjAuNyIvPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjYiIGZpbGw9IiM2YTg1NjAiIG9wYWNpdHk9IjAuNiIvPjx0ZXh0IHg9IjQwIiB5PSI3MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjkiIGZpbGw9IiNjZGRjY2QiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlNhdGVsbGl0ZTwvdGV4dD48L3N2Zz4=",
    },
    "esri-topo": {
      name: "Topográfico",
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
      attribution: "© Esri",
      preview:
        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iODAiIGZpbGw9IiNmNGYzZWYiLz48cGF0aCBkPSJNMTAgMzBRMzAgMjAgNTAgMzBUNzAgNTAiIHN0cm9rZT0iI2NjYjg5OSIgc3Ryb2tlLXdpZHRoPSIxIiBmaWxsPSJub25lIi8+PHBhdGggZD0iTTEwIDQwUTMwIDMwIDUwIDQwVDcwIDYwIiBzdHJva2U9IiNjY2I4OTkiIHN0cm9rZS13aWR0aD0iMSIgZmlsbD0ibm9uZSIvPjx0ZXh0IHg9IjQwIiB5PSI3MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjgiIGZpbGw9IiM2NjU1MzMiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlRvcG9ncmFmaWM8L3RleHQ+PC9zdmc+",
    },
  };

  // Función para actualizar los polígonos con el nuevo color y opacidad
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

  // Effect para guardar preferencias en localStorage
  useEffect(() => {
    localStorage.setItem("selectedMapStyle", selectedMapStyle);
  }, [selectedMapStyle]);

  useEffect(() => {
    localStorage.setItem("polygonColor", polygonColor);
  }, [polygonColor]);

  useEffect(() => {
    localStorage.setItem("polygonOpacity", polygonOpacity.toString());
  }, [polygonOpacity]);

  const geocodeAddress = async (address) => {
    try {
      const encodedAddress = encodeURIComponent(address);
      const url =
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodedAddress}.json?` +
        `access_token=${MAPBOX_TOKEN}` +
        `&country=ES` +
        `&limit=1`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.features && data.features.length > 0) {
        const feature = data.features[0];
        const [longitude, latitude] = feature.center;

        return {
          latitude,
          longitude,
          address,
          placeName: feature.place_name,
        };
      }

      return null;
    } catch (error) {
      console.error("Error geocodificando:", error);
      return null;
    }
  };

  const fetchRoute = async (origin, destinations) => {
    setLoadingRoute(true);
    try {
      const validDestinations = destinations.filter((d) => d !== null);

      if (validDestinations.length === 0) {
        setLoadingRoute(false);
        return;
      }

      let waypoints = `${origin.longitude},${origin.latitude}`;

      for (const dest of validDestinations) {
        waypoints += `;${dest.longitude},${dest.latitude}`;
      }

      const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${waypoints}?geometries=geojson&overview=full&steps=true&access_token=${MAPBOX_TOKEN}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const coordinates = route.geometry.coordinates.map((coord) => [
          coord[1],
          coord[0],
        ]);
        setRouteCoordinates(coordinates);

        setRouteInfo({
          distance: (route.distance / 1000).toFixed(2),
          duration: Math.round(route.duration / 60),
          stops: validDestinations.length,
        });

        if (mapRef.current && coordinates.length > 0) {
          const allPoints = [...coordinates];
          validDestinations.forEach((dest) => {
            allPoints.push([dest.latitude, dest.longitude]);
          });
          allPoints.push([origin.latitude, origin.longitude]);

          const bounds = L.latLngBounds(allPoints);
          mapRef.current.fitBounds(bounds, { padding: [50, 50] });
        }
      }
    } catch (error) {
      console.error("Error obteniendo ruta:", error);
    } finally {
      setLoadingRoute(false);
    }
  };

  const processRiderRoute = async (riderDetails) => {
    if (
      !riderDetails.currentLocation ||
      !riderDetails.currentLocation.latitude ||
      !riderDetails.currentLocation.longitude
    ) {
      setLoadingRoute(false);
      return;
    }

    const riderLocation = {
      latitude: riderDetails.currentLocation.latitude,
      longitude: riderDetails.currentLocation.longitude,
    };

    if (
      riderDetails.deliveries &&
      riderDetails.deliveries.activeDropoffAddresses &&
      riderDetails.deliveries.activeDropoffAddresses.length > 0
    ) {
      const geocodedAddresses = [];

      for (const address of riderDetails.deliveries.activeDropoffAddresses) {
        const geocoded = await geocodeAddress(address);
        if (geocoded) {
          geocodedAddresses.push(geocoded);
        }
      }

      if (geocodedAddresses.length > 0) {
        setDeliveryMarkers(geocodedAddresses);
        await fetchRoute(riderLocation, geocodedAddresses);
      }
    }

    setLoadingRoute(false);
  };

  const fetchRiderDetailsAndRoute = async (riderId) => {
    setLoadingRoute(true);

    try {
      if (riderDetailsCache[riderId]) {
        await processRiderRoute(riderDetailsCache[riderId]);
        return;
      }

      const response = await fetch(`${urls.base}/riders/${riderId}/details`);
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const riderDetails = await response.json();
      setRiderDetailsCache((prev) => ({
        ...prev,
        [riderId]: riderDetails,
      }));

      await processRiderRoute(riderDetails);
    } catch (error) {
      console.error("Error obteniendo detalles del rider:", error);
      setLoadingRoute(false);
    }
  };

  const handleRiderClick = async (rider) => {
    setSelectedRiderForRoute(rider);
    await fetchRiderDetailsAndRoute(rider.employeeId);
  };

  const clearRoute = () => {
    setRouteCoordinates([]);
    setRouteInfo(null);
    setSelectedRiderForRoute(null);
    setDeliveryMarkers([]);
  };

  const fetchRiderDetails = async (riderId) => {
    const event = new CustomEvent("riderSelectedFromMap", {
      detail: { riderId: riderId },
    });
    window.dispatchEvent(event);
  };

  const handleShowDetails = (riderId) => {
    fetchRiderDetails(riderId);
  };

  const handleOpenModal = (riderId) => {
    setSelectedRiderId(riderId);
    setModalOpen(true);
  };

  // ===== MULTI-TENANT: Usar ciudades dinámicas del tenant en lugar de hardcoded =====
  const buttons = tenantCities;

  const connectWebSocket = () => {
    if (
      isConnectingRef.current ||
      (wsRef.current && wsRef.current.readyState === WebSocket.OPEN)
    ) {
      return;
    }

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    try {
      isConnectingRef.current = true;
      const ws = new WebSocket(urls.ws);
      wsRef.current = ws;

      ws.onopen = async () => {
        isConnectingRef.current = false;
        setWsStatus("Conectado");

        // ✅ MULTI-TENANT: Cargar todos los polígonos del tenant
        const allCompanyPolygons = await loadAllPolygons();
        setActivePolygon(allCompanyPolygons);

        ws.send(JSON.stringify({ action: "subscribe_all" }));
        try {
          const response = await fetch(`${urls.base}/rider-locations/refresh`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
          });

          if (response.ok) {
            const result = await response.json();
          }
        } catch (error) {
          console.error("Error en llamada al endpoint de refresh:", error);
        }
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          if (
            message.type === "rider_locations" &&
            message.data &&
            message.data.locations
          ) {
            let inferredCityId;
            if (message.data.city_id) {
              inferredCityId = message.data.city_id;
            } else if (selectedCity) {
              inferredCityId = selectedCity;
            } else {
              inferredCityId = null;
            }

            // ✅ Obtener las cityIds válidas para este tenant
            const validCityIds = tenantCities.map(city => city.id);

            if (selectedCity) {
              const ridersWithCityId = message.data.locations
                .filter((rider) => {
                  // Filtrar por cityIds válidas de la empresa
                  const riderCityId = rider.cityId || inferredCityId || selectedCity;
                  return validCityIds.includes(riderCityId);
                })
                .map((rider) => {
                  const normalizedRider = {
                    ...rider,
                    cityId: inferredCityId || selectedCity,
                    deliveredOrders:
                      rider.deliveredOrders ||
                      rider.completedDeliveriesCount ||
                      0,
                    name: rider.name || rider.riderName || null,
                  };
                  return normalizedRider;
                });

              setRiders(ridersWithCityId);
            } else {
              setRiders((prevRiders) => {
                const ridersMap = new Map();

                prevRiders.forEach((rider) => {
                  ridersMap.set(rider.employeeId, rider);
                });

                message.data.locations.forEach((newRider) => {
                  const riderCityId = newRider.cityId || inferredCityId;

                  // ✅ Solo agregar riders de ciudades válidas para esta empresa
                  if (validCityIds.includes(riderCityId)) {
                    const riderWithCityId = {
                      ...newRider,
                      cityId: inferredCityId,
                      deliveredOrders:
                        newRider.deliveredOrders ||
                        newRider.completedDeliveriesCount ||
                        0,
                      name: newRider.name || newRider.riderName || null,
                    };
                    ridersMap.set(newRider.employeeId, riderWithCityId);
                  }
                });

                return Array.from(ridersMap.values());
              });
            }
          }
        } catch (error) {
          // console.error('Error parsing WebSocket message:', error);
        }
      };

      ws.onclose = () => {
        isConnectingRef.current = false;
        setWsStatus("Desconectado");
        setRiders([]);

        setTimeout(() => {
          connectWebSocket();
        }, 3000);
      };

      ws.onerror = (error) => {
        isConnectingRef.current = false;
        setWsStatus("Error");
      };
    } catch (error) {
      isConnectingRef.current = false;
      setWsStatus("Error");

      setTimeout(() => {
        connectWebSocket();
      }, 3000);
    }
  };

  useEffect(() => {
    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      isConnectingRef.current = false;
    };
  }, [company]);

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
  }, []);

  const handleCityClick = async (button) => {
    setSelectedCity(button.id);
    setRiders([]);
    clearRoute();
    setRiderDetailsCache({});

    try {
      const response = await fetch(button.geojson);
      const geojsonData = await response.json();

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
      console.error("Error cargando GeoJSON:", error);
    }

    if (mapRef.current && button.coords) {
      mapRef.current.setView(button.coords, button.zoom || 12);
    }

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          action: "subscribe_city",
          city_id: button.id,
        })
      );
    }

    try {
      const response = await fetch(
        `${urls.base}/rider-locations/refresh/city/${button.id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const result = await response.json();
      }
    } catch (error) {
      console.error(
        `Error en llamada al endpoint de refresh (${company}):`,
        error
      );
    }
  };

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
          console.error(`Error cargando GeoJSON para ${button.label}:`, error);
        }
      }
    }

    return allPolygonsArray;
  };

  const getStatusColor = (status) =>
    STATUS_COLORS[status] || STATUS_COLORS.default;

  const createVehicleIcon = (rider) => {
    const hasDelivery = rider.hasActiveDelivery;
    const isSelectedForRoute =
      selectedRiderForRoute?.employeeId === rider.employeeId;

    let activeColor;
    if (rider.status === "working") {
      activeColor = "#69d338ff";
    } else if (rider.status === "late") {
      activeColor = "#f02525ff";
    } else {
      activeColor = "#e5ff00ff";
    }

    const shadowEffect = isSelectedForRoute
      ? `filter="drop-shadow(0 0 8px rgba(59, 130, 246, 1))"`
      : hasDelivery
      ? `filter="drop-shadow(0 0 1px rgba(56, 24, 133, 1))"`
      : "";

    let svgIcon;

    switch (rider.vehicleName?.toLowerCase()) {
      case "bicycle":
        svgIcon = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" ${shadowEffect}>
${
  isSelectedForRoute
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#3b82f6" stroke-width="3" opacity="0.8"/>'
    : hasDelivery
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#1208a1ff" stroke-width="2" opacity="0.5"/>'
    : ""
}
<path d="M15.5 5.75C16.6 5.75 17.5 4.85 17.5 3.75C17.5 2.65 16.6 1.75 15.5 1.75C14.4 1.75 13.5 2.65 13.5 3.75C13.5 4.85 14.4 5.75 15.5 5.75ZM5 12.25C2.2 12.25 0 14.45 0 17.25C0 20.05 2.2 22.25 5 22.25C7.8 22.25 10 20.05 10 17.25C10 14.45 7.8 12.25 5 12.25ZM5 20.75C3.1 20.75 1.5 19.15 1.5 17.25C1.5 15.35 3.1 13.75 5 13.75C6.9 13.75 8.5 15.35 8.5 17.25C8.5 19.15 6.9 20.75 5 20.75ZM10.8 10.75L13.2 8.35L14 9.15C15.3 10.45 17 11.25 19.1 11.25V9.25C17.6 9.25 16.4 8.65 15.5 7.75L13.6 5.85C13.1 5.45 12.6 5.25 12 5.25C11.4 5.25 10.9 5.45 10.6 5.85L7.8 8.65C7.4 9.05 7.2 9.55 7.2 10.05C7.2 10.65 7.4 11.15 7.8 11.45L11 14.25V19.25H13V13.05L10.8 10.75ZM19 12.25C16.2 12.25 14 14.45 14 17.25C14 20.05 16.2 22.25 19 22.25C21.8 22.25 24 20.05 24 17.25C24 14.45 21.8 12.25 19 12.25ZM19 20.75C17.1 20.75 15.5 19.15 15.5 17.25C15.5 15.35 17.1 13.75 19 13.75C20.9 13.75 22.5 15.35 22.5 17.25C22.5 19.15 20.9 20.75 19 20.75Z" fill="${activeColor}"/>
</svg>`;
        break;
      case "motorbike":
        svgIcon = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" ${shadowEffect}>
${
  isSelectedForRoute
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#3b82f6" stroke-width="3" opacity="0.8"/>'
    : hasDelivery
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#1208a1ff" stroke-width="2" opacity="0.5"/>'
    : ""
}
<path d="M19 7C19 5.9 18.1 5 17 5H14V7H17V9.65L13.52 14H10V9H6C3.79 9 2 10.79 2 13V16H4C4 17.66 5.34 19 7 19C8.66 19 10 17.66 10 16H14.48L19 10.35V7ZM4 14V13C4 11.9 4.9 11 6 11H8V14H4ZM7 17C6.45 17 6 16.55 6 16H8C8 16.55 7.55 17 7 17Z" fill="${activeColor}"/>
<path d="M10 6H5V8H10V6Z" fill="${activeColor}"/>
<path d="M19 13C17.34 13 16 14.34 16 16C16 17.66 17.34 19 19 19C20.66 19 22 17.66 22 16C22 14.34 20.66 13 19 13ZM19 17C18.45 17 18 16.55 18 16C18 15.45 18.45 15 19 15C19.55 15 20 15.45 20 16C20 16.55 19.55 17 19 17Z" fill="${activeColor}"/>
</svg>`;
        break;
      case "car":
        svgIcon = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" ${shadowEffect}>
${
  isSelectedForRoute
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#3b82f6" stroke-width="3" opacity="0.8"/>'
    : hasDelivery
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#1208a1ff" stroke-width="2" opacity="0.5"/>'
    : ""
}
<path d="M6 19V20C6 20.2833 5.90417 20.5208 5.7125 20.7125C5.52083 20.9042 5.28333 21 5 21H4C3.71667 21 3.47917 20.9042 3.2875 20.7125C3.09583 20.5208 3 20.2833 3 20V12L5.1 6C5.2 5.7 5.37917 5.45833 5.6375 5.275C5.89583 5.09167 6.18333 5 6.5 5H17.5C17.8167 5 18.1042 5.09167 18.3625 5.275C18.6208 5.45833 18.8 5.7 18.9 6L21 12V20C21 20.2833 20.9042 20.5208 20.7125 20.7125C20.5208 20.9042 20.2833 21 20 21H19C18.7167 21 18.4792 20.9042 18.2875 20.7125C18.0958 20.5208 18 20.2833 18 20V19H6ZM5.8 10H18.2L17.15 7H6.85L5.8 10ZM7.5 16C7.91667 16 8.27083 15.8542 8.5625 15.5625C8.85417 15.2708 9 14.9167 9 14.5C9 14.0833 8.85417 13.7292 8.5625 13.4375C8.27083 13.1458 7.91667 13 7.5 13C7.08333 13 6.72917 13.1458 6.4375 13.4375C6.14583 13.7292 6 14.0833 6 14.5C6 14.9167 6.14583 15.2708 6.4375 15.5625C6.72917 15.8542 7.08333 16 7.5 16ZM16.5 16C16.9167 16 17.2708 15.8542 17.5625 15.5625C17.8542 15.2708 18 14.9167 18 14.5C18 14.0833 17.8542 13.7292 17.5625 13.4375C17.2708 13.1458 16.9167 13 16.5 13C16.0833 13 15.7292 13.1458 15.4375 13.4375C15.1458 13.7292 15 14.0833 15 14.5C15 14.9167 15.1458 15.2708 15.4375 15.5625C15.7292 15.8542 16.0833 16 16.5 16ZM5 17H19V12H5V17Z" fill="${activeColor}"/>
</svg>`;
        break;
      default:
        svgIcon = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" ${shadowEffect}>
${
  isSelectedForRoute
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#3b82f6" stroke-width="3" opacity="0.8"/>'
    : hasDelivery
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#1208a1ff" stroke-width="2" opacity="0.5"/>'
    : ""
}
<path d="M19 7C19 5.9 18.1 5 17 5H14V7H17V9.65L13.52 14H10V9H6C3.79 9 2 10.79 2 13V16H4C4 17.66 5.34 19 7 19C8.66 19 10 17.66 10 16H14.48L19 10.35V7ZM4 14V13C4 11.9 4.9 11 6 11H8V14H4ZM7 17C6.45 17 6 16.55 6 16H8C8 16.55 7.55 17 7 17Z" fill="${activeColor}"/>
<path d="M10 6H5V8H10V6Z" fill="${activeColor}"/>
<path d="M19 13C17.34 13 16 14.34 16 16C16 17.66 17.34 19 19 19C20.66 19 22 17.66 22 16C22 14.34 20.66 13 19 13ZM19 17C18.45 17 18 16.55 18 16C18 15.45 18.45 15 19 15C19.55 15 20 15.45 20 16C20 16.55 19.55 17 19 17Z" fill="${activeColor}"/>
</svg>`;
    }

    return L.divIcon({
      className: isSelectedForRoute
        ? "rider-icon-selected-route"
        : hasDelivery
        ? "rider-icon-with-delivery"
        : "rider-icon",
      html: svgIcon,
      iconSize: [35, 35],
      iconAnchor: [17.5, 17.5],
    });
  };

  const createDeliveryIcon = (index) => {
    const svgIcon = `<svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="10" fill="#ef4444" opacity="0.2"/>
      <circle cx="12" cy="12" r="7" fill="#ef4444"/>
      <text x="12" y="16" text-anchor="middle" fill="white" font-size="12" font-weight="bold">${
        index + 1
      }</text>
    </svg>`;

    return L.divIcon({
      className: "delivery-location-icon",
      html: svgIcon,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });
  };

  return (
    <div className="rider-map-container">
      <div className="sidebar">
        <Filter company={company} selectedRiderIdFromMap={selectedRiderId} />
      </div>

      <div className="city-buttons-container">
        <button
            className={`city-button ${selectedCity === null ? "active" : ""}`}
            onClick={async () => {
              setSelectedCity(null);
              setRiders([]);
              clearRoute();
              setRiderDetailsCache({});

              const allCompanyPolygons = await loadAllPolygons();
              setActivePolygon(allCompanyPolygons);

              if (mapRef.current && tenantCities.length > 0) {
                const activeCityIds = tenantCities.map(city => city.id);
                const defaultCenter = getDefaultCenterForCities(activeCityIds);
                mapRef.current.setView(defaultCenter, 10);
              }

              if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                wsRef.current.send(JSON.stringify({ action: "subscribe_all" }));
              }

              try {
                const response = await fetch(
                  `${urls.base}/rider-locations/refresh`,
                  {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                    },
                  }
                );

                if (response.ok) {
                  const result = await response.json();
                }
              } catch (error) {
                console.error(
                  `Error en llamada al endpoint de refresh (${company}):`,
                  error
                );
              }
            }}
          >
            TODAS
          </button>

        {buttons.map((button) => (
          <button
            key={button.id}
            className={`city-button ${
              selectedCity === button.id ? "active" : ""
            }`}
            onClick={() => handleCityClick(button)}
          >
            {button.code}
          </button>
        ))}
      </div>

      <div className="map-container">
        <div className="status-bar">
          <div>
            WebSocket:{" "}
            <span
              className={
                wsStatus === "Conectado"
                  ? "ws-status-connected"
                  : "ws-status-disconnected"
              }
            >
              {wsStatus}
            </span>
          </div>
          <div>Riders: {riders.length}</div>
          <div>
            Modo:{" "}
            {selectedCity ? `Ciudad ${selectedCity}` : "Todas las ciudades"}
          </div>
          <div>
            Empresa:{" "}
            <span className="company-indicator">{company?.toUpperCase()}</span>
          </div>
          {routeInfo && (
            <div
              style={{
                display: "flex",
                gap: "10px",
                alignItems: "center",
                padding: "5px 10px",
                background: "rgba(59, 130, 246, 0.2)",
                borderRadius: "5px",
                marginTop: "5px",
              }}
            >
              <span>Ruta: {routeInfo.distance} km</span>
              <span>{routeInfo.duration} min</span>
              <span>{routeInfo.stops} paradas</span>
              <button
                onClick={clearRoute}
                style={{
                  background: "#ef4444",
                  color: "white",
                  border: "none",
                  padding: "2px 8px",
                  borderRadius: "3px",
                  cursor: "pointer",
                  fontSize: "12px",
                }}
              >
                Limpiar
              </button>
            </div>
          )}
        </div>

        <MapContainer
          center={tenantCities.length > 0 ? getDefaultCenterForCities(tenantCities.map(c => c.id)) : [40.4168, -3.7038]}
          zoom={10}
          className="leaflet-container"
          zoomControl={false}
          dragging={true}
          preferCanvas={true}
          ref={mapRef}
          maxBounds={[
            [27.0, -25.0], 
            [45.0, 10.0], 
          ]}
          maxBoundsViscosity={1.0}
          minZoom={5}
        >
          <TileLayer
            key={selectedMapStyle}
            url={mapStyles[selectedMapStyle].url}
            attribution={mapStyles[selectedMapStyle].attribution}
          />

          {activePolygon &&
            (Array.isArray(activePolygon) ? (
              activePolygon.map((polygon, index) => (
                <Polygon
                  key={`polygon-${index}-${polygonColor}-${polygonOpacity}`}
                  positions={polygon.coordinates.map((coord) => [
                    coord[1],
                    coord[0],
                  ])}
                  pathOptions={polygon.options}
                />
              ))
            ) : (
              <Polygon
                positions={
                  activePolygon.coordinates
                    ? activePolygon.coordinates.map((coord) => [
                        coord[1],
                        coord[0],
                      ])
                    : activePolygon.positions
                }
                pathOptions={activePolygon.options}
              />
            ))}

          {routeCoordinates.length > 0 && (
            <Polyline
              positions={routeCoordinates}
              pathOptions={{
                color: "#3b82f6",
                weight: 4,
                opacity: 0.8,
                dashArray: "10, 5",
                lineJoin: "round",
              }}
            />
          )}

          {deliveryMarkers.map((delivery, index) => (
            <Marker
              key={`delivery-${index}`}
              position={[delivery.latitude, delivery.longitude]}
              icon={createDeliveryIcon(index)}
            >
              <Popup
                eventHandlers={{
                  remove: () => {
                    clearRoute();
                  },
                }}
              >
                <div style={{ textAlign: "center" }}>
                  <strong>Entrega #{index + 1}</strong>
                  <br />
                  <span style={{ fontSize: "12px" }}>{delivery.address}</span>
                </div>
              </Popup>
            </Marker>
          ))}

          {riders.map((rider) => {
            if (
              !rider.latitude ||
              !rider.longitude ||
              rider.latitude === 0 ||
              rider.longitude === 0
            ) {
              return null;
            }

            return (
              <NonScalingMarker
                key={rider.employeeId}
                position={[rider.latitude, rider.longitude]}
                icon={createVehicleIcon(rider)}
                ref={(el) => {
                  if (el) {
                    markersRef.current[rider.employeeId] = el;
                    if (forceOpenPopup === rider.employeeId) {
                      setTimeout(() => {
                        el.openPopup();
                        setForceOpenPopup(null);
                      }, 100);
                    }
                  }
                }}
                eventHandlers={{
                  click: () => handleRiderClick(rider),
                }}
              >
                <Popup
                  autoClose={false}
                  closeOnClick={false}
                  className="rider-popup-sticky"
                >
                  <div className="rider-popup-content">
                    <h4>{rider.name || `Rider ${rider.employeeId}`}</h4>
                    <div className="popup-info">
                      <span>
                        <strong>ID: </strong> {rider.employeeId}
                      </span>
                      <span>
                        <strong>Ciudad: </strong> {rider.cityId || "N/A"}
                      </span>
                      <span>
                        <strong>Estado: </strong>{" "}
                        <span
                          style={{
                            color: getStatusColor(rider.status),
                          }}
                        >
                          {rider.status || "desconocido"}
                        </span>
                      </span>
                      {rider.hasActiveDelivery && (
                        <span className="delivery-active">
                          En entrega activa
                        </span>
                      )}
                      {rider.vehicleName && (
                        <>
                          <span>
                            <strong>Vehículo: </strong> {rider.vehicleName}
                          </span>
                        </>
                      )}

                      <span className="coords">
                        {rider.latitude?.toFixed(4)},{" "}
                        {rider.longitude?.toFixed(4)}
                      </span>

                      {rider.hasActiveDelivery && (
                        <button
                          onClick={() => handleRiderClick(rider)}
                          style={{
                            marginTop: "8px",
                            width: "100%",
                            padding: "6px",
                            background: loadingRoute ? "#6b7280" : "#10b981",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: loadingRoute ? "wait" : "pointer",
                            fontSize: "12px",
                            fontWeight: "600",
                          }}
                          disabled={loadingRoute}
                        >
                          {loadingRoute
                            ? "Calculando rutas..."
                            : "Ver rutas de entrega"}
                        </button>
                      )}
                    </div>
                    <button
                      className="popup-details-btn"
                      onClick={() => handleShowDetails(rider.employeeId)}
                    >
                      Ver detalles completos
                    </button>
                  </div>
                </Popup>
              </NonScalingMarker>
            );
          })}
        </MapContainer>

        {/* Selector de mapas estilo Google Maps CON ANIMACIÓN */}
        <div
          style={{
            position: "absolute",
            bottom: "50px",
            right: "20px",
            zIndex: 1000,
          }}
        >
          {/* Botón principal */}
          <div
            onClick={() => {
              if (mapSelectorOpen) {
                setIsClosing(true);
                setTimeout(() => {
                  setMapSelectorOpen(false);
                  setIsClosing(false);
                }, 300);
              } else {
                setMapSelectorOpen(true);
              }
            }}
            style={{
              width: "100px",
              height: "100px",
              borderRadius: "10px",
              overflow: "hidden",
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(0,0,0,0.5)",
              border: "2px solid #1a1a1a",
              background: "#1a1a1a",
              transition: "transform 0.2s ease",
              transform: mapSelectorOpen ? "scale(0.95)" : "scale(1)",
            }}
          >
            <img
              src={mapStyles[selectedMapStyle].preview}
              alt={mapStyles[selectedMapStyle].name}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </div>

          {/* Panel expandido con ANIMACIÓN bidireccional */}
          {(mapSelectorOpen || isClosing) && (
            <div
              style={{
                position: "absolute",
                bottom: "120px",
                right: "0",
                background: "#1a1a1a",
                borderRadius: "8px",
                boxShadow: "0 4px 16px rgba(0,0,0,0.6)",
                padding: "12px",
                minWidth: "280px",
                animation: isClosing
                  ? "slideDown 0.3s ease-in"
                  : "slideUp 0.3s ease-out",
                transformOrigin: "bottom right",
              }}
            >
              <style>
                {`
                  @keyframes slideUp {
                    from {
                      opacity: 0;
                      transform: translateY(20px);
                    }
                    to {
                      opacity: 1;
                      transform: translateY(0);
                    }
                  }
                  @keyframes slideDown {
                    from {
                      opacity: 1;
                      transform: translateY(0);
                    }
                    to {
                      opacity: 0;
                      transform: translateY(20px);
                    }
                  }
                `}
              </style>

              {/* Grid de mapas */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "10px",
                  marginBottom: "12px",
                }}
              >
                {Object.entries(mapStyles).map(([key, style]) => (
                  <div
                    key={key}
                    onClick={() => {
                      setSelectedMapStyle(key);
                      setIsClosing(true);
                      setTimeout(() => {
                        setMapSelectorOpen(false);
                        setIsClosing(false);
                      }, 300);
                    }}
                    style={{
                      cursor: "pointer",
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        width: "80px",
                        height: "80px",
                        borderRadius: "4px",
                        overflow: "hidden",
                        border:
                          selectedMapStyle === key
                            ? "3px solid #3b82f6"
                            : "2px solid #333",
                        marginBottom: "4px",
                        transition: "all 0.2s",
                        background: "#222",
                      }}
                      onMouseEnter={(e) => {
                        if (selectedMapStyle !== key) {
                          e.currentTarget.style.border = "2px solid #555";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (selectedMapStyle !== key) {
                          e.currentTarget.style.border = "2px solid #333";
                        }
                      }}
                    >
                      <img
                        src={style.preview}
                        alt={style.name}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        color: selectedMapStyle === key ? "#3b82f6" : "#ccc",
                        fontWeight:
                          selectedMapStyle === key ? "bold" : "normal",
                      }}
                    >
                      {style.name}
                    </div>
                  </div>
                ))}
              </div>

              {/* Separador */}
              <div
                style={{
                  height: "1px",
                  background: "#333",
                  margin: "12px 0",
                }}
              ></div>

              {/* Sección de personalización de polígonos */}
              <div style={{ marginBottom: "12px" }}>
                <div
                  style={{
                    color: "#ccc",
                    fontSize: "12px",
                    fontWeight: "bold",
                    marginBottom: "8px",
                  }}
                >
                  Color del sombreado
                </div>

                {/* Paleta de colores */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(6, 1fr)",
                    gap: "6px",
                    marginBottom: "10px",
                  }}
                >
                  {predefinedColors.map((color) => (
                    <div
                      key={color}
                      onClick={() => setPolygonColor(color)}
                      style={{
                        width: "100%",
                        height: "32px",
                        borderRadius: "4px",
                        background: color,
                        cursor: "pointer",
                        border:
                          polygonColor === color
                            ? "3px solid #3b82f6"
                            : "2px solid #333",
                        transition: "all 0.2s",
                        boxShadow:
                          polygonColor === color
                            ? "0 0 8px rgba(59, 130, 246, 0.5)"
                            : "none",
                      }}
                      onMouseEnter={(e) => {
                        if (polygonColor !== color) {
                          e.currentTarget.style.border = "2px solid #555";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (polygonColor !== color) {
                          e.currentTarget.style.border = "2px solid #333";
                        }
                      }}
                    />
                  ))}
                </div>

                {/* Input de color personalizado */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "12px",
                  }}
                >
                  <input
                    type="color"
                    value={polygonColor}
                    onChange={(e) => setPolygonColor(e.target.value)}
                    style={{
                      width: "40px",
                      height: "32px",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      background: "transparent",
                    }}
                  />
                  <input
                    type="text"
                    value={polygonColor}
                    onChange={(e) => setPolygonColor(e.target.value)}
                    style={{
                      flex: 1,
                      padding: "6px 8px",
                      background: "#222",
                      border: "1px solid #333",
                      borderRadius: "4px",
                      color: "#ccc",
                      fontSize: "11px",
                      fontFamily: "monospace",
                    }}
                  />
                </div>
              </div>

              {/* Control de opacidad */}
              <div>
                <div
                  style={{
                    color: "#ccc",
                    fontSize: "12px",
                    fontWeight: "bold",
                    marginBottom: "8px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>Opacidad del sombreado</span>
                  <span
                    style={{
                      background: "#222",
                      padding: "2px 8px",
                      borderRadius: "3px",
                      fontSize: "11px",
                      fontFamily: "monospace",
                    }}
                  >
                    {Math.round(polygonOpacity * 100)}%
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={polygonOpacity}
                  onChange={(e) =>
                    setPolygonOpacity(parseFloat(e.target.value))
                  }
                  style={{
                    width: "100%",
                    height: "6px",
                    borderRadius: "3px",
                    background: `linear-gradient(to right, 
                      ${polygonColor}00 0%, 
                      ${polygonColor}ff 100%)`,
                    outline: "none",
                    cursor: "pointer",
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <RiderDetailModal
          riderId={selectedRiderId}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          company={company}
        />
      )}
    </div>
  );
}
