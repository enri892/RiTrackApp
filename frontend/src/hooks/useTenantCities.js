import { useState, useEffect, useCallback, useRef } from 'react';
import { getActiveCityIds, clearActiveCitiesCache } from '../services/tenantService';
import { getMyCities } from '../services/userCityService';
import { getTenantActiveCities } from '../utils/glovoCities';

/**
 * Hook personalizado para gestionar las ciudades activas del tenant
 * Aplica filtro de ciudades asignadas al usuario (granular access control)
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
   * Aplica filtro de ciudades asignadas al usuario actual
   */
  const loadTenantCities = useCallback(async () => {
    try {
      setLoadingCities(true);

      // 1. Obtener ciudades activas del tenant
      const activeCityIds = await getActiveCityIds();

      if (!activeCityIds || activeCityIds.length === 0) {
        // Solo mostrar alert en la carga inicial, no en actualizaciones
        if (isInitialLoadRef.current) {
          if (alertTimeoutRef.current) {
            clearTimeout(alertTimeoutRef.current);
          }

          alertTimeoutRef.current = setTimeout(() => {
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

      // 2. Obtener ciudades asignadas al usuario
      let userCityIds = [];
      try {
        const userCities = await getMyCities();
        if (userCities && userCities.assignedCityIds) {
          userCityIds = userCities.assignedCityIds;
        }
      } catch (error) {
        console.warn('⚠️ Error obteniendo ciudades del usuario, mostrando todas:', error);
        // Si hay error, no aplicar filtro (mostrar todas)
        userCityIds = [];
      }

      // 3. Filtrar ciudades según asignaciones del usuario
      let filteredCityIds;
      if (userCityIds.length > 0) {
        // Usuario tiene restricciones → mostrar solo sus ciudades asignadas
        filteredCityIds = activeCityIds.filter((cityId) => userCityIds.includes(cityId));
      } else {
        // Usuario sin restricciones → mostrar todas las ciudades del tenant
        filteredCityIds = activeCityIds;
      }

      // 4. Convertir IDs a objetos de ciudad
      const cities = getTenantActiveCities(filteredCityIds);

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
              if (userCityIds.length > 0) {
                alert('⚠️ No tienes ciudades asignadas válidas.\n\nContacta con tu administrador para que te asigne ciudades.');
              } else {
                alert('⚠️ Error: Las ciudades configuradas no son válidas.\n\nPor favor, contacta al administrador.');
              }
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
