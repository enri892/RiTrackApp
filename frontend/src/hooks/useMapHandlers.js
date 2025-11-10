import { STATUS_COLORS } from '../utils/constants';
import { riderLocationsApi } from '../services/api';

/**
 * Hook personalizado para manejar eventos y acciones del mapa
 *
 * @param {Object} params - Parámetros del hook
 * @param {Function} params.setSelectedCity - Setter para ciudad seleccionada
 * @param {Function} params.clearRoute - Función para limpiar ruta
 * @param {Function} params.setRiderDetailsCache - Setter para cache de detalles de riders
 * @param {Function} params.setRiders - Setter para riders
 * @param {Object} params.mapRef - Referencia al mapa
 * @param {Object} params.wsRef - Referencia al WebSocket
 * @param {Function} params.loadCityPolygons - Función para cargar polígonos de ciudad
 * @returns {Object} Handlers para eventos del mapa
 */
export const useMapHandlers = ({
  setSelectedCity,
  clearRoute,
  setRiderDetailsCache,
  setRiders,
  mapRef,
  wsRef,
  loadCityPolygons,
}) => {
  /**
   * Maneja el click en un botón de ciudad
   * @param {Object} button - Datos del botón de ciudad clickeado
   */
  const handleCityClick = async (button) => {
    // ⚡ OPTIMIZACIÓN 1: Cambiar ciudad INMEDIATAMENTE
    setSelectedCity(button.id);
    clearRoute();
    setRiderDetailsCache({});

    // ✅ IMPORTANTE: Limpiar riders de otras ciudades
    setRiders([]);

    // ⚡ OPTIMIZACIÓN 2: Cambiar vista del mapa INMEDIATAMENTE (sin esperar)
    if (mapRef.current && button.coords) {
      mapRef.current.setView(button.coords, button.zoom || 12);
    }

    // ⚡ OPTIMIZACIÓN 3: Suscribir a WebSocket INMEDIATAMENTE
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          action: "subscribe_city",
          city_id: button.id,
        })
      );
    }

    // ⚡ OPTIMIZACIÓN 4: Cargar polígonos con caché (sin await - en paralelo)
    loadCityPolygons(button);

    // ⚡ OPTIMIZACIÓN 5: Refresh en background (sin await - no bloquea)
    riderLocationsApi.refresh().catch(() => {
      // Error silencioso - no afecta la UI
    });
  };

  /**
   * Obtiene el color según el estado del rider
   * @param {string} status - Estado del rider
   * @returns {string} Color hexadecimal
   */
  const getStatusColor = (status) =>
    STATUS_COLORS[status] || STATUS_COLORS.default;

  /**
   * Despacha evento personalizado para mostrar detalles del rider
   * @param {string} riderId - ID del rider
   */
  const fetchRiderDetails = async (riderId) => {
    const event = new CustomEvent("riderSelectedFromMap", {
      detail: { riderId: riderId },
    });
    window.dispatchEvent(event);
  };

  /**
   * Maneja el click en "Ver detalles completos" del rider
   * @param {string} riderId - ID del rider
   */
  const handleShowDetails = (riderId) => {
    fetchRiderDetails(riderId);
  };

  /**
   * Abre el modal con los detalles del rider
   * @param {string} riderId - ID del rider
   * @param {Function} setSelectedRiderId - Setter para rider seleccionado
   * @param {Function} setModalOpen - Setter para estado del modal
   */
  const handleOpenModal = (riderId, setSelectedRiderId, setModalOpen) => {
    setSelectedRiderId(riderId);
    setModalOpen(true);
  };

  return {
    handleCityClick,
    getStatusColor,
    fetchRiderDetails,
    handleShowDetails,
    handleOpenModal,
  };
};
