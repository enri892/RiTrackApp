import { useState, useCallback } from 'react';
import { getJWT, getTenantId } from '../../../../utils/auth';
import { handleApiError } from '../../../../utils/errorHandler';
import { FETCH_PAGE_SIZE, MAX_PAGES } from '../utils/metricsConstants';

/**
 * Hook para gestionar la carga de datos de métricas
 * @param {string} apiUrl - URL base de la API
 * @returns {Object} - Estado y funciones para cargar métricas
 */
export const useMetricsData = (apiUrl) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [metricsData, setMetricsData] = useState(null);
  const [summaryData, setSummaryData] = useState(null);
  const [allData, setAllData] = useState(null);
  const [fetchingAll, setFetchingAll] = useState(false);

  /**
   * Obtiene headers de autenticación
   */
  const getAuthHeaders = useCallback(() => {
    const jwt = getJWT();
    const tenantId = getTenantId();
    return {
      'Authorization': `Bearer ${jwt}`,
      'X-Tenant-Id': tenantId?.toString() || '',
    };
  }, []);

  /**
   * Carga todas las páginas de datos de forma recursiva
   */
  const fetchAllPages = useCallback(async (baseUrl, params = {}) => {
    setFetchingAll(true);
    let allData = [];
    let currentPage = 0;
    let hasMore = true;

    try {
      while (hasMore && currentPage < MAX_PAGES) {
        const url = new URL(baseUrl, window.location.origin);
        url.searchParams.append('page', currentPage);
        url.searchParams.append('size', FETCH_PAGE_SIZE);

        Object.keys(params).forEach(key => {
          if (params[key]) {
            url.searchParams.append(key, params[key]);
          }
        });

        const response = await fetch(url.toString(), {
          headers: getAuthHeaders()
        });

        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }

        const data = await response.json();
        allData = [...allData, ...data.content];
        hasMore = !data.last;
        currentPage++;
      }

      setAllData(allData);
      return allData;
    } catch (err) {
      throw err;
    } finally {
      setFetchingAll(false);
    }
  }, [getAuthHeaders]);

  /**
   * Carga métricas diarias por rango de fechas (rider específico)
   */
  const fetchSpecificDailyMetrics = useCallback(async (riderId, startDate, endDate, page = 0) => {
    setLoading(true);
    setError(null);

    try {
      const url = `${apiUrl}/metrics/daily/rider/${riderId}/date-range?startDate=${startDate}&endDate=${endDate}&page=${page}&size=20`;
      const response = await fetch(url, {
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const data = await response.json();
      setMetricsData(data);
      return data;
    } catch (err) {
      const errorMessage = await handleApiError(err);
      setError(errorMessage);
      setMetricsData(null);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiUrl, getAuthHeaders]);

  /**
   * Carga sumatorio de métricas (rider específico)
   */
  const fetchSummary = useCallback(async (riderId, startDate, endDate) => {
    setLoading(true);
    setError(null);

    try {
      const url = `${apiUrl}/metrics/daily/rider/${riderId}/summary?startDate=${startDate}&endDate=${endDate}`;
      const response = await fetch(url, {
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const data = await response.json();
      setSummaryData(data);
      return data;
    } catch (err) {
      const errorMessage = await handleApiError(err);
      setError(errorMessage);
      setSummaryData(null);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiUrl, getAuthHeaders]);

  /**
   * Carga métricas diarias totales por rango de fechas
   */
  const fetchTotalDailyMetrics = useCallback(async (startDate, endDate, page = 0) => {
    setLoading(true);
    setError(null);
    setAllData(null);

    try {
      const url = `${apiUrl}/metrics/daily/date-range?startDate=${startDate}&endDate=${endDate}&page=${page}&size=20`;
      const response = await fetch(url, {
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const data = await response.json();
      setMetricsData(data);

      // Si hay múltiples páginas, cargar todas
      if (data.totalPages > 1) {
        const fullUrl = `${apiUrl}/metrics/daily/date-range`;
        await fetchAllPages(fullUrl, { startDate, endDate });
      }

      return data;
    } catch (err) {
      const errorMessage = await handleApiError(err);
      setError(errorMessage);
      setMetricsData(null);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiUrl, getAuthHeaders, fetchAllPages]);

  /**
   * Carga métricas semanales totales
   */
  const fetchTotalWeeklyMetrics = useCallback(async (week, page = 0) => {
    setLoading(true);
    setError(null);
    setAllData(null);

    try {
      const url = `${apiUrl}/metrics/weekly/week/${week}?page=${page}&size=20`;
      const response = await fetch(url, {
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const data = await response.json();
      setMetricsData(data);

      // Si hay múltiples páginas, cargar todas
      if (data.totalPages > 1) {
        const fullUrl = `${apiUrl}/metrics/weekly/week/${week}`;
        await fetchAllPages(fullUrl, {});
      }

      return data;
    } catch (err) {
      const errorMessage = await handleApiError(err);
      setError(errorMessage);
      setMetricsData(null);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiUrl, getAuthHeaders, fetchAllPages]);

  /**
   * Limpia todos los datos
   */
  const clearData = useCallback(() => {
    setMetricsData(null);
    setSummaryData(null);
    setAllData(null);
    setError(null);
  }, []);

  /**
   * Limpia solo el error
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    loading,
    error,
    metricsData,
    summaryData,
    allData,
    fetchingAll,
    fetchSpecificDailyMetrics,
    fetchSummary,
    fetchTotalDailyMetrics,
    fetchTotalWeeklyMetrics,
    clearData,
    clearError,
    setMetricsData
  };
};
