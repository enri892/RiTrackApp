import React from 'react';
import { formatValue } from '../../utils/metricsFormatters';

/**
 * Tarjetas de resumen para métricas de rider específico
 */
export const SummaryCards = ({ summaryData }) => {
  if (!summaryData) return null;

  return (
    <div className="metrics-summary">
      <div className="summary-cards">
        {/* Card de resumen general */}
        <div className="summary-card highlight">
          <h4>Resumen General</h4>
          <div className="summary-grid">
            <div className="summary-item">
              <label>Horas Trabajadas</label>
              <span className="value-large">
                {formatValue(summaryData.workedHours, 'hours')}
              </span>
            </div>
            <div className="summary-item">
              <label>Entregas Completadas</label>
              <span className="value-large success">
                {summaryData.totalCompletedDeliveries}
              </span>
            </div>
            <div className="summary-item">
              <label>Eficiencia</label>
              <span className="value-large">
                {formatValue(summaryData.efficiency, 'percentage')}
              </span>
            </div>
            <div className="summary-item">
              <label>Propinas</label>
              <span className="value-large success">
                {formatValue(summaryData.tips, 'currency')}
              </span>
            </div>
          </div>
        </div>

        {/* Card de entregas */}
        <div className="summary-card">
          <h4>Entregas</h4>
          <div className="summary-grid">
            <div className="summary-item">
              <label>Asignadas</label>
              <span>{summaryData.totalAssigned}</span>
            </div>
            <div className="summary-item">
              <label>Reasignadas</label>
              <span>{summaryData.totalReassigned}</span>
            </div>
            <div className="summary-item">
              <label>Canceladas</label>
              <span className="danger">
                {summaryData.totalCancelledDeliveries}
              </span>
            </div>
            <div className="summary-item">
              <label>Apiladas</label>
              <span>{summaryData.totalStackedDeliveries}</span>
            </div>
          </div>
        </div>

        {/* Card de rendimiento */}
        <div className="summary-card">
          <h4>Rendimiento</h4>
          <div className="summary-grid">
            <div className="summary-item">
              <label>UTR</label>
              <span>{formatValue(summaryData.utr, 'decimal')}</span>
            </div>
            <div className="summary-item">
              <label>Distancia (km)</label>
              <span>
                {formatValue(summaryData.drivenDistanceGoogle, 'decimal')}
              </span>
            </div>
            <div className="summary-item">
              <label>Velocidad PD</label>
              <span>
                {formatValue(summaryData.pdSpeed, 'decimal')} km/h
              </span>
            </div>
            <div className="summary-item">
              <label>CDT Promedio</label>
              <span>{formatValue(summaryData.avgCDT, 'decimal')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
