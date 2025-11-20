/**
 * Utilidades varias para métricas
 */

import { STORAGE_KEYS } from './metricsConstants';

/**
 * Guarda filtros en localStorage
 * @param {Object} filters - Filtros a guardar
 */
export const saveFiltersToStorage = (filters) => {
  try {
    localStorage.setItem(STORAGE_KEYS.FILTERS, JSON.stringify(filters));
  } catch (error) {
  }
};

/**
 * Carga filtros desde localStorage
 * @returns {Object|null} - Filtros guardados o null
 */
export const loadFiltersFromStorage = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.FILTERS);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    return null;
  }
};

/**
 * Guarda favoritos en localStorage
 * @param {Array<number>} favorites - IDs de riders favoritos
 */
export const saveFavoritesToStorage = (favorites) => {
  try {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  } catch (error) {
  }
};

/**
 * Carga favoritos desde localStorage
 * @returns {Array<number>} - IDs de riders favoritos
 */
export const loadFavoritesFromStorage = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    return [];
  }
};

/**
 * Toggle favorito de un rider
 * @param {number} riderId - ID del rider
 * @returns {Array<number>} - Nueva lista de favoritos
 */
export const toggleFavorite = (riderId) => {
  const favorites = loadFavoritesFromStorage();
  const index = favorites.indexOf(riderId);

  let newFavorites;
  if (index > -1) {
    newFavorites = favorites.filter(id => id !== riderId);
  } else {
    newFavorites = [...favorites, riderId];
  }

  saveFavoritesToStorage(newFavorites);
  return newFavorites;
};

/**
 * Verifica si un rider es favorito
 * @param {number} riderId - ID del rider
 * @returns {boolean} - True si es favorito
 */
export const isFavorite = (riderId) => {
  const favorites = loadFavoritesFromStorage();
  return favorites.includes(riderId);
};

/**
 * Genera un nombre de archivo para exportación
 * @param {string} prefix - Prefijo del archivo
 * @param {string} mode - Modo (daily/weekly)
 * @param {Object} dates - Objeto con fechas {startDate, endDate, week}
 * @returns {string} - Nombre del archivo
 */
export const generateExportFilename = (prefix, mode, dates) => {
  const timestamp = new Date().toISOString().split('T')[0];

  if (mode === 'weekly' && dates.week) {
    return `${prefix}_semanal_${dates.week}_${timestamp}`;
  }

  if (mode === 'daily' && dates.startDate && dates.endDate) {
    return `${prefix}_diario_${dates.startDate}_${dates.endDate}_${timestamp}`;
  }

  return `${prefix}_${timestamp}`;
};

/**
 * Valida un formulario de métricas
 * @param {Object} formData - Datos del formulario
 * @param {string} mode - Modo (specific, daily, weekly)
 * @returns {Object} - {isValid: boolean, errors: Array<string>}
 */
export const validateMetricsForm = (formData, mode) => {
  const errors = [];

  if (mode === 'specific') {
    if (!formData.riderId) {
      errors.push('El ID del rider es obligatorio');
    }
    if (!formData.startDate) {
      errors.push('La fecha de inicio es obligatoria');
    }
    if (!formData.endDate) {
      errors.push('La fecha de fin es obligatoria');
    }
  } else if (mode === 'daily') {
    if (!formData.startDate) {
      errors.push('La fecha de inicio es obligatoria');
    }
    if (!formData.endDate) {
      errors.push('La fecha de fin es obligatoria');
    }
  } else if (mode === 'weekly') {
    if (!formData.week) {
      errors.push('Debes seleccionar una semana');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Calcula estadísticas agregadas de un conjunto de métricas
 * @param {Array} metrics - Array de métricas
 * @returns {Object} - Estadísticas agregadas
 */
export const calculateAggregateStats = (metrics) => {
  if (!metrics || metrics.length === 0) {
    return null;
  }

  const sum = (key) => metrics.reduce((acc, m) => acc + (Number(m[key]) || 0), 0);
  const avg = (key) => sum(key) / metrics.length;

  return {
    totalRiders: metrics.length,
    totalHours: sum('workedHours'),
    totalDeliveries: sum('totalCompletedDeliveries'),
    avgEfficiency: avg('efficiency'),
    totalTips: sum('tips'),
    avgUTR: avg('utr')
  };
};

/**
 * Debounce function
 * @param {Function} func - Función a ejecutar
 * @param {number} wait - Tiempo de espera en ms
 * @returns {Function} - Función debounced
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Compara dos valores para ordenamiento
 * @param {*} a - Primer valor
 * @param {*} b - Segundo valor
 * @param {string} key - Key a comparar
 * @returns {number} - Resultado de comparación (-1, 0, 1)
 */
export const compareValues = (a, b, key) => {
  const aValue = a[key];
  const bValue = b[key];

  if (aValue === null || aValue === undefined) return 1;
  if (bValue === null || bValue === undefined) return -1;

  // Para balanceEod, convertir a número si es string
  if (key === 'balanceEod') {
    const aNum = parseFloat(aValue) || 0;
    const bNum = parseFloat(bValue) || 0;
    return aNum - bNum;
  }

  if (typeof aValue === 'number') {
    return aValue - bValue;
  }

  return aValue.toString().localeCompare(bValue.toString());
};
