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
  const alertTimeoutRef = useRef(null);

  /**
   * Carga las ciudades activas del tenant desde el backend
   */
  const loadTenantCities = useCallback(async () => {
    try {
      setLoadingCities(true);

      const activeCityIds = await getActiveCityIds();

      if (!activeCityIds || activeCityIds.length === 0) {
        // Solo mostrar alert en la carga inicial, no en actualizaciones
        // Agregar un delay de 2 segundos para dar tiempo a que carguen las ciudades
        if (isInitialLoadRef.current) {
          // Limpiar timeout anterior si existe
          if (alertTimeoutRef.current) {
            clearTimeout(alertTimeoutRef.current);
          }

          alertTimeoutRef.current = setTimeout(() => {
            // Verificar nuevamente antes de mostrar el alert
            if (tenantCities.length === 0) {
              alert('⚠️ No hay ciudades configuradas para este tenant.\n\nPor favor, completa el proceso de onboarding primero para seleccionar las ciudades que deseas monitorear.');
            }
          }, 2000);
        }

        setTenantCities([]);
        setLoadingCities(false);
        isInitialLoadRef.current = false;
        return;
      }

      const cities = getTenantActiveCities(activeCityIds);

      if (cities.length === 0) {
        // Solo mostrar alert en la carga inicial con delay
        if (isInitialLoadRef.current) {
          // Limpiar timeout anterior si existe
          if (alertTimeoutRef.current) {
            clearTimeout(alertTimeoutRef.current);
          }

          alertTimeoutRef.current = setTimeout(() => {
            // Verificar nuevamente antes de mostrar el alert
            if (tenantCities.length === 0) {
              alert('⚠️ Error: Las ciudades configuradas no son válidas.\n\nPor favor, contacta al administrador.');
            }
          }, 2000);
        }

        setTenantCities([]);
        setLoadingCities(false);
        isInitialLoadRef.current = false;
        return;
      }

      // Limpiar timeout si las ciudades cargan correctamente
      if (alertTimeoutRef.current) {
        clearTimeout(alertTimeoutRef.current);
        alertTimeoutRef.current = null;
      }

      setTenantCities(cities);
      setLoadingCities(false);
      isInitialLoadRef.current = false;

    } catch (error) {
      setLoadingCities(false);
      setTenantCities([]);
      isInitialLoadRef.current = false;
    }
  }, []);

  // Cargar ciudades al montar y cuando se dispare el trigger
  useEffect(() => {
    loadTenantCities();

    // Limpiar timeout al desmontar
    return () => {
      if (alertTimeoutRef.current) {
        clearTimeout(alertTimeoutRef.current);
      }
    };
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
