import { useState, useCallback, useMemo } from 'react';

/**
 * Hook para gestionar el filtrado de métricas por ciudades
 * @returns {Object} - Estado y funciones de filtrado
 */
export const useMetricsFilter = (tenantCities = []) => {
  const [selectedCities, setSelectedCities] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  /**
   * Toggle selección de una ciudad individual
   */
  const toggleCity = useCallback((cityCode) => {
    setSelectedCities((prev) => {
      if (prev.includes(cityCode)) {
        return prev.filter((c) => c !== cityCode);
      } else {
        return [...prev, cityCode];
      }
    });
  }, []);

  /**
   * Toggle seleccionar/deseleccionar todas las ciudades
   */
  const toggleAllCities = useCallback(() => {
    setSelectedCities((prev) => {
      if (prev.length === tenantCities.length) {
        return [];
      } else {
        return tenantCities.map((c) => c.code);
      }
    });
  }, [tenantCities]);

  /**
   * Filtra datos por las ciudades seleccionadas
   */
  const filterByCities = useCallback((data) => {
    if (!data) return [];
    if (selectedCities.length === 0) return data;

    return data.filter((item) => {
      const itemCity = item.city;
      if (!itemCity) return false;
      return selectedCities.includes(itemCity);
    });
  }, [selectedCities]);

  /**
   * Resetea los filtros de ciudad
   */
  const resetCityFilters = useCallback(() => {
    setSelectedCities([]);
  }, []);

  /**
   * Cierra el dropdown
   */
  const closeDropdown = useCallback(() => {
    setIsDropdownOpen(false);
  }, []);

  /**
   * Abre el dropdown
   */
  const openDropdown = useCallback(() => {
    setIsDropdownOpen(true);
  }, []);

  /**
   * Toggle el dropdown
   */
  const toggleDropdown = useCallback(() => {
    setIsDropdownOpen((prev) => !prev);
  }, []);

  /**
   * Verifica si todas las ciudades están seleccionadas
   */
  const allCitiesSelected = useMemo(() => {
    return selectedCities.length === tenantCities.length && tenantCities.length > 0;
  }, [selectedCities, tenantCities]);

  return {
    selectedCities,
    setSelectedCities,
    toggleCity,
    toggleAllCities,
    filterByCities,
    resetCityFilters,
    isDropdownOpen,
    closeDropdown,
    openDropdown,
    toggleDropdown,
    allCitiesSelected
  };
};
