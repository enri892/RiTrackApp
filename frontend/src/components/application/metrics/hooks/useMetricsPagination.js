import { useState, useCallback, useMemo } from 'react';
import { PAGE_SIZE } from '../utils/metricsConstants';

/**
 * Hook para gestionar la paginación de métricas
 * @param {number} pageSize - Tamaño de página (por defecto PAGE_SIZE)
 * @returns {Object} - Estado y funciones de paginación
 */
export const useMetricsPagination = (pageSize = PAGE_SIZE) => {
  const [currentPage, setCurrentPage] = useState(0);

  /**
   * Calcula la información de paginación para un array de datos
   */
  const getPaginationInfo = useCallback((data) => {
    if (!data || data.length === 0) {
      return {
        totalPages: 0,
        totalElements: 0,
        currentPageData: [],
        hasNext: false,
        hasPrevious: false
      };
    }

    const totalPages = Math.ceil(data.length / pageSize);
    const start = currentPage * pageSize;
    const end = start + pageSize;
    const currentPageData = data.slice(start, end);

    return {
      totalPages,
      totalElements: data.length,
      currentPageData,
      hasNext: currentPage < totalPages - 1,
      hasPrevious: currentPage > 0
    };
  }, [currentPage, pageSize]);

  /**
   * Pagina un array de datos
   */
  const paginateData = useCallback((data) => {
    if (!data) return [];

    const start = currentPage * pageSize;
    const end = start + pageSize;
    return data.slice(start, end);
  }, [currentPage, pageSize]);

  /**
   * Va a la página siguiente
   */
  const nextPage = useCallback(() => {
    setCurrentPage((prev) => prev + 1);
  }, []);

  /**
   * Va a la página anterior
   */
  const previousPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(0, prev - 1));
  }, []);

  /**
   * Va a una página específica
   */
  const goToPage = useCallback((page) => {
    setCurrentPage(page);
  }, []);

  /**
   * Resetea a la primera página
   */
  const resetPage = useCallback(() => {
    setCurrentPage(0);
  }, []);

  return {
    currentPage,
    setCurrentPage,
    getPaginationInfo,
    paginateData,
    nextPage,
    previousPage,
    goToPage,
    resetPage
  };
};
