import React, { useMemo, useState, useEffect } from 'react';
import './RiderLimitBanner.css';
import { isTenantAdmin } from '../../../../utils/auth';

/**
 * RiderLimitBanner - Banner informativo sobre el límite de riders
 *
 * Muestra el contador actual/límite y estado del uso
 * - Verde: Uso normal (< 80%)
 * - Amarillo: Advertencia (80-95%)
 * - Rojo: Crítico (95-100%)
 * - Bloqueado: Límite alcanzado (100%)
 * - Con período de gracia: Si se excedió el límite pero aún hay tiempo
 */
function RiderLimitBanner({ currentCount, limit, warning, onUpgrade }) {
  const [isDismissed, setIsDismissed] = useState(false);
  const isAdmin = isTenantAdmin();

  // Crear un ID único para este estado del banner
  const bannerId = useMemo(() =>
    `rider-limit-banner-${currentCount}-${limit}-${warning ? 'warning' : 'normal'}`,
    [currentCount, limit, warning]
  );

  // Calcular días restantes del período de gracia si hay warning
  const daysRemaining = useMemo(() => {
    if (!warning || !warning.expiresAt) return null;
    const now = new Date();
    const expiresAt = new Date(warning.expiresAt);
    const diff = expiresAt - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return Math.max(0, days);
  }, [warning]);

  // Verificar si el banner fue cerrado previamente
  useEffect(() => {
    const dismissed = localStorage.getItem(bannerId);
    setIsDismissed(dismissed === 'true');
  }, [bannerId]);

  // Manejar cierre del banner
  const handleDismiss = () => {
    setIsDismissed(true);
    localStorage.setItem(bannerId, 'true');
  };

  // Si no hay límite configurado, no mostrar el banner
  if (!limit || limit === null || limit === undefined) {
    return null;
  }

  // Si fue cerrado, no mostrar - EXCEPTO si hay un warning activo (límite excedido)
  // Los warnings de límite excedido NO se pueden cerrar
  const hasActiveWarning = warning && !warning.isResolved;
  if (isDismissed && !hasActiveWarning) {
    return null;
  }

  const usagePercentage = (currentCount / limit) * 100;
  const remaining = Math.max(0, limit - currentCount);
  const remainingPercentage = (remaining / limit) * 100;

  // Determinar el estado del límite
  let status = 'normal';
  let statusColor = '#10b981'; // Verde
  let bgColor = 'rgba(16, 185, 129, 0.1)';
  let borderColor = 'rgba(16, 185, 129, 0.3)';
  let message = `Estás usando ${currentCount} de ${limit} riders disponibles`;
  let shouldShow = false;

  // Si hay un warning activo (excedido el límite)
  if (warning && !warning.isResolved) {
    shouldShow = true;
    if (warning.isExpired) {
      // Warning expirado - BLOQUEADO
      status = 'blocked';
      statusColor = '#dc2626'; // Rojo
      bgColor = 'rgba(220, 38, 38, 0.2)';
      borderColor = 'rgba(220, 38, 38, 0.5)';
      message = `BLOQUEADO: Tienes ${warning.excessCount} riders de más. No puedes crear más riders hasta actualizar tu plan.`;
    } else {
      // Warning activo - PERÍODO DE GRACIA
      status = 'grace-period';
      statusColor = '#b91c1c'; // Rojo oscuro
      bgColor = 'rgba(185, 28, 28, 0.15)';
      borderColor = 'rgba(185, 28, 28, 0.4)';
      message = `LÍMITE EXCEDIDO: Tienes ${warning.excessCount} riders de más. Período de gracia: ${daysRemaining} ${daysRemaining === 1 ? 'día' : 'días'} restantes.`;
    }
  } else if (usagePercentage >= 100) {
    shouldShow = true;
    status = 'blocked';
    statusColor = '#dc2626'; // Rojo
    bgColor = 'rgba(220, 38, 38, 0.2)';
    borderColor = 'rgba(220, 38, 38, 0.5)';
    message = `Límite alcanzado: ${currentCount}/${limit} riders. Actualiza tu plan para agregar más`;
  } else if (remainingPercentage <= 2) {
    // Solo mostrar cuando quede 2% o menos disponible
    shouldShow = true;
    status = 'critical';
    statusColor = '#f59e0b'; // Amarillo/Naranja
    bgColor = 'rgba(245, 158, 11, 0.15)';
    borderColor = 'rgba(245, 158, 11, 0.4)';
    message = `Casi sin espacio: ${remaining} riders restantes de ${limit}`;
  }

  // Si no debe mostrarse, retornar null
  if (!shouldShow) {
    return null;
  }

  return (
    <div
      className="rider-limit-banner"
      style={{
        backgroundColor: bgColor,
        borderColor: borderColor,
        position: 'relative'
      }}
    >
      {/* Botón para cerrar el banner - SOLO si NO es límite excedido (grace-period o blocked) */}
      {status !== 'grace-period' && status !== 'blocked' && (
        <button
          onClick={handleDismiss}
          style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '4px',
            transition: 'background-color 0.2s',
            color: statusColor,
            opacity: 0.6
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '1';
            e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '0.6';
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
          aria-label="Cerrar banner"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M18 6L6 18M6 6L18 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}

      <div className="banner-content">
        {/* Mensaje sin emojis */}
        <div className="banner-message">
          <span className="banner-text" style={{ color: statusColor, fontWeight: '600' }}>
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

        {/* Botón de actualizar (solo si está cerca del límite, en período de gracia o bloqueado) */}
        {(status === 'blocked' || status === 'grace-period' || status === 'critical' || status === 'warning') && (
          isAdmin && onUpgrade ? (
            <button
              onClick={onUpgrade}
              className="upgrade-button"
              style={{
                backgroundColor: statusColor,
                borderColor: statusColor
              }}
            >
              {status === 'blocked' || status === 'grace-period' ? 'Actualizar Plan Ahora' : 'Ampliar Límite'}
            </button>
          ) : (
            <span
              style={{
                color: statusColor,
                fontSize: '0.85rem',
                fontStyle: 'italic',
                opacity: 0.9
              }}
            >
              Consulte con su supervisor
            </span>
          )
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
