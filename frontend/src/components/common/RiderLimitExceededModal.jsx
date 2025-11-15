/**
 * Modal that appears when the tenant has exceeded their rider limit.
 * Redirects to subscription page.
 */

import React, { useState, useEffect } from 'react';
import './RiderLimitExceededModal.css';

const RiderLimitExceededModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [limitInfo, setLimitInfo] = useState({
    currentCount: 0,
    limit: 0,
    message: ''
  });

  useEffect(() => {
    // Listen for the custom event from api.js
    const handleRiderLimitExceeded = (event) => {
      setLimitInfo({
        currentCount: event.detail.currentCount,
        limit: event.detail.limit,
        message: event.detail.message
      });
      setIsOpen(true);
    };

    window.addEventListener('riderLimitExceeded', handleRiderLimitExceeded);

    return () => {
      window.removeEventListener('riderLimitExceeded', handleRiderLimitExceeded);
    };
  }, []);

  const handleUpgradePlan = () => {
    // Redirect to subscription page
    window.location.href = 'http://localhost:3000/subscription/';
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="rider-limit-modal-overlay">
      <div className="rider-limit-modal">
        <div className="rider-limit-modal-header">
          <h2>Limite de Riders Excedido</h2>
        </div>

        <div className="rider-limit-modal-body">
          <p className="rider-limit-message">
            Tienes mas riders que el limite permitido por tu plan actual.
          </p>

          <div className="rider-limit-stats">
            <div className="stat-item">
              <span className="stat-label">Riders actuales:</span>
              <span className="stat-value">{limitInfo.currentCount}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Limite del plan:</span>
              <span className="stat-value">{limitInfo.limit}</span>
            </div>
            <div className="stat-item excess">
              <span className="stat-label">Riders en exceso:</span>
              <span className="stat-value">{limitInfo.currentCount - limitInfo.limit}</span>
            </div>
          </div>

          <p className="rider-limit-action-text">
            Para continuar usando RiTrack, debes actualizar tu plan para incluir mas riders.
          </p>
        </div>

        <div className="rider-limit-modal-footer">
          <button
            className="btn-upgrade-plan"
            onClick={handleUpgradePlan}
          >
            Actualizar Plan
          </button>
        </div>
      </div>
    </div>
  );
};

export default RiderLimitExceededModal;
