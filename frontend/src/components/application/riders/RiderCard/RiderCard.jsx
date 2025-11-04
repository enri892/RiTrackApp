import React from 'react';
import './RiderCard.css';
import { formatters } from '../../../../utils/formatters';
import { STATUS_COLORS, CONTRACT_TYPES } from '../../../../utils/constants';

function RiderCard({ rider, onClick }) {
  // Destructurar todos los datos del rider
  const {
    riderId,
    name,
    phone,
    contractType,
    status,
    deliveredOrders,
    activeShiftStartedAt
  } = rider;
  // Función para manejar el click
  const handleClick = () => {
    console.log("🔍 Click en RiderCard, riderId:", riderId);
    if (onClick && riderId) {
      onClick(riderId);
    } else {
      console.error("❌ onClick no definido o riderId faltante:", { onClick: !!onClick, riderId });
    }
  };

  const isOnline = status && status !== 'not_working';

  return (
    <div
      className="rider-card"
      onClick={handleClick}
      style={{ cursor: 'pointer' }}
      role="button"
      tabIndex={0}
      onKeyPress={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleClick(e);
        }
      }}
    >
      {/* Header con nombre e ID */}
      <div className="rider-header">
        <h4 className="rider-name">{name || 'Sin nombre'}</h4>
        <span className="rider-id">#{riderId}</span>
      </div>

      {/* Información de contacto */}
      <div className="rider-contact">
        <div className="contact-item">
          <span className="contact-label"> Teléfono:</span>
          <span className="contact-value">{phone || 'No disponible'}</span>
        </div>
      </div>

      {/* Información laboral */}
      <div className="rider-work-info">
        <div className="work-item">
          <span className="work-label"> Contrato:</span>
          <span className="work-value">{formatters.contractType(contractType)}</span>
        </div>

        <div className="work-item">
          <span className="work-label"> Entregas:</span>
          <span className="work-value">{deliveredOrders || 0} pedidos</span>
        </div>

        {activeShiftStartedAt && (
          <div className="work-item">
            <span className="work-label">Turno:</span>
            <span className="work-value">
              Desde las  {(() => {
                const [hours, minutes] = activeShiftStartedAt.split(':').map(Number);
                const newHours = (hours + 2) % 24; // Maneja el caso cuando pasa de medianoche
                return `${String(newHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
              })()}
            </span>
          </div>
        )}
      </div>

      {/* Estado del rider */}
      <div className="rider-status">
        <div className="status-container">
          <div
            className={`status-indicator ${isOnline ? 'online' : 'offline'}`}
            style={{
              backgroundColor: STATUS_COLORS[status] || STATUS_COLORS.default,
              color: (status != "late" && status != "working" && status != "not_working") ? 'black' : 'white'
            }}
          >
            <span className="status-text">{formatters.riderStatus(status)}</span>
            <div className="status-ball">
              <div className={`status-dot ${isOnline ? 'online' : 'offline'}`}></div>
            </div>
          </div>

          {/* Indicador visual online/offline */}
          <div className="online-status">
            <span className={`online-badge ${isOnline ? 'online' : 'offline'}`}>
              {isOnline ? '🟢 Online' : '🔴 Offline'}
            </span>
          </div>
        </div>
      </div>

      {/* Información adicional en badges */}
      <div className="rider-badges">
        {deliveredOrders > 0 && (
          <span className="badge badge-success">
            {deliveredOrders} entregas
          </span>
        )}

        {contractType === 'FULL_TIME' && (
          <span className="badge badge-primary">
            Tiempo Completo
          </span>
        )}

        {contractType === 'PART_TIME' && (
          <span className="badge badge-secondary">
            Tiempo Parcial
          </span>
        )}

        {status === 'working' && (
          <span className="badge badge-working">
            Trabajando
          </span>
        )}
      </div>
    </div>
  );
}

export default RiderCard;