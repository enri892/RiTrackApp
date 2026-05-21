import { useState, useCallback } from 'react';
import { METRIC_MODES } from '../utils/metricsConstants';

/**
 * Hook para gestionar los formularios de métricas
 * @param {string} initialMode - Modo inicial (daily o weekly)
 * @returns {Object} - Estado y funciones de formularios
 */
export const useMetricsForms = (initialMode = METRIC_MODES.DAILY) => {
  // Formulario de rider específico
  const [specificFormData, setSpecificFormData] = useState({
    riderId: '',
    startDate: '',
    endDate: ''
  });

  // Formulario de totales
  const [totalFormData, setTotalFormData] = useState({
    startDate: '',
    endDate: '',
    week: ''
  });

  // Modo actual (daily/weekly)
  const [mode, setMode] = useState(initialMode);

  /**
   * Actualiza el formulario de rider específico
   */
  const updateSpecificForm = useCallback((field, value) => {
    setSpecificFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  }, []);

  /**
   * Actualiza el formulario de totales
   */
  const updateTotalForm = useCallback((field, value) => {
    setTotalFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  }, []);

  /**
   * Maneja cambios en inputs del formulario específico
   */
  const handleSpecificInputChange = useCallback((e) => {
    const { name, value } = e.target;
    updateSpecificForm(name, value);
  }, [updateSpecificForm]);

  /**
   * Maneja cambios en inputs del formulario total
   */
  const handleTotalInputChange = useCallback((e) => {
    const { name, value } = e.target;
    updateTotalForm(name, value);
  }, [updateTotalForm]);

  /**
   * Resetea el formulario de rider específico
   */
  const resetSpecificForm = useCallback(() => {
    setSpecificFormData({
      riderId: '',
      startDate: '',
      endDate: ''
    });
  }, []);

  /**
   * Resetea el formulario de totales
   */
  const resetTotalForm = useCallback(() => {
    setTotalFormData({
      startDate: '',
      endDate: '',
      week: ''
    });
  }, []);

  /**
   * Cambia el modo (daily/weekly)
   */
  const changeMode = useCallback((newMode) => {
    setMode(newMode);
  }, []);

  /**
   * Valida el formulario de rider específico
   */
  const validateSpecificForm = useCallback(() => {
    const errors = [];

    if (!specificFormData.riderId) {
      errors.push('El ID del rider es obligatorio');
    }
    if (!specificFormData.startDate) {
      errors.push('La fecha de inicio es obligatoria');
    }
    if (!specificFormData.endDate) {
      errors.push('La fecha de fin es obligatoria');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }, [specificFormData]);

  /**
   * Valida el formulario de totales
   */
  const validateTotalForm = useCallback(() => {
    const errors = [];

    if (mode === METRIC_MODES.DAILY) {
      if (!totalFormData.startDate) {
        errors.push('La fecha de inicio es obligatoria');
      }
      if (!totalFormData.endDate) {
        errors.push('La fecha de fin es obligatoria');
      }
    } else if (mode === METRIC_MODES.WEEKLY) {
      if (!totalFormData.week) {
        errors.push('Debes seleccionar una semana');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }, [mode, totalFormData]);

  return {
    specificFormData,
    totalFormData,
    mode,
    updateSpecificForm,
    updateTotalForm,
    handleSpecificInputChange,
    handleTotalInputChange,
    resetSpecificForm,
    resetTotalForm,
    changeMode,
    validateSpecificForm,
    validateTotalForm
  };
};
