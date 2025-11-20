/**
 * Constantes para el módulo de métricas
 */

// Tipos de métricas
export const METRIC_MODES = {
  DAILY: 'daily',
  WEEKLY: 'weekly'
};

// Tabs disponibles
export const TABS = {
  SPECIFIC: 'specific',
  TOTAL: 'total'
};

// Tamaño de página por defecto
export const PAGE_SIZE = 20;
export const FETCH_PAGE_SIZE = 100;
export const MAX_PAGES = 50;

// Máximo número de ciudades seleccionables
export const MAX_CITIES = 10;

// Columnas para modo diario
export const DAILY_COLUMNS = [
  { key: 'riderId', label: 'ID', sortable: true },
  { key: 'city', label: 'Ciudad', sortable: true },
  { key: 'vehicle', label: 'Vehículo', sortable: true },
  { key: 'phone', label: 'Teléfono', sortable: true },
  { key: 'workedHours', label: 'Horas', sortable: true, format: 'hours' },
  { key: 'totalCompletedDeliveries', label: 'Completadas', sortable: true },
  { key: 'totalAssigned', label: 'Asignadas', sortable: true },
  { key: 'totalReassigned', label: 'Reasignadas', sortable: true },
  { key: 'totalCancelledDeliveries', label: 'Canceladas', sortable: true, className: 'danger' },
  { key: 'totalCancelledNearCustomer', label: 'Canc. Cliente', sortable: true },
  { key: 'utr', label: 'UTR', sortable: true, format: 'decimal' },
  { key: 'efficiency', label: 'Eficiencia', sortable: true, format: 'percentage', className: 'metric-highlight' },
  { key: 'totalStackedDeliveries', label: 'Apiladas', sortable: true },
  { key: 'totalStackedIntravendor', label: 'Intra', sortable: true },
  { key: 'totalStackedIntervendor', label: 'Inter', sortable: true },
  { key: 'drivenDistanceKm', label: 'Dist (km)', sortable: true, format: 'decimal' },
  { key: 'totalWtpMin', label: 'WTP', sortable: true, format: 'decimal' },
  { key: 'totalWtdMin', label: 'WTD', sortable: true, format: 'decimal' },
  { key: 'bookedShifts', label: 'T. Reserv', sortable: true },
  { key: 'unbookedShifts', label: 'T. No Res', sortable: true },
  { key: 'balanceEod', label: 'Balance', sortable: true, format: 'currency', className: 'balance' },
  { key: 'totalCdt', label: 'CDT Total', sortable: true, format: 'decimal' },
  { key: 'avgCdt', label: 'CDT Avg', sortable: true, format: 'decimal' },
  { key: 'pdSpeedKmh', label: 'Vel. (km/h)', sortable: true, format: 'decimal' },
  { key: 'tips', label: 'Propinas', sortable: true, format: 'currency', className: 'success' }
];

// Columnas para modo semanal
export const WEEKLY_COLUMNS = [
  { key: 'riderId', label: 'ID', sortable: true },
  { key: 'week', label: 'Semana', sortable: true },
  { key: 'city', label: 'Ciudad', sortable: true },
  { key: 'vehicle', label: 'Vehículo', sortable: true },
  { key: 'phone', label: 'Teléfono', sortable: true },
  { key: 'workedHours', label: 'Horas', sortable: true, format: 'hours' },
  { key: 'totalCompletedDeliveries', label: 'Completadas', sortable: true },
  { key: 'totalAssigned', label: 'Asignadas', sortable: true },
  { key: 'totalReassigned', label: 'Reasignadas', sortable: true },
  { key: 'totalCancelledDeliveries', label: 'Canceladas', sortable: true, className: 'danger' },
  { key: 'totalCancelledNearCustomer', label: 'Canc. Cliente', sortable: true },
  { key: 'utr', label: 'UTR', sortable: true, format: 'decimal' },
  { key: 'efficiency', label: 'Eficiencia', sortable: true, format: 'percentage', className: 'metric-highlight' },
  { key: 'totalStackedDeliveries', label: 'Apiladas', sortable: true },
  { key: 'totalStackedIntravendor', label: 'Intra', sortable: true },
  { key: 'totalStackedIntervendor', label: 'Inter', sortable: true },
  { key: 'drivenDistanceKm', label: 'Dist (km)', sortable: true, format: 'decimal' },
  { key: 'totalWtpMin', label: 'WTP', sortable: true, format: 'decimal' },
  { key: 'totalWtdMin', label: 'WTD', sortable: true, format: 'decimal' },
  { key: 'bookedShifts', label: 'T. Reserv', sortable: true },
  { key: 'unbookedShifts', label: 'T. No Res', sortable: true },
  { key: 'balanceEod', label: 'Balance', sortable: true, format: 'currency', className: 'balance' },
  { key: 'totalCdt', label: 'CDT Total', sortable: true, format: 'decimal' },
  { key: 'avgCdt', label: 'CDT Avg', sortable: true, format: 'decimal' },
  { key: 'pdSpeedKmh', label: 'Vel. (km/h)', sortable: true, format: 'decimal' },
  { key: 'tips', label: 'Propinas', sortable: true, format: 'currency', className: 'success' }
];

// Columnas para tabla de métricas específicas (rider individual)
export const SPECIFIC_TABLE_COLUMNS = [
  { key: 'day', label: 'Fecha' },
  { key: 'trabajo', label: 'Trabajo' },
  { key: 'entregas', label: 'Entregas' },
  { key: 'rendimiento', label: 'Rendimiento' },
  { key: 'tiempos', label: 'Tiempos' },
  { key: 'financiero', label: 'Financiero' },
  { key: 'info', label: 'Info' }
];

// LocalStorage keys
export const STORAGE_KEYS = {
  FILTERS: 'metrics_filters',
  FAVORITES: 'metrics_favorites',
  PREFERENCES: 'metrics_preferences'
};

// Direcciones de ordenamiento
export const SORT_DIRECTIONS = {
  ASC: 'asc',
  DESC: 'desc',
  NONE: null
};
