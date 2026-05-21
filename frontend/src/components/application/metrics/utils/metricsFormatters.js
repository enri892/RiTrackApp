/**
 * Funciones de formateo para métricas
 */

/**
 * Formatea un valor según el tipo especificado
 * @param {*} value - Valor a formatear
 * @param {string} type - Tipo de formato (number, decimal, percentage, currency, hours)
 * @returns {string} - Valor formateado
 */
export const formatValue = (value, type = 'number') => {
  if (value === null || value === undefined) return 'N/A';

  switch (type) {
    case 'decimal':
      return Number(value).toFixed(2);

    case 'percentage':
      const percentage = Number(value) * 100;
      return `${percentage.toFixed(2)}%`;

    case 'currency':
      return `€${Number(value).toFixed(2)}`;

    case 'hours':
      const totalHours = Number(value);
      const hours = Math.floor(totalHours);
      const minutes = Math.round((totalHours - hours) * 60);
      return `${hours}h ${minutes}min`;

    default:
      return value;
  }
};

/**
 * Formatea una fecha a string legible
 * @param {string} dateString - Fecha en formato string
 * @returns {string} - Fecha formateada
 */
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';

  const date = new Date(dateString + 'T12:00:00');
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
};

/**
 * Formatea el día de la semana
 * @param {string} dateString - Fecha en formato string
 * @returns {string} - Día de la semana abreviado
 */
export const formatWeekday = (dateString) => {
  if (!dateString) return '';

  const date = new Date(dateString + 'T12:00:00');
  return date.toLocaleDateString('es-ES', { weekday: 'short' }).toUpperCase();
};

/**
 * Formatea un número de teléfono
 * @param {string} phone - Número de teléfono
 * @returns {string} - Teléfono formateado
 */
export const formatPhone = (phone) => {
  if (!phone) return '-';
  return phone;
};

/**
 * Obtiene el valor de una celda con múltiples keys posibles (para compatibilidad)
 * @param {Object} row - Fila de datos
 * @param {string} key - Key principal
 * @param {Array<string>} fallbackKeys - Keys alternativas
 * @returns {*} - Valor encontrado
 */
export const getCellValue = (row, key, fallbackKeys = []) => {
  if (row[key] !== undefined && row[key] !== null) {
    return row[key];
  }

  for (const fallbackKey of fallbackKeys) {
    if (row[fallbackKey] !== undefined && row[fallbackKey] !== null) {
      return row[fallbackKey];
    }
  }

  return null;
};

/**
 * Mapeo de keys con fallbacks para compatibilidad entre backend responses
 */
export const KEY_MAPPINGS = {
  totalCancelledDeliveries: ['totalCancelledDeliveries', 'totalCancelledDeliveriesNearCustomer'],
  totalCancelledNearCustomer: ['totalCancelledNearCustomer', 'totalCancelledDeliveriesNearCustomer'],
  totalStackedDeliveries: ['totalStackedDeliveries', 'totalStackedDeliveriesIntravendor'],
  totalStackedIntravendor: ['totalStackedIntravendor', 'totalStackedDeliveriesIntravendor'],
  totalStackedIntervendor: ['totalStackedIntervendor', 'totalStackedDeliveriesIntervendor'],
  drivenDistanceKm: ['drivenDistanceKm', 'drivenDistanceGoogle'],
  totalWtpMin: ['totalWtpMin', 'totalWTP'],
  totalWtdMin: ['totalWtdMin', 'totalWTD'],
  totalCdt: ['totalCdt', 'totalCDT'],
  avgCdt: ['avgCdt', 'avgCDT'],
  pdSpeedKmh: ['pdSpeedKmh', 'pdSpeed']
};

/**
 * Obtiene el valor formateado de una celda de tabla
 * @param {Object} row - Fila de datos
 * @param {Object} column - Configuración de columna
 * @returns {string} - Valor formateado
 */
export const getFormattedCellValue = (row, column) => {
  const fallbackKeys = KEY_MAPPINGS[column.key] || [];
  const value = getCellValue(row, column.key, fallbackKeys);

  if (column.format) {
    return formatValue(value, column.format);
  }

  return value !== null ? value : '-';
};
