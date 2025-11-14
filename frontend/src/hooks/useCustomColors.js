import { useState, useEffect } from 'react';
import { STATUS_COLORS } from '../utils/constants';
import { getTenantId } from '../utils/auth';

/**
 * Hook para gestionar colores personalizados por tenant
 * Permite personalizar los colores de estados de riders y configuraciones del mapa
 */
export const useCustomColors = () => {
  // Colores por defecto del sistema
  const DEFAULT_COLORS = {
    working: '#28a745',      // Verde - Trabajando
    late: '#dc3545',         // Rojo - Llegando tarde
    not_working: '#dc3545',  // Rojo - No trabajando
    available: '#3b82f6',    // Azul - Disponible
    break: '#fbbf24',        // Amarillo - En descanso
    ready: '#22c55e',        // Verde claro - Listo
    starting: '#06b6d4',     // Cyan - Iniciando
    ending: '#f97316',       // Naranja - Finalizando
    temp_not_working: '#6b7280', // Gris - Temporalmente no trabajando
    default: '#d9f731'       // Amarillo lima - Por defecto
  };

  // Configuraciones por defecto del mapa
  const DEFAULT_MAP_CONFIG = {
    polygonColor: '#3b82f6',    // Azul - Color del sombreado
    polygonOpacity: 0.3,         // 30% - Intensidad del sombreado
    routeColor: '#3b82f6',       // Azul - Color de líneas de reparto
    routeWeight: 4,              // 4px - Grosor de líneas
    routeOpacity: 0.8,           // 80% - Opacidad de líneas
    routeDashArray: '10, 5',     // Línea discontinua - Tipo de línea
  };

  // Estado temporal (no guardado)
  const [tempColors, setTempColors] = useState(() => {
    const tenantId = getTenantId();
    const savedColors = localStorage.getItem(`riderStatusColors_tenant${tenantId}`);

    if (savedColors) {
      try {
        return JSON.parse(savedColors);
      } catch (error) {
        return DEFAULT_COLORS;
      }
    }

    return DEFAULT_COLORS;
  });

  // Estado aplicado (guardado y usado en la UI)
  const [statusColors, setStatusColors] = useState(() => {
    const tenantId = getTenantId();
    const savedColors = localStorage.getItem(`riderStatusColors_tenant${tenantId}`);

    if (savedColors) {
      try {
        return JSON.parse(savedColors);
      } catch (error) {
        return DEFAULT_COLORS;
      }
    }

    return DEFAULT_COLORS;
  });

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Estados para configuraciones del mapa (temporal y aplicado)
  const [tempMapConfig, setTempMapConfig] = useState(() => {
    const tenantId = getTenantId();
    const savedMapConfig = localStorage.getItem(`mapConfig_tenant${tenantId}`);

    if (savedMapConfig) {
      try {
        return JSON.parse(savedMapConfig);
      } catch (error) {
        return DEFAULT_MAP_CONFIG;
      }
    }

    return DEFAULT_MAP_CONFIG;
  });

  const [mapConfig, setMapConfig] = useState(() => {
    const tenantId = getTenantId();
    const savedMapConfig = localStorage.getItem(`mapConfig_tenant${tenantId}`);

    if (savedMapConfig) {
      try {
        return JSON.parse(savedMapConfig);
      } catch (error) {
        return DEFAULT_MAP_CONFIG;
      }
    }

    return DEFAULT_MAP_CONFIG;
  });

  /**
   * Actualizar un color específico (solo temporal)
   */
  const updateColor = (status, color) => {
    setTempColors(prev => {
      const newColors = {
        ...prev,
        [status]: color
      };
      setHasUnsavedChanges(true);
      return newColors;
    });
  };

  /**
   * Actualizar una configuración del mapa (solo temporal)
   */
  const updateMapConfig = (key, value) => {
    setTempMapConfig(prev => {
      const newConfig = {
        ...prev,
        [key]: value
      };
      setHasUnsavedChanges(true);
      return newConfig;
    });
  };

  /**
   * Guardar cambios y aplicarlos
   */
  const saveColors = () => {
    setStatusColors(tempColors);
    setMapConfig(tempMapConfig);
    const tenantId = getTenantId();
    localStorage.setItem(`riderStatusColors_tenant${tenantId}`, JSON.stringify(tempColors));
    localStorage.setItem(`mapConfig_tenant${tenantId}`, JSON.stringify(tempMapConfig));
    setHasUnsavedChanges(false);

    // Disparar evento para que los componentes se actualicen
    window.dispatchEvent(new CustomEvent('colorsUpdated'));
    window.dispatchEvent(new CustomEvent('mapConfigUpdated', { detail: tempMapConfig }));
  };

  /**
   * Cancelar cambios y volver a los colores guardados
   */
  const cancelChanges = () => {
    setTempColors(statusColors);
    setTempMapConfig(mapConfig);
    setHasUnsavedChanges(false);
  };

  /**
   * Resetear todos los colores a los valores por defecto
   */
  const resetColors = () => {
    setTempColors(DEFAULT_COLORS);
    setTempMapConfig(DEFAULT_MAP_CONFIG);
    setHasUnsavedChanges(true);
  };

  /**
   * Resetear un color específico
   */
  const resetColor = (status) => {
    setTempColors(prev => {
      const newColors = {
        ...prev,
        [status]: DEFAULT_COLORS[status]
      };
      setHasUnsavedChanges(true);
      return newColors;
    });
  };

  /**
   * Resetear una configuración específica del mapa
   */
  const resetMapConfigItem = (key) => {
    setTempMapConfig(prev => {
      const newConfig = {
        ...prev,
        [key]: DEFAULT_MAP_CONFIG[key]
      };
      setHasUnsavedChanges(true);
      return newConfig;
    });
  };

  /**
   * Obtener el color para un estado específico (desde colores guardados)
   */
  const getColor = (status) => {
    return statusColors[status] || statusColors.default;
  };

  // Recargar colores cuando cambian en otro componente
  useEffect(() => {
    const handleStorageChange = () => {
      const tenantId = getTenantId();
      const savedColors = localStorage.getItem(`riderStatusColors_tenant${tenantId}`);
      if (savedColors) {
        try {
          const newColors = JSON.parse(savedColors);
          setStatusColors(newColors);
          setTempColors(newColors);
        } catch (error) {
        }
      }
    };

    window.addEventListener('colorsUpdated', handleStorageChange);
    return () => window.removeEventListener('colorsUpdated', handleStorageChange);
  }, []);

  return {
    // Estados de riders
    tempColors,        // Colores temporales (para el editor)
    statusColors,      // Colores aplicados (para la UI)
    updateColor,
    resetColor,
    getColor,
    DEFAULT_COLORS,

    // Configuraciones del mapa
    tempMapConfig,     // Configuración temporal del mapa (para el editor)
    mapConfig,         // Configuración aplicada del mapa (para la UI)
    updateMapConfig,
    resetMapConfigItem,
    DEFAULT_MAP_CONFIG,

    // Funciones globales
    saveColors,
    cancelChanges,
    resetColors,
    hasUnsavedChanges
  };
};

// Labels amigables para cada estado
export const STATUS_LABELS = {
  working: 'Trabajando',
  late: 'Llegando tarde',
  not_working: 'No trabajando',
  available: 'Disponible',
  break: 'En descanso',
  ready: 'Listo',
  starting: 'Iniciando',
  ending: 'Finalizando',
  temp_not_working: 'Temp. no trabajando',
  default: 'Por defecto'
};
