import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polygon,
  Polyline,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./Map.css";
import Filter from "../../filters/Filter";
import RiderDetailModal from "../../riders/RiderDetailModal";

import { getDefaultCenterForCities } from "../../../../utils/glovoCities";
import { riderLocationsApi } from "../../../../services/api";
import { useResizableDivider } from "../../../../hooks/useResizableDivider";
import { useMapPolygons } from "./hooks/useMapPolygons";
import { useRouteCalculation } from "./hooks/useRouteCalculation";
import { useWebSocket } from "../../../../hooks/useWebSocket";
import { useMapHandlers } from "./hooks/useMapHandlers";
import { useTenantCities } from "../../../../hooks/useTenantCities";
import { useMapEvents } from "./hooks/useMapEvents";
import { useCustomColors } from "../../../../hooks/useCustomColors";
import { PREDEFINED_POLYGON_COLORS, DEFAULT_MAP_STYLE } from "../../../../utils/mapConstants";
import { MAP_STYLES } from "../../../../config/mapStyles";
import { createVehicleIcon, createDeliveryIcon } from "../../../../utils/mapIcons";
import { NonScalingMarker } from "./NonScalingMarker";

export default function RiderMap() {
  const markersRef = useRef({});
  const [selectedCity, setSelectedCity] = useState(null);
  const mapRef = useRef(null);
  const [selectedRiderId, setSelectedRiderId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [forceOpenPopup, setForceOpenPopup] = useState(null);
  const [riderDetailsCache, setRiderDetailsCache] = useState({});
  const [selectedMapStyle, setSelectedMapStyle] = useState(() => {
    return localStorage.getItem("selectedMapStyle") || DEFAULT_MAP_STYLE;
  });
  const [mapSelectorOpen, setMapSelectorOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [showLegend, setShowLegend] = useState(false);

  // ===== OPTIMIZACIÓN: Estados locales para inputs de color/opacidad =====
  // Estos se usan SOLO para los inputs/sliders para que sean fluidos
  // El valor real (polygonColor/polygonOpacity) se actualiza con debounce
  const [localColor, setLocalColor] = useState("");
  const [localOpacity, setLocalOpacity] = useState(0);
  const debounceTimerRef = useRef(null);

  // ===== ESTADO PARA CONFIGURACIÓN DE RUTAS =====
  const [routeConfig, setRouteConfig] = useState({
    color: '#3b82f6',
    weight: 4,
    opacity: 0.8,
    dashArray: '10, 5'
  });

  // ===== RESPONSIVE DETECTION =====
  const [isResponsive, setIsResponsive] = useState(window.innerWidth <= 1683);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  // Detectar cambios de tamaño de ventana
  useEffect(() => {
    const handleResize = () => {
      setIsResponsive(window.innerWidth <= 1683);
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // ===== RESIZABLE DIVIDER HOOK =====
  const {
    mapHeight,
    setMapHeight,
    isDragging,
    enableTransition,
    handleDragStart,
    handleDragEnd,
    resetToDefault,
    sidebarWidth,
    setSidebarWidth,
    isDraggingHorizontal,
    enableTransitionHorizontal,
    handleDragStartHorizontal,
    handleDragEndHorizontal,
    resetToDefaultHorizontal,
  } = useResizableDivider(mapRef, isResponsive, isMobile);

  // ===== TENANT CITIES HOOK =====
  const { tenantCities, loadingCities } = useTenantCities();

  // ===== CUSTOM COLORS HOOK =====
  const { getColor, mapConfig } = useCustomColors();

  // ===== MAP POLYGONS HOOK =====
  const {
    activePolygon,
    setActivePolygon,
    polygonColor,
    setPolygonColor,
    polygonOpacity,
    setPolygonOpacity,
    loadCityPolygons,
    loadAllPolygons,
  } = useMapPolygons(tenantCities);

  // ===== INICIALIZAR CONFIGURACIONES DEL MAPA =====
  useEffect(() => {
    // Aplicar las configuraciones guardadas al cargar el componente
    if (mapConfig) {
      if (mapConfig.polygonColor && mapConfig.polygonOpacity !== undefined) {
        setPolygonColor(mapConfig.polygonColor);
        setPolygonOpacity(mapConfig.polygonOpacity);
      }
      // Actualizar configuración de rutas
      setRouteConfig({
        color: mapConfig.routeColor || '#3b82f6',
        weight: mapConfig.routeWeight || 4,
        opacity: mapConfig.routeOpacity || 0.8,
        dashArray: mapConfig.routeDashArray || '10, 5'
      });
    }
  }, [mapConfig, setPolygonColor, setPolygonOpacity]); // Ejecutar cuando mapConfig esté disponible

  // ===== ESCUCHAR CAMBIOS EN LA CONFIGURACIÓN DEL MAPA =====
  useEffect(() => {
    const handleMapConfigUpdate = (event) => {
      // Actualizar las configuraciones cuando cambien desde el panel de configuración
      if (event.detail) {
        setPolygonColor(event.detail.polygonColor);
        setPolygonOpacity(event.detail.polygonOpacity);
        // Actualizar configuración de rutas
        setRouteConfig({
          color: event.detail.routeColor || '#3b82f6',
          weight: event.detail.routeWeight || 4,
          opacity: event.detail.routeOpacity || 0.8,
          dashArray: event.detail.routeDashArray || '10, 5'
        });
      }
    };

    window.addEventListener('mapConfigUpdated', handleMapConfigUpdate);
    return () => window.removeEventListener('mapConfigUpdated', handleMapConfigUpdate);
  }, [setPolygonColor, setPolygonOpacity]);

  // ===== SINCRONIZAR valores locales con valores reales =====
  useEffect(() => {
    setLocalColor(polygonColor);
  }, [polygonColor]);

  useEffect(() => {
    setLocalOpacity(polygonOpacity);
  }, [polygonOpacity]);

  // ===== HANDLERS OPTIMIZADOS con debounce =====
  const handleColorChange = useCallback((newColor) => {
    // Actualizar visual inmediatamente (fluido)
    setLocalColor(newColor);

    // Actualizar el valor real con debounce (evita re-renders pesados)
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      setPolygonColor(newColor);
    }, 150); // 150ms de delay
  }, [setPolygonColor]);

  const handleOpacityChange = useCallback((newOpacity) => {
    // Actualizar visual inmediatamente (fluido)
    setLocalOpacity(newOpacity);

    // Actualizar el valor real con debounce (evita re-renders pesados)
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      setPolygonOpacity(newOpacity);
    }, 150); // 150ms de delay
  }, [setPolygonOpacity]);

  // Limpiar timer al desmontar
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // ===== OPTIMIZACIÓN: Memoizar iconos de riders =====
  // Cachear los iconos para evitar recrearlos en cada render
  const riderIconsCache = useRef(new Map());

  const getRiderIcon = useCallback((rider) => {
    const cacheKey = `${rider.employeeId}-${rider.status}-${rider.vehicleTypeId}-${rider.hasActiveDelivery}`;

    if (!riderIconsCache.current.has(cacheKey)) {
      riderIconsCache.current.set(cacheKey, createVehicleIcon(rider, null, getColor));
    }

    return riderIconsCache.current.get(cacheKey);
  }, [getColor]);

  // ===== ROUTE CALCULATION HOOK =====
  const {
    routeCoordinates,
    routeInfo,
    loadingRoute,
    selectedRiderForRoute,
    setSelectedRiderForRoute,
    deliveryMarkers,
    fetchRoute,
    fetchRiderDetailsAndRoute,
    handleRiderClick,
    clearRoute,
  } = useRouteCalculation(mapRef, riderDetailsCache, setRiderDetailsCache);

  // ===== WEBSOCKET HOOK =====
  const {
    riders,
    setRiders,
    wsStatus,
    wsRef,
    subscribeToCity,
    subscribeToAll,
    clearRiders,
  } = useWebSocket(
    tenantCities,
    loadingCities,
    selectedCity,
    loadAllPolygons,
    setActivePolygon,
    selectedRiderForRoute,
    deliveryMarkers,
    fetchRoute
  );

  // ===== OPTIMIZACIÓN: Limpiar cache de iconos (evitar memory leak) =====
  useEffect(() => {
    // Solo mantener iconos de riders activos
    const activeKeys = new Set(
      riders.map(r => `${r.employeeId}-${r.status}-${r.vehicleTypeId}-${r.hasActiveDelivery}`)
    );

    riderIconsCache.current.forEach((_, key) => {
      if (!activeKeys.has(key)) {
        riderIconsCache.current.delete(key);
      }
    });
  }, [riders]);

  // ===== LIMPIAR CACHE DE ICONOS CUANDO CAMBIEN LOS COLORES =====
  useEffect(() => {
    const handleColorsUpdate = () => {
      // Limpiar todo el cache para forzar la recreación de iconos con nuevos colores
      riderIconsCache.current.clear();
    };

    window.addEventListener('colorsUpdated', handleColorsUpdate);
    return () => window.removeEventListener('colorsUpdated', handleColorsUpdate);
  }, []);

  // ===== MAP HANDLERS HOOK =====
  const {
    handleCityClick,
    fetchRiderDetails,
    handleShowDetails,
    handleOpenModal: handleOpenModalFromHook,
  } = useMapHandlers({
    setSelectedCity,
    clearRoute,
    setRiderDetailsCache,
    setRiders,
    mapRef,
    wsRef,
    loadCityPolygons,
  });

  const handleOpenModal = (riderId) => {
    handleOpenModalFromHook(riderId, setSelectedRiderId, setModalOpen);
  };

  // ===== MAP EVENTS HOOK =====
  useMapEvents({ mapRef, markersRef, setForceOpenPopup });

  // ===== EVENTO: Cambiar a modo TODAS cuando se actualizan las ciudades =====
  useEffect(() => {
    const handleSwitchToAll = () => {
      setSelectedCity(null); // Cambiar a modo "TODAS"
      clearRiders(); // Limpiar riders actuales
      subscribeToAll(); // Suscribirse a todas las ciudades
    };

    window.addEventListener('switchToAllCities', handleSwitchToAll);

    return () => {
      window.removeEventListener('switchToAllCities', handleSwitchToAll);
    };
  }, [clearRiders, subscribeToAll]);

  // Effect para guardar preferencias en localStorage
  useEffect(() => {
    localStorage.setItem("selectedMapStyle", selectedMapStyle);
  }, [selectedMapStyle]);

  // ===== MULTI-TENANT: Usar ciudades dinámicas del tenant en lugar de hardcoded =====
  const buttons = tenantCities;

  // ===== OPTIMIZACIÓN: Memoizar renderizado de riders =====
  // Evita re-renderizar todos los markers cuando cambian colores/opacidad
  const ridersMarkers = useMemo(() => {
    return riders.map((rider) => {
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
          icon={getRiderIcon(rider)}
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
            autoClose={true}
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
                    className="rider-status-text"
                    style={{ color: getColor(rider.status) }}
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
                    className="view-route-button"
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
    });
  }, [riders, getRiderIcon, forceOpenPopup, handleRiderClick, loadingRoute]);

  return (
    <div className="rider-map-container">
      {/* Sidebar - Solo en pantallas GRANDES */}
      {!isResponsive && (
        <div
          className={`sidebar sidebar-desktop ${enableTransitionHorizontal ? 'with-transition' : ''}`}
          style={{ width: `${sidebarWidth}%` }}
        >
          <Filter selectedRiderIdFromMap={selectedRiderId} />
        </div>
      )}

      {/* Divisor horizontal - Solo en desktop */}
      {!isResponsive && (
        <div
          className="resize-divider-horizontal"
          onMouseDown={handleDragStartHorizontal}
          onTouchStart={handleDragStartHorizontal}
        >
          <div className="resize-divider-handle-horizontal">
            <span>⋮</span>
          </div>
        </div>
      )}

      {/* Botones de ciudad - En responsive van primero */}
      {isResponsive && (
        <div className="city-buttons-container city-buttons-responsive">
        {/* Logo RiTrack - Solo visible en responsive */}
        <div className="ritrack-logo-responsive">
          <div className="ritrack-logo-content">
            RiTrack
          </div>
        </div>

        <button
            className={`city-button ${selectedCity === null ? "active" : ""}`}
            onClick={() => {
              // ⚡ OPTIMIZACIÓN: Todo sin await - en paralelo
              setSelectedCity(null);
              clearRoute();
              setRiderDetailsCache({});

              // Cargar polígonos en background (sin await)
              loadAllPolygons().then(allPolygons => {
                setActivePolygon(allPolygons);
              });

              // Cambiar vista del mapa INMEDIATAMENTE - Centrado en España completa
              if (mapRef.current) {
                // Centro de España incluyendo Canarias: aproximadamente en el centro peninsular
                // Latitud: 40° (centro de la península)
                // Longitud: -3.7° (aproximadamente Madrid)
                // Zoom 7: más cerca para ver mejor España + Canarias
                mapRef.current.setView([40.0, -3.7], 7);
              }

              // Suscribir WebSocket INMEDIATAMENTE
              if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                wsRef.current.send(JSON.stringify({ action: "subscribe_all" }));
              }

              // Refresh en background (sin await)
              riderLocationsApi.refresh().catch(() => {
                // Error silencioso
              });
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

        {/* Icono de información con leyenda - DERECHA */}
        <div
          className="city-legend-icon"
          onMouseEnter={() => setShowLegend(true)}
          onMouseLeave={() => setShowLegend(false)}
        >
          <span className="info-icon">i</span>
          {showLegend && (
            <div className="city-legend-tooltip">
              <div className="legend-title">Leyenda de Ciudades</div>
              {buttons.map((button) => (
                <div key={button.id} className="legend-item">
                  <span className="legend-code">{button.code}</span>
                  <span className="legend-separator">-</span>
                  <span className="legend-name">{button.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        </div>
      )}

      {/* Botones de ciudad - En pantallas GRANDES */}
      {!isResponsive && (
        <div
          className="city-buttons-container city-buttons-desktop"
          style={{ width: `calc(100% - ${sidebarWidth}% - 6px)` }}
        >
          {/* Logo RiTrack - Solo visible en responsive */}
          <div className="ritrack-logo-responsive">
            <div className="ritrack-logo-content">
              🏍️ RiTrack
            </div>
          </div>

          <button
              className={`city-button ${selectedCity === null ? "active" : ""}`}
              onClick={() => {
                // ⚡ OPTIMIZACIÓN: Todo sin await - en paralelo
                setSelectedCity(null);
                clearRoute();
                setRiderDetailsCache({});

                // Cargar polígonos en background (sin await)
                loadAllPolygons().then(allPolygons => {
                  setActivePolygon(allPolygons);
                });

                // Cambiar vista del mapa INMEDIATAMENTE - Centrado en España completa
                if (mapRef.current) {
                  // Centro de España incluyendo Canarias: aproximadamente en el centro peninsular
                  // Latitud: 40° (centro de la península)
                  // Longitud: -3.7° (aproximadamente Madrid)
                  // Zoom 7: más cerca para ver mejor España + Canarias
                  mapRef.current.setView([40.0, -3.7], 7);
                }

                // Suscribir WebSocket INMEDIATAMENTE
                if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                  wsRef.current.send(JSON.stringify({ action: "subscribe_all" }));
                }

                // Refresh en background (sin await)
                riderLocationsApi.refresh().catch(() => {
                  // Error silencioso
                });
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

          {/* Icono de información con leyenda - DERECHA */}
          <div
            className="city-legend-icon"
            onMouseEnter={() => setShowLegend(true)}
            onMouseLeave={() => setShowLegend(false)}
          >
            <span className="info-icon">i</span>
            {showLegend && (
              <div className="city-legend-tooltip">
                <div className="legend-title">Leyenda de Ciudades</div>
                {buttons.map((button) => (
                  <div key={button.id} className="legend-item">
                    <span className="legend-code">{button.code}</span>
                    <span className="legend-separator">-</span>
                    <span className="legend-name">{button.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div
        className={`map-container ${
          isResponsive
            ? (enableTransition ? 'with-transition' : '')
            : 'map-container-desktop'
        }`}
        style={
          isResponsive
            ? { height: `${mapHeight}vh` }
            : { width: `calc(100% - ${sidebarWidth}% - 6px)` }
        }
      >
        {/* Botón de reset cuando el mapa está casi oculto */}
        {mapHeight < 15 && isResponsive && (
          <button
            className="resize-reset-button resize-reset-top"
            onClick={resetToDefault}
            title="Mostrar mapa y filtro (50/50)"
          >
            ↓ Mostrar Mapa
          </button>
        )}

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
            Ciudades:{" "}
            <span className="company-indicator">{tenantCities.length} activas</span>
          </div>
          {routeInfo && (
            <div className="route-info-container">
              <span>Ruta: {routeInfo.distance} km</span>
              <span>{routeInfo.duration} min</span>
              <span>{routeInfo.stops} paradas</span>
              <button
                onClick={clearRoute}
                className="route-clear-button"
              >
                Limpiar
              </button>
            </div>
          )}
        </div>

        <MapContainer
          center={[40.0, -3.7]}
          zoom={7}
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
            url={MAP_STYLES[selectedMapStyle].url}
            attribution={MAP_STYLES[selectedMapStyle].attribution}
          />

          {activePolygon &&
            (Array.isArray(activePolygon) ? (
              activePolygon.map((polygon, index) => (
                <Polygon
                  key={`polygon-${polygon.cityId || index}`}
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
                color: routeConfig.color,
                weight: routeConfig.weight,
                opacity: routeConfig.opacity,
                dashArray: routeConfig.dashArray,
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
                <div className="delivery-popup-content">
                  <strong>Entrega #{index + 1}</strong>
                  <br />
                  <span className="delivery-popup-address">{delivery.address}</span>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Riders markers memoizados (optimización de rendimiento) */}
          {ridersMarkers}
        </MapContainer>

        {/* Selector de mapas estilo Google Maps CON ANIMACIÓN */}
        <div className="map-selector-container">
          {/* Botón principal */}
          <div
            onClick={() => {
              if (mapSelectorOpen) {
                setIsClosing(true);
                setTimeout(() => {
                  setMapSelectorOpen(false);
                  setIsClosing(false);
                }, 250);
              } else {
                setMapSelectorOpen(true);
              }
            }}
            className="map-selector-button"
          >
            <img
              src={MAP_STYLES[selectedMapStyle].preview}
              alt={MAP_STYLES[selectedMapStyle].name}
            />
          </div>

          {/* Panel expandido con ANIMACIÓN bidireccional */}
          {(mapSelectorOpen || isClosing) && (
            <div
              className={`map-selector-panel ${isClosing ? 'closing' : 'opening'}`}
            >
              {/* Grid de mapas */}
              <div className="map-selector-grid">
                {Object.entries(MAP_STYLES).map(([key, style]) => (
                  <div
                    key={key}
                    onClick={() => {
                      setSelectedMapStyle(key);
                      setIsClosing(true);
                      setTimeout(() => {
                        setMapSelectorOpen(false);
                        setIsClosing(false);
                      }, 250);
                    }}
                    className="map-selector-item"
                  >
                    <div className={`map-preview-container ${selectedMapStyle === key ? 'selected' : ''}`}>
                      <img
                        src={style.preview}
                        alt={style.name}
                      />
                    </div>
                    <div className={`map-name ${selectedMapStyle === key ? 'selected' : ''}`}>
                      {style.name}
                    </div>
                  </div>
                ))}
              </div>

              {/* Separador */}
              <div className="map-selector-separator"></div>

              {/* Sección de personalización de polígonos */}
              <div className="polygon-customization">
                <div className="polygon-section-title">
                  Color del sombreado
                </div>

                {/* Paleta de colores */}
                <div className="color-palette-grid">
                  {PREDEFINED_POLYGON_COLORS.map((color) => (
                    <div
                      key={color}
                      onClick={() => handleColorChange(color)}
                      className={`color-palette-item ${localColor === color ? 'selected' : ''}`}
                      style={{ background: color }}
                    />
                  ))}
                </div>

                {/* Input de color personalizado */}
                <div className="color-input-container">
                  <input
                    type="color"
                    value={localColor}
                    onChange={(e) => handleColorChange(e.target.value)}
                    className="color-picker-input"
                  />
                  <input
                    type="text"
                    value={localColor}
                    onChange={(e) => handleColorChange(e.target.value)}
                    className="color-text-input"
                  />
                </div>
              </div>

              {/* Control de opacidad */}
              <div>
                <div className="polygon-section-title-with-value">
                  <span>Opacidad del sombreado</span>
                  <span className="opacity-value">
                    {Math.round(localOpacity * 100)}%
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={localOpacity}
                  onChange={(e) =>
                    handleOpacityChange(parseFloat(e.target.value))
                  }
                  className="opacity-slider"
                  style={{
                    background: `linear-gradient(to right,
                      ${localColor}00 0%,
                      ${localColor}ff 100%)`,
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Barra divisoria redimensionable - Solo en responsive */}
      {isResponsive && (
        <div
          className="resize-divider"
          onMouseDown={handleDragStart}
          onTouchStart={handleDragStart}
          style={{
            cursor: isDragging ? 'grabbing' : 'grab',
          }}
        >
          <div className="resize-divider-line">
            <div className="resize-divider-handle">
              <svg width="40" height="6" viewBox="0 0 40 6" fill="none">
                <rect width="40" height="2" rx="1" fill="currentColor" opacity="0.5"/>
                <rect y="4" width="40" height="2" rx="1" fill="currentColor" opacity="0.5"/>
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar con altura dinámica - Solo en responsive */}
      {isResponsive && (
        <div className={`sidebar ${enableTransition ? 'with-transition' : ''}`} style={{
          height: `${100 - mapHeight}vh`
        }}>
          {/* Botón de reset cuando el sidebar está casi oculto */}
          {mapHeight > 75 && (
            <button
              className="resize-reset-button resize-reset-bottom"
              onClick={resetToDefault}
              title="Mostrar mapa y filtro (50/50)"
            >
              ↑ Mostrar Filtro
            </button>
          )}
          <Filter selectedRiderIdFromMap={selectedRiderId} />
        </div>
      )}

      {modalOpen && (
        <RiderDetailModal
          riderId={selectedRiderId}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
