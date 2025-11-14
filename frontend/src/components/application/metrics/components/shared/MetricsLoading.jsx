import React from 'react';

/**
 * Componente de loading con spinner
 */
export const MetricsLoading = ({ message = 'Cargando datos...' }) => {
  return (
    <div className="metrics-loading">
      <div className="spinner"></div>
      <p>{message}</p>
    </div>
  );
};

/**
 * Skeleton loader para tablas
 */
export const MetricsTableSkeleton = ({ rows = 5, columns = 8 }) => {
  return (
    <div className="metrics-table-skeleton">
      <div className="skeleton-header">
        {Array.from({ length: columns }).map((_, i) => (
          <div key={i} className="skeleton-cell skeleton-pulse" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="skeleton-row">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <div key={colIndex} className="skeleton-cell skeleton-pulse" />
          ))}
        </div>
      ))}
    </div>
  );
};
