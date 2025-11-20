import { useState, useCallback } from 'react';
import { SORT_DIRECTIONS } from '../utils/metricsConstants';
import { compareValues } from '../utils/metricsUtils';

/**
 * Hook para gestionar el ordenamiento de métricas
 * @returns {Object} - Estado y funciones de ordenamiento
 */
export const useMetricsSort = () => {
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: SORT_DIRECTIONS.NONE
  });

  /**
   * Maneja el cambio de ordenamiento en una columna
   */
  const handleSort = useCallback((key) => {
    setSortConfig((prev) => {
      let direction = SORT_DIRECTIONS.ASC;

      if (prev.key === key) {
        if (prev.direction === SORT_DIRECTIONS.ASC) {
          direction = SORT_DIRECTIONS.DESC;
        } else if (prev.direction === SORT_DIRECTIONS.DESC) {
          direction = SORT_DIRECTIONS.NONE;
        }
      }

      return { key, direction };
    });
  }, []);

  /**
   * Ordena un array de datos según la configuración actual
   */
  const sortData = useCallback((data) => {
    if (!sortConfig.direction || !sortConfig.key || !data) {
      return data;
    }

    const sorted = [...data].sort((a, b) => {
      const comparison = compareValues(a, b, sortConfig.key);
      return sortConfig.direction === SORT_DIRECTIONS.ASC ? comparison : -comparison;
    });

    return sorted;
  }, [sortConfig]);

  /**
   * Resetea el ordenamiento
   */
  const resetSort = useCallback(() => {
    setSortConfig({
      key: null,
      direction: SORT_DIRECTIONS.NONE
    });
  }, []);

  return {
    sortConfig,
    handleSort,
    sortData,
    resetSort
  };
};
