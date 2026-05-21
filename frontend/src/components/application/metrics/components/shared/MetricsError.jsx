import React from 'react';

/**
 * Componente para mostrar errores
 */
export const MetricsError = ({ error, onRetry, onDismiss }) => {
  if (!error) return null;

  return (
    <div className="metrics-error">
      <span>⚠️ {error}</span>
      {onRetry && (
        <button onClick={onRetry} className="btn-retry">
          Reintentar
        </button>
      )}
      {onDismiss && (
        <button onClick={onDismiss} className="btn-dismiss">
          ✕
        </button>
      )}
    </div>
  );
};
