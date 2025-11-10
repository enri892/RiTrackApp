import { useState } from 'react';
import L from 'leaflet';
import { MAPBOX_TOKEN } from '../utils/constants';
import { ridersApi } from '../services/api';

/**
 * Hook personalizado para calcular rutas y geocodificar direcciones
 *
 * @param {Object} mapRef - Referencia al mapa de Leaflet
 * @param {Object} riderDetailsCache - Cache de detalles de riders
 * @param {Function} setRiderDetailsCache - Setter para actualizar cache
 * @returns {Object} Estados y funciones para manejar rutas
 */
export const useRouteCalculation = (mapRef, riderDetailsCache, setRiderDetailsCache) => {
  // ===== ESTADOS =====
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [selectedRiderForRoute, setSelectedRiderForRoute] = useState(null);
  const [deliveryMarkers, setDeliveryMarkers] = useState([]);

  // ===== GEOCODIFICACIÓN =====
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
      console.error('Error geocodificando dirección:', error);
      return null;
    }
  };

  // ===== CALCULAR RUTA =====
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
      console.error('Error calculando ruta:', error);
    } finally {
      setLoadingRoute(false);
    }
  };

  // ===== PROCESAR RUTA DE RIDER =====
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

  // ===== OBTENER DETALLES Y RUTA DE RIDER =====
  const fetchRiderDetailsAndRoute = async (riderId) => {
    setLoadingRoute(true);

    try {
      if (riderDetailsCache[riderId]) {
        await processRiderRoute(riderDetailsCache[riderId]);
        return;
      }

      // ✅ MIGRADO A MULTI-TENANT: Usar ridersApi con autenticación automática
      const riderDetails = await ridersApi.getDetails(riderId);
      setRiderDetailsCache((prev) => ({
        ...prev,
        [riderId]: riderDetails,
      }));

      await processRiderRoute(riderDetails);
    } catch (error) {
      console.error('Error obteniendo detalles del rider:', error);
      setLoadingRoute(false);
    }
  };

  // ===== MANEJAR CLICK EN RIDER =====
  const handleRiderClick = async (rider) => {
    setSelectedRiderForRoute(rider);
    await fetchRiderDetailsAndRoute(rider.employeeId);
  };

  // ===== LIMPIAR RUTA =====
  const clearRoute = () => {
    setRouteCoordinates([]);
    setRouteInfo(null);
    setSelectedRiderForRoute(null);
    setDeliveryMarkers([]);
  };

  return {
    // Estados
    routeCoordinates,
    routeInfo,
    loadingRoute,
    selectedRiderForRoute,
    setSelectedRiderForRoute,
    deliveryMarkers,

    // Funciones
    geocodeAddress,
    fetchRoute,
    fetchRiderDetailsAndRoute,
    handleRiderClick,
    clearRoute,
  };
};
