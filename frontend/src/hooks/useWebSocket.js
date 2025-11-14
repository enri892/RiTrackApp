import { useState, useRef, useEffect } from 'react';
import { getJWT, getTenantId } from '../utils/auth';
import { riderLocationsApi } from '../services/api';

/**
 * Hook personalizado para manejar conexión WebSocket de riders en tiempo real
 *
 * ✅ MULTI-TENANT: Autenticación con JWT
 * ✅ Reconexión automática
 * ✅ Filtrado por ciudades del tenant
 * ✅ Actualización automática de rutas
 *
 * @param {Array} tenantCities - Ciudades activas del tenant
 * @param {boolean} loadingCities - Indica si las ciudades están cargando
 * @param {string|null} selectedCity - Ciudad seleccionada actualmente
 * @param {Function} loadAllPolygons - Función para cargar polígonos
 * @param {Function} setActivePolygon - Setter para actualizar polígonos activos
 * @param {Object} selectedRiderForRoute - Rider seleccionado para mostrar ruta
 * @param {Array} deliveryMarkers - Marcadores de entregas
 * @param {Function} fetchRoute - Función para calcular ruta
 * @returns {Object} Estados y funciones para manejar WebSocket
 */
export const useWebSocket = (
  tenantCities,
  loadingCities,
  selectedCity,
  loadAllPolygons,
  setActivePolygon,
  selectedRiderForRoute,
  deliveryMarkers,
  fetchRoute
) => {
  // ===== ESTADOS =====
  const [riders, setRiders] = useState([]);
  const [wsStatus, setWsStatus] = useState("Desconectado");

  // ===== REFS =====
  const wsRef = useRef(null);
  const isConnectingRef = useRef(false);

  // ===== CONECTAR WEBSOCKET =====
  const connectWebSocket = () => {
    // Prevenir múltiples conexiones simultáneas
    if (
      isConnectingRef.current ||
      (wsRef.current && wsRef.current.readyState === WebSocket.OPEN)
    ) {
      return;
    }

    // Cerrar conexión anterior si existe
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    try {
      isConnectingRef.current = true;

      // ✅ MULTI-TENANT: Construir WebSocket URL dinámicamente desde VITE_API_URL
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
      const wsUrl = `${API_BASE_URL.replace('http', 'ws')}/ws/rider-locations-native`;

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      // ===== EVENTO: CONEXIÓN ABIERTA =====
      ws.onopen = async () => {
        isConnectingRef.current = false;
        setWsStatus("Conectado");
        console.log('🔌 WebSocket CONECTADO');

        // ✅ PASO 1: AUTENTICAR CON JWT (CRÍTICO PARA MULTI-TENANT)
        const token = getJWT();
        const currentTenantId = getTenantId();

        if (token) {
          const authMessage = {
            action: "authenticate",
            token: token,
            tenantId: currentTenantId  // ✅ Enviar el tenant específico
          };
          ws.send(JSON.stringify(authMessage));
        }

        // ✅ PASO 2: Cargar polígonos
        const allCompanyPolygons = await loadAllPolygons();
        setActivePolygon(allCompanyPolygons);

        // ✅ PASO 3: Suscribirse después de autenticar
        ws.send(JSON.stringify({ action: "subscribe_all" }));

        try {
          // ✅ MIGRADO A MULTI-TENANT: Usar riderLocationsApi con autenticación automática
          await riderLocationsApi.refresh();
        } catch (error) {
        }
      };

      // ===== EVENTO: MENSAJE RECIBIDO =====
      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          console.log('📨 WebSocket mensaje recibido:', message);

          if (
            message.type === "rider_locations" &&
            message.data &&
            message.data.locations
          ) {
            console.log('🏍️ RIDERS recibidos:', message.data.locations.length, 'riders para city_id:', message.data.city_id);

            // ✅ Obtener las cityIds válidas para este tenant
            const validCityIds = tenantCities.map(city => city.id);
            console.log('🏙️ CityIds válidos para este tenant:', validCityIds);

            if (selectedCity) {
              // MODO: Ciudad específica seleccionada - SOLO mostrar riders de esa ciudad
              // ⚡ IMPORTANTE: Si el mensaje NO es de la ciudad seleccionada, IGNORARLO
              const messageCityId = message.data.city_id;

              if (messageCityId && messageCityId !== selectedCity) {
                // El mensaje es de otra ciudad, NO actualizar el estado
                return;
              }

              const ridersWithCityId = message.data.locations
                .filter((rider) => {
                  const riderCityId = rider.cityId || messageCityId;
                  // ⚡ IMPORTANTE: Solo mostrar riders que pertenezcan a la ciudad seleccionada
                  return riderCityId === selectedCity;
                })
                .map((rider) => {
                  const normalizedRider = {
                    ...rider,
                    cityId: messageCityId || selectedCity,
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
              // MODO: Todas las ciudades (merge incremental)
              const messageCityId = message.data.city_id;

              setRiders((prevRiders) => {
                const ridersMap = new Map();

                // Mantener riders existentes
                prevRiders.forEach((rider) => {
                  ridersMap.set(rider.employeeId, rider);
                });

                // Actualizar/agregar nuevos riders
                message.data.locations.forEach((newRider) => {
                  const riderCityId = newRider.cityId || messageCityId;

                  // ✅ Solo agregar riders de ciudades válidas para esta empresa
                  if (validCityIds.includes(riderCityId)) {
                    const riderWithCityId = {
                      ...newRider,
                      cityId: riderCityId || messageCityId,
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

            // ✅ ACTUALIZACIÓN AUTOMÁTICA DE RUTA: Si hay un rider seleccionado con ruta activa, actualizar la ruta
            if (selectedRiderForRoute && deliveryMarkers.length > 0) {
              const updatedRider = message.data.locations.find(
                r => r.employeeId === selectedRiderForRoute.employeeId
              );

              if (updatedRider && updatedRider.latitude && updatedRider.longitude) {
                // Recalcular la ruta con la nueva posición del rider
                const newRiderLocation = {
                  latitude: updatedRider.latitude,
                  longitude: updatedRider.longitude,
                };

                // Actualizar la ruta automáticamente sin hacer ruido
                fetchRoute(newRiderLocation, deliveryMarkers).catch(() => {
                  // Error silencioso - no interrumpir la experiencia del usuario
                });
              }
            }
          }
        } catch (error) {
        }
      };

      // ===== EVENTO: CONEXIÓN CERRADA =====
      ws.onclose = () => {
        isConnectingRef.current = false;
        setWsStatus("Desconectado");
        setRiders([]);

        // Reconexión automática después de 3 segundos
        setTimeout(() => {
          connectWebSocket();
        }, 3000);
      };

      // ===== EVENTO: ERROR =====
      ws.onerror = (error) => {
        isConnectingRef.current = false;
        setWsStatus("Error");
      };
    } catch (error) {
      isConnectingRef.current = false;
      setWsStatus("Error");

      // Reintentar conexión después de 3 segundos
      setTimeout(() => {
        connectWebSocket();
      }, 3000);
    }
  };

  // ===== SUSCRIBIRSE A UNA CIUDAD ESPECÍFICA =====
  const subscribeToCity = (cityId) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          action: "subscribe_city",
          cityId: cityId,
        })
      );
    }
  };

  // ===== SUSCRIBIRSE A TODAS LAS CIUDADES =====
  const subscribeToAll = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ action: "subscribe_all" }));
    }
  };

  // ===== LIMPIAR RIDERS =====
  const clearRiders = () => {
    setRiders([]);
  };

  // ===== EFFECT: Conectar cuando las ciudades estén cargadas =====
  useEffect(() => {
    // ✅ MULTI-TENANT: Solo conectar cuando tenantCities esté cargado
    if (tenantCities.length > 0 && !loadingCities) {
      connectWebSocket();
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      isConnectingRef.current = false;
    };
  }, [tenantCities, loadingCities]);

  return {
    // Estados
    riders,
    setRiders,
    wsStatus,
    wsRef,

    // Funciones
    connectWebSocket,
    subscribeToCity,
    subscribeToAll,
    clearRiders,
  };
};
