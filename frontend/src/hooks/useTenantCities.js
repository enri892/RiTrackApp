import { useState, useEffect, useCallback, useRef } from 'react';
import { getActiveCityIds, clearActiveCitiesCache } from '../services/tenantService';
import { getTenantActiveCities } from '../utils/glovoCities';

/**
 * Hook personalizado para gestionar las ciudades activas del tenant
 *
 * @returns {Object} Estado y funciones para gestionar ciudades del tenant
 */
export const useTenantCities = () => {
  const [tenantCities, setTenantCities] = useState([]);
  const [loadingCities, setLoadingCities] = useState(true);
  const [refreshCitiesTrigger, setRefreshCitiesTrigger] = useState(0);
  const isInitialLoadRef = useRef(true);

  /**
   * Carga las ciudades activas del tenant desde el backend
   */
  const loadTenantCities = useCallback(async () => {
    try {
      setLoadingCities(true);

      const activeCityIds = await getActiveCityIds();

      if (!activeCityIds || activeCityIds.length === 0) {
        // Solo mostrar alert en la carga inicial, no en actualizaciones
        if (isInitialLoadRef.current) {
          alert('⚠️ No hay ciudades configuradas para este tenant.\n\nPor favor, completa el proceso de onboarding primero para seleccionar las ciudades que deseas monitorear.');
        }

        setTenantCities([]);
        setLoadingCities(false);
        isInitialLoadRef.current = false;
        return;
      }

      const cities = getTenantActiveCities(activeCityIds);

      if (cities.length === 0) {
        // Solo mostrar alert en la carga inicial
        if (isInitialLoadRef.current) {
          alert('⚠️ Error: Las ciudades configuradas no son válidas.\n\nPor favor, contacta al administrador.');
        }

        setTenantCities([]);
        setLoadingCities(false);
        isInitialLoadRef.current = false;
        return;
      }

      setTenantCities(cities);
      setLoadingCities(false);
      isInitialLoadRef.current = false;

    } catch (error) {
      console.error('Error cargando ciudades:', error);
      setLoadingCities(false);
      setTenantCities([]);
      isInitialLoadRef.current = false;
    }
  }, []);

  // Cargar ciudades al montar y cuando se dispare el trigger
  useEffect(() => {
    loadTenantCities();
  }, [refreshCitiesTrigger, loadTenantCities]);

  // Escuchar evento de actualización de ciudades
  useEffect(() => {
    const handleCitiesUpdated = async (event) => {
      const newCityIds = event.detail?.cityIds;

      if (newCityIds && Array.isArray(newCityIds)) {
        // ⚡ OPTIMIZACIÓN: Actualizar ciudades directamente desde el evento
        const cities = getTenantActiveCities(newCityIds);
        setTenantCities(cities);

        // ✅ NUEVO: Cambiar automáticamente a modo "TODAS" cuando se actualizan las ciudades
        window.dispatchEvent(new CustomEvent('switchToAllCities'));
      } else {
        // Fallback: Forzar recarga completa
        setRefreshCitiesTrigger((prev) => prev + 1);
      }
    };

    window.addEventListener('tenantCitiesUpdated', handleCitiesUpdated);

    return () => {
      window.removeEventListener('tenantCitiesUpdated', handleCitiesUpdated);
    };
  }, []);

  /**
   * Fuerza una recarga de las ciudades del tenant
   */
  const refreshCities = useCallback(() => {
    setRefreshCitiesTrigger((prev) => prev + 1);
  }, []);

  return {
    tenantCities,
    setTenantCities,
    loadingCities,
    setLoadingCities,
    loadTenantCities,
    refreshCities,
  };
};
