import React from 'react';
import { getFormattedCellValue } from '../../utils/metricsFormatters';
import { DAILY_COLUMNS, WEEKLY_COLUMNS } from '../../utils/metricsConstants';

/**
 * Tabla para métricas totales (todos los riders)
 */
export const TotalMetricsTable = ({
  data = [],
  mode = 'daily',
  sortConfig,
  onSort
}) => {
  const columns = mode === 'weekly' ? WEEKLY_COLUMNS : DAILY_COLUMNS;

  const renderSortArrow = (columnKey) => {
    if (sortConfig.key !== columnKey) return null;

    if (sortConfig.direction === 'asc') return ' ▲';
    if (sortConfig.direction === 'desc') return ' ▼';
    return null;
  };

  return (
    <div className="total-metrics-table-container">
      <table className="total-metrics-table-full">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                onClick={() => column.sortable && onSort(column.key)}
                className={column.sortable ? 'sortable' : ''}
              >
                {column.label}
                {column.sortable && (
                  <span className="sort-arrow">
                    {renderSortArrow(column.key)}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((rider, index) => (
            <tr key={index}>
              {columns.map((column) => {
                const value = getFormattedCellValue(rider, column);
                const className = column.className || '';

                // Casos especiales
                if (column.key === 'riderId') {
                  return <td key={column.key} className="rider-id">{value}</td>;
                }

                if (column.key === 'week') {
                  return <td key={column.key} className="week-cell">{value}</td>;
                }

                if (column.key === 'vehicle') {
                  return (
                    <td key={column.key}>
                      <span className="vehicle-badge-small">{value}</span>
                    </td>
                  );
                }

                if (column.key === 'workedHours' || column.key === 'efficiency') {
                  return (
                    <td key={column.key} className="metric-highlight">
                      {value}
                    </td>
                  );
                }

                if (column.key === 'totalCompletedDeliveries' || column.key === 'tips') {
                  return (
                    <td key={column.key} className="success">
                      {value}
                    </td>
                  );
                }

                if (column.key === 'totalCancelledDeliveries') {
                  return (
                    <td key={column.key} className="danger">
                      {value}
                    </td>
                  );
                }

                if (column.key === 'balanceEod') {
                  return (
                    <td key={column.key} className="balance">
                      {value}
                    </td>
                  );
                }

                return (
                  <td key={column.key} className={className}>
                    {value}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
