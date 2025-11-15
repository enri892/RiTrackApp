import React from 'react';
import './RiderLimitBanner.css';

/**
 * RiderLimitBanner - Banner informativo sobre el límite de riders
 *
 * Muestra el contador actual/límite y estado del uso
 * - Verde: Uso normal (< 80%)
 * - Amarillo: Advertencia (80-95%)
 * - Rojo: Crítico (95-100%)
 * - Bloqueado: Límite alcanzado (100%)
 */
function RiderLimitBanner({ currentCount, limit, onUpgrade }) {
  // Si no hay límite configurado, no mostrar el banner
  if (!limit || limit === null || limit === undefined) {
    return null;
  }

  const usagePercentage = (currentCount / limit) * 100;
  const remaining = Math.max(0, limit - currentCount);

  // Determinar el estado del límite
  let status = 'normal';
  let statusColor = '#10b981'; // Verde
  let bgColor = 'rgba(16, 185, 129, 0.1)';
  let borderColor = 'rgba(16, 185, 129, 0.3)';
  let message = `Estás usando ${currentCount} de ${limit} riders disponibles`;

  if (usagePercentage >= 100) {
    status = 'blocked';
    statusColor = '#ef4444'; // Rojo
    bgColor = 'rgba(239, 68, 68, 0.15)';
    borderColor = 'rgba(239, 68, 68, 0.4)';
    message = `⚠️ Límite alcanzado: ${currentCount}/${limit} riders. Actualiza tu plan para agregar más`;
  } else if (usagePercentage >= 95) {
    status = 'critical';
    statusColor = '#f59e0b'; // Amarillo/Naranja
    bgColor = 'rgba(245, 158, 11, 0.15)';
    borderColor = 'rgba(245, 158, 11, 0.4)';
    message = `⚠️ Casi sin espacio: ${remaining} riders restantes de ${limit}`;
  } else if (usagePercentage >= 80) {
    status = 'warning';
    statusColor = '#f59e0b'; // Amarillo
    bgColor = 'rgba(245, 158, 11, 0.1)';
    borderColor = 'rgba(245, 158, 11, 0.3)';
    message = `Quedan ${remaining} riders disponibles de ${limit}`;
  }

  return (
    <div
      className="rider-limit-banner"
      style={{
        backgroundColor: bgColor,
        borderColor: borderColor
      }}
    >
      <div className="banner-content">
        {/* Icono y mensaje */}
        <div className="banner-message">
          <span className="banner-icon" style={{ color: statusColor }}>
            {status === 'blocked' ? '🔒' : status === 'critical' || status === 'warning' ? '⚠️' : '✓'}
          </span>
          <span className="banner-text" style={{ color: statusColor }}>
            {message}
          </span>
        </div>

        {/* Barra de progreso */}
        <div className="progress-bar-container">
          <div
            className="progress-bar-fill"
            style={{
              width: `${Math.min(usagePercentage, 100)}%`,
              backgroundColor: statusColor
            }}
          />
        </div>

        {/* Botón de actualizar (solo si está cerca del límite o bloqueado) */}
        {(status === 'blocked' || status === 'critical' || status === 'warning') && onUpgrade && (
          <button
            onClick={onUpgrade}
            className="upgrade-button"
            style={{
              backgroundColor: statusColor,
              borderColor: statusColor
            }}
          >
            {status === 'blocked' ? 'Actualizar Plan' : 'Ampliar Límite'}
          </button>
        )}
      </div>

      {/* Contador visual */}
      <div className="rider-counter">
        <span className="counter-current" style={{ color: statusColor }}>
          {currentCount}
        </span>
        <span className="counter-separator">/</span>
        <span className="counter-limit">{limit}</span>
      </div>
    </div>
  );
}

export default RiderLimitBanner;
