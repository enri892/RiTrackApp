import React from 'react';
import { formatValue, formatWeekday } from '../../utils/metricsFormatters';

/**
 * Tabla para métricas de rider específico con diseño de dos filas
 */
export const SpecificMetricsTable = ({ data = [] }) => {
  return (
    <div className="metrics-table-container">
      <table className="metrics-table-enhanced">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Trabajo</th>
            <th>Entregas</th>
            <th>Rendimiento</th>
            <th>Tiempos</th>
            <th>Financiero</th>
            <th>Info</th>
          </tr>
        </thead>
        <tbody>
          {data.map((day, index) => (
            <React.Fragment key={index}>
              {/* Primera fila */}
              <tr className="main-row">
                <td rowSpan="2" className="date-cell">
                  <div className="date-main">{day.day}</div>
                  <div className="date-day">
                    {formatWeekday(day.day)}
                  </div>
                </td>
                <td>
                  <div className="metric-value">
                    {formatValue(day.workedHours, 'hours')}
                  </div>
                  <div className="metric-label">Trabajadas</div>
                </td>
                <td>
                  <div className="metric-value success">
                    {day.totalCompletedDeliveries}
                  </div>
                  <div className="metric-label">Completadas</div>
                </td>
                <td>
                  <div className="metric-value">
                    {formatValue(day.efficiency, 'percentage')}
                  </div>
                  <div className="metric-label">Eficiencia</div>
                </td>
                <td>
                  <div className="metric-value">
                    {formatValue(day.totalWtpMin, 'decimal')}
                  </div>
                  <div className="metric-label">WTP (min)</div>
                </td>
                <td>
                  <div className="metric-value success">
                    {formatValue(day.tips, 'currency')}
                  </div>
                  <div className="metric-label">Propinas</div>
                </td>
                <td rowSpan="2" className="info-cell">
                  <div className="vehicle-badge">{day.vehicle}</div>
                  <div className="city-badge">{day.city}</div>
                </td>
              </tr>

              {/* Segunda fila */}
              <tr className="secondary-row">
                <td>
                  <div className="metric-value-small">
                    {day.bookedShifts}/{day.unbookedShifts}
                  </div>
                  <div className="metric-label">Turnos R/NR</div>
                </td>
                <td>
                  <div className="metric-value-small">
                    {day.totalAssigned}/{day.totalCancelledDeliveries}
                  </div>
                  <div className="metric-label">Asig/Cancel</div>
                </td>
                <td>
                  <div className="metric-value-small">
                    {formatValue(day.utr, 'decimal')}
                  </div>
                  <div className="metric-label">UTR</div>
                </td>
                <td>
                  <div className="metric-value-small">
                    {formatValue(day.totalWtdMin, 'decimal')}
                  </div>
                  <div className="metric-label">WTD (min)</div>
                </td>
                <td>
                  <div className="metric-value-small">
                    {formatValue(day.drivenDistanceKm, 'decimal')} km
                  </div>
                  <div className="metric-label">Distancia</div>
                </td>
              </tr>
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};
