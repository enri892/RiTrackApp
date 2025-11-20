import React, { useState } from 'react';
import './Metrics.css';
import { SpecificRiderTab } from '../components/tabs/SpecificRiderTab';
import { TotalRidersTab } from '../components/tabs/TotalRidersTab';
import { TABS } from '../utils/metricsConstants';

/**
 * Componente principal de Métricas
 *
 * Arquitectura modular y mantenible:
 * - Mantenibilidad: Código modular y separado por responsabilidades
 * - Legibilidad: Componentes pequeños y enfocados
 * - Reutilización: Hooks y componentes reutilizables
 * - Testing: Componentes independientes más fáciles de testear
 * - Performance: Uso de React.memo, useCallback y useMemo
 *
 * Estructura:
 * - /hooks: Lógica de negocio separada
 * - /components: UI components modulares
 * - /utils: Utilidades y constantes
 *
 * @param {Object} props - Props del componente
 * @param {boolean} props.isOpen - Si el modal está abierto
 * @param {Function} props.onClose - Callback para cerrar el modal
 * @param {string} props.apiUrl - URL base de la API
 */
export const Metrics = ({ isOpen, onClose, apiUrl }) => {
  const [activeTab, setActiveTab] = useState(TABS.SPECIFIC);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="metrics-modal-overlay" onClick={onClose} />

      {/* Modal */}
      <div className="metrics-modal">
        {/* Header */}
        <div className="metrics-modal-header">
          <h2>Análisis de Métricas</h2>
          <button className="metrics-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="metrics-tabs">
          <button
            className={activeTab === TABS.SPECIFIC ? 'active' : ''}
            onClick={() => setActiveTab(TABS.SPECIFIC)}
          >
            Rider Específico
          </button>
          <button
            className={activeTab === TABS.TOTAL ? 'active' : ''}
            onClick={() => setActiveTab(TABS.TOTAL)}
          >
            Riders Totales
          </button>
        </div>

        {/* Content */}
        <div className="metrics-modal-body">
          {activeTab === TABS.SPECIFIC && (
            <SpecificRiderTab apiUrl={apiUrl} />
          )}
          {activeTab === TABS.TOTAL && (
            <TotalRidersTab apiUrl={apiUrl} />
          )}
        </div>
      </div>
    </>
  );
};

export default Metrics;
