import React, { useState } from 'react';
import { SpecificRiderForm } from '../forms/SpecificRiderForm';
import { SpecificMetricsTable } from '../tables/SpecificMetricsTable';
import { SummaryCards } from '../cards/SummaryCards';
import { MetricsLoading } from '../shared/MetricsLoading';
import { MetricsError } from '../shared/MetricsError';
import { MetricsPagination } from '../shared/MetricsPagination';
import { useMetricsData } from '../../hooks/useMetricsData';
import { useMetricsForms } from '../../hooks/useMetricsForms';

/**
 * Tab para métricas de rider específico
 */
export const SpecificRiderTab = ({ apiUrl }) => {
  const [showSummary, setShowSummary] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);

  // Hooks
  const {
    loading,
    error,
    metricsData,
    summaryData,
    fetchSpecificDailyMetrics,
    fetchSummary,
    clearData,
    clearError
  } = useMetricsData(apiUrl);

  const {
    specificFormData,
    handleSpecificInputChange,
    resetSpecificForm,
    validateSpecificForm
  } = useMetricsForms();

  // Handlers
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validation = validateSpecificForm();
    if (!validation.isValid) {
      return;
    }

    setShowSummary(false);
    try {
      await fetchSpecificDailyMetrics(
        specificFormData.riderId,
        specificFormData.startDate,
        specificFormData.endDate,
        0
      );
      setCurrentPage(0);
    } catch (err) {
      // Error manejado por el hook
    }
  };

  const handleReset = () => {
    resetSpecificForm();
    clearData();
    setShowSummary(false);
    setCurrentPage(0);
  };

  const handleFetchSummary = async () => {
    try {
      await fetchSummary(
        specificFormData.riderId,
        specificFormData.startDate,
        specificFormData.endDate
      );
      setShowSummary(true);
    } catch (err) {
      // Error manejado por el hook
    }
  };

  const handlePageChange = async (page) => {
    try {
      await fetchSpecificDailyMetrics(
        specificFormData.riderId,
        specificFormData.startDate,
        specificFormData.endDate,
        page
      );
      setCurrentPage(page);
    } catch (err) {
      // Error manejado por el hook
    }
  };

  return (
    <>
      {/* Formulario */}
      <SpecificRiderForm
        formData={specificFormData}
        onInputChange={handleSpecificInputChange}
        onSubmit={handleSubmit}
        onReset={handleReset}
        loading={loading}
      />

      {/* Error */}
      <MetricsError
        error={error}
        onDismiss={clearError}
      />

      {/* Loading */}
      {loading && <MetricsLoading />}

      {/* Resultados - Sumatorio */}
      {!loading && showSummary && summaryData && (
        <div className="metrics-summary">
          <div className="summary-header">
            <h3>Sumatorio Total del Período</h3>
            <button
              onClick={() => setShowSummary(false)}
              className="btn-toggle"
            >
              Ver Desglose Diario
            </button>
          </div>
          <SummaryCards summaryData={summaryData} />
        </div>
      )}

      {/* Resultados - Lista */}
      {!loading && !showSummary && metricsData && metricsData.content && (
        <div className="metrics-results">
          <div className="results-header">
            <h3>Métricas Diarias</h3>
            <button onClick={handleFetchSummary} className="btn-toggle">
              Ver Sumatorio
            </button>
          </div>

          <SpecificMetricsTable data={metricsData.content} />

          {/* Paginación */}
          <MetricsPagination
            currentPage={currentPage}
            totalPages={metricsData.totalPages}
            onPrevious={() => handlePageChange(currentPage - 1)}
            onNext={() => handlePageChange(currentPage + 1)}
            disabled={loading}
          />
        </div>
      )}
    </>
  );
};
