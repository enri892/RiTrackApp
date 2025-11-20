/**
 * Exports principales del módulo de métricas
 */

// Componente principal
export { Metrics } from './Metrics/Metrics';
export { default } from './Metrics/Metrics';
// Backup disponible como Metrics.old.jsx

// Hooks
export { useMetricsData } from './hooks/useMetricsData';
export { useMetricsSort } from './hooks/useMetricsSort';
export { useMetricsFilter } from './hooks/useMetricsFilter';
export { useMetricsPagination } from './hooks/useMetricsPagination';
export { useMetricsForms } from './hooks/useMetricsForms';

// Componentes reutilizables
export { MetricsPagination } from './components/shared/MetricsPagination';
export { MetricsLoading, MetricsTableSkeleton } from './components/shared/MetricsLoading';
export { MetricsError } from './components/shared/MetricsError';
export { CityMultiSelect } from './components/shared/CityMultiSelect';

// Utilidades
export * from './utils/metricsConstants';
export * from './utils/metricsFormatters';
export * from './utils/metricsUtils';
