import React, { useMemo, useEffect } from 'react';
import { TotalRidersForm } from '../forms/TotalRidersForm';
import { TotalMetricsTable } from '../tables/TotalMetricsTable';
import { MetricsLoading } from '../shared/MetricsLoading';
import { MetricsError } from '../shared/MetricsError';
import { MetricsPagination } from '../shared/MetricsPagination';
import { useMetricsData } from '../../hooks/useMetricsData';
import { useMetricsForms } from '../../hooks/useMetricsForms';
import { useMetricsSort } from '../../hooks/useMetricsSort';
import { useMetricsFilter } from '../../hooks/useMetricsFilter';
import { useMetricsPagination } from '../../hooks/useMetricsPagination';
import { useMetricsDownload } from '../../../hooks/useMetricsDownload';
import { useTenantCities } from '../../../../../hooks/useTenantCities';
import { DownloadIndicator } from '../../Download';
import { METRIC_MODES } from '../../utils/metricsConstants';

/**
 * Tab para métricas de todos los riders
 */
export const TotalRidersTab = ({ apiUrl }) => {
  // Hooks de datos
  const { tenantCities } = useTenantCities();
  const {
    loading,
    error,
    metricsData,
    allData,
    fetchingAll,
    fetchTotalDailyMetrics,
    fetchTotalWeeklyMetrics,
    clearData,
    clearError
  } = useMetricsData(apiUrl);

  // Hooks de formulario
  const {
    totalFormData,
    mode,
    handleTotalInputChange,
    resetTotalForm,
    changeMode,
    validateTotalForm
  } = useMetricsForms(METRIC_MODES.DAILY);

  // Hooks de ordenamiento y filtrado
  const { sortConfig, handleSort, sortData, resetSort } = useMetricsSort();
  const {
    selectedCities,
    toggleCity,
    toggleAllCities,
    filterByCities,
    resetCityFilters,
    isDropdownOpen,
    toggleDropdown,
    closeDropdown
  } = useMetricsFilter(tenantCities);

  // Hook de paginación
  const { currentPage, resetPage, goToPage, getPaginationInfo } = useMetricsPagination(20);

  // Hook de descarga
  const {
    downloadDailyMetrics,
    downloadWeeklyMetrics,
    isDownloading,
    downloadProgress
  } = useMetricsDownload(apiUrl);

  // Procesar datos: filtrar, ordenar y paginar
  const processedData = useMemo(() => {
    const dataSource = allData || metricsData?.content || [];
    const filtered = filterByCities(dataSource);
    const sorted = sortData(filtered);
    return sorted;
  }, [allData, metricsData, filterByCities, sortData]);

  // Información de paginación
  const paginationInfo = useMemo(() => {
    return getPaginationInfo(processedData);
  }, [processedData, getPaginationInfo]);

  // Reset de página cuando cambian los datos
  useEffect(() => {
    resetPage();
  }, [metricsData, selectedCities, resetPage]);

  // Handlers
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validation = validateTotalForm();
    if (!validation.isValid) {
      return;
    }

    resetSort();
    resetPage();

    try {
      if (mode === METRIC_MODES.DAILY) {
        await fetchTotalDailyMetrics(
          totalFormData.startDate,
          totalFormData.endDate,
          0
        );
      } else {
        await fetchTotalWeeklyMetrics(totalFormData.week, 0);
      }
    } catch (err) {
      // Error manejado por el hook
    }
  };

  const handleReset = () => {
    resetTotalForm();
    clearData();
    resetCityFilters();
    resetSort();
    resetPage();
  };

  const handleModeChange = (newMode) => {
    changeMode(newMode);
    clearData();
    resetSort();
    resetPage();
    handleReset();
  };

  const handleDownloadCSV = () => {
    if (mode === METRIC_MODES.WEEKLY) {
      if (!totalFormData.week) {
        return;
      }
      downloadWeeklyMetrics(totalFormData.week, selectedCities);
    } else {
      if (!totalFormData.startDate || !totalFormData.endDate) {
        return;
      }
      downloadDailyMetrics(
        totalFormData.startDate,
        totalFormData.endDate,
        selectedCities
      );
    }
  };

  return (
    <>
      {/* Selector de modo */}
      <div className="mode-selector">
        <button
          className={mode === METRIC_MODES.DAILY ? 'active' : ''}
          onClick={() => handleModeChange(METRIC_MODES.DAILY)}
        >
          Diario
        </button>
        <button
          className={mode === METRIC_MODES.WEEKLY ? 'active' : ''}
          onClick={() => handleModeChange(METRIC_MODES.WEEKLY)}
        >
          Semanal
        </button>
      </div>

      {/* Formulario */}
      <TotalRidersForm
        mode={mode}
        formData={totalFormData}
        onInputChange={handleTotalInputChange}
        onSubmit={handleSubmit}
        onReset={handleReset}
        loading={loading}
        cities={tenantCities}
        selectedCities={selectedCities}
        onToggleCity={toggleCity}
        onToggleAllCities={toggleAllCities}
        isCityDropdownOpen={isDropdownOpen}
        onToggleCityDropdown={toggleDropdown}
        onCloseCityDropdown={closeDropdown}
      />

      {/* Error */}
      <MetricsError error={error} onDismiss={clearError} />

      {/* Loading */}
      {loading && <MetricsLoading />}

      {/* Resultados */}
      {!loading && metricsData && metricsData.content && (
        <div className="metrics-results">
          <h3>
            Métricas {mode === METRIC_MODES.DAILY ? 'Diarias' : 'Semanales'} - Todos los Riders
            <span className="results-count">
              ({paginationInfo.totalElements} riders)
            </span>
          </h3>

          {/* Botón de descarga */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              marginBottom: '15px',
            }}
          >
            <button
              onClick={handleDownloadCSV}
              disabled={isDownloading}
              style={{
                padding: '10px 20px',
                backgroundColor: isDownloading ? '#6c757d' : '#22c55e',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: isDownloading ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                transition: 'all 0.2s',
              }}
            >
              {isDownloading ? 'Descargando...' : 'Descargar CSV'}
            </button>
          </div>

          {/* Tabla */}
          <TotalMetricsTable
            data={paginationInfo.currentPageData}
            mode={mode}
            sortConfig={sortConfig}
            onSort={handleSort}
          />

          {/* Paginación */}
          <MetricsPagination
            currentPage={currentPage}
            totalPages={paginationInfo.totalPages}
            onPrevious={() => goToPage(currentPage - 1)}
            onNext={() => goToPage(currentPage + 1)}
            disabled={loading}
          />
        </div>
      )}

      {/* Download Indicator */}
      <DownloadIndicator
        isDownloading={isDownloading}
        progress={downloadProgress}
      />
    </>
  );
};
