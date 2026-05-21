/**
 * Modal that appears when the tenant has exceeded their rider limit.
 * Redirects to subscription page.
 * Auto-checks on mount and shows modal if warning exists.
 *
 * Can be used in two modes:
 * 1. Standalone (auto-checking): Used inside the app for warnings
 * 2. Forced (from App.jsx): Used when app is blocked, receives props
 */

import React, { useState, useEffect } from 'react';
import { getRiderLimitInfo } from '../../services/tenantService';
import { isTenantAdmin } from '../../utils/auth';
import './RiderLimitExceededModal.css';
import { HARGOS_AUTH_ROUTES } from '../../config/urls';

const RiderLimitExceededModal = ({ forceOpen = false, limitInfo: externalLimitInfo = null }) => {
  const [isOpen, setIsOpen] = useState(forceOpen);
  const [limitInfo, setLimitInfo] = useState(externalLimitInfo || {
    currentCount: 0,
    limit: 0,
    excessCount: 0,
    message: '',
    warning: null
  });

  // Actualizar si se pasan props externas (modo forzado desde App.jsx)
  useEffect(() => {
    if (forceOpen && externalLimitInfo) {
      setIsOpen(true);
      setLimitInfo(externalLimitInfo);
    }
  }, [forceOpen, externalLimitInfo]);

  useEffect(() => {
    // Si está en modo forzado, no hacer auto-check
    if (forceOpen) {
      return;
    }


    // Auto-check rider limit on mount
    const checkRiderLimit = async () => {
      try {
        const riderLimitData = await getRiderLimitInfo();


        // Si hay un warning activo, mostrar modal
        if (riderLimitData.warning) {
          const newLimitInfo = {
            currentCount: riderLimitData.currentCount,
            limit: riderLimitData.limit,
            excessCount: riderLimitData.warning.excessCount,
            message: '',
            warning: riderLimitData.warning
          };
          setLimitInfo(newLimitInfo);
          setIsOpen(true);
        } else {
        }
      } catch (error) {
        console.error('❌ [RiderLimitExceededModal] Error verificando límites:', error);
      }
    };

    // Check on mount
    checkRiderLimit();

    // Listen for the custom event from api.js
    const handleRiderLimitExceeded = (event) => {

      const detail = event.detail || {};
      const newLimitInfo = {
        currentCount: detail.currentCount || 0,
        limit: detail.limit || 0,
        excessCount: detail.excessCount || (detail.currentCount - detail.limit),
        message: detail.message || '',
        warning: detail.warning || null
      };

      setLimitInfo(newLimitInfo);

      setIsOpen(true);
    };

    window.addEventListener('riderLimitExceeded', handleRiderLimitExceeded);

    return () => {
      window.removeEventListener('riderLimitExceeded', handleRiderLimitExceeded);
    };
  }, [forceOpen]); // Dependencia: no ejecutar si está en modo forzado

  const handleUpgradePlan = () => {
    // Get tenant ID from localStorage
    const tenantId = localStorage.getItem('ritrack_tenant_id');

    // Redirect to subscription page with tenant ID
    if (tenantId) {
      window.location.href = HARGOS_AUTH_ROUTES.SUBSCRIPTION(tenantId);
    } else {
      // Fallback if no tenant ID
      window.location.href = HARGOS_AUTH_ROUTES.SUBSCRIPTION();
    }
  };

  const handleClose = () => {
    // Si está en modo forzado (app bloqueada), NO permitir cerrar
    if (forceOpen) {
      return;
    }
    setIsOpen(false);
  };


  if (!isOpen) {
    return null;
  }

  // Calcular días restantes si hay warning
  const daysRemaining = limitInfo.warning && limitInfo.warning.expiresAt
    ? Math.ceil((new Date(limitInfo.warning.expiresAt) - new Date()) / (1000 * 60 * 60 * 24))
    : 0;

  const isExpired = limitInfo.warning && limitInfo.warning.isExpired;

  // Detectar si el usuario es TENANT_ADMIN
  const isAdmin = isTenantAdmin();

  // Formatear fecha de expiración
  const expirationDate = limitInfo.warning && limitInfo.warning.expiresAt
    ? new Date(limitInfo.warning.expiresAt).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      })
    : '';

  return (
    <div className="rider-limit-modal-overlay" onClick={(isExpired || forceOpen) ? null : handleClose}>
      <div className="rider-limit-modal" onClick={(e) => e.stopPropagation()}>
        <div className="rider-limit-modal-header">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {(isExpired || forceOpen) ? (
              <>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <rect x="5" y="11" width="14" height="11" rx="2" fill="#dc2626" fillOpacity="0.2" stroke="#dc2626" strokeWidth="2"/>
                  <path d="M7 11V7C7 4.79086 8.79086 3 11 3H13C15.2091 3 17 4.79086 17 7V11" stroke="#dc2626" strokeWidth="2"/>
                  <circle cx="12" cy="16" r="1.5" fill="#dc2626"/>
                </svg>
                LA APLICACIÓN ESTÁ BLOQUEADA
              </>
            ) : (
              <>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L1 21H23L12 2Z" fill="#f59e0b" fillOpacity="0.2" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 9V13" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round"/>
                  <circle cx="12" cy="17" r="1" fill="#f59e0b"/>
                </svg>
                Límite de Riders Excedido
              </>
            )}
          </h2>
          {!isExpired && !forceOpen && (
            <button className="close-button" onClick={handleClose} aria-label="Cerrar">
              ×
            </button>
          )}
        </div>

        <div className="rider-limit-modal-body">
          <p className="rider-limit-message">
            {(isExpired || forceOpen)
              ? 'El período de gracia ha expirado. La aplicación está bloqueada. No puedes usar RiTrack hasta actualizar tu plan.'
              : 'Has excedido el límite de riders de tu plan actual.'}
          </p>

          <div className="rider-limit-stats">
            <div className="stat-item">
              <span className="stat-label">Riders actuales:</span>
              <span className="stat-value">{limitInfo.currentCount}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Límite del plan:</span>
              <span className="stat-value">{limitInfo.limit}</span>
            </div>
            <div className="stat-item excess">
              <span className="stat-label">Riders en exceso:</span>
              <span className="stat-value">{limitInfo.excessCount}</span>
            </div>
            {!isExpired && !forceOpen && daysRemaining > 0 && (
              <div className="stat-item warning">
                <span className="stat-label">Período de gracia:</span>
                <span className="stat-value">{daysRemaining} {daysRemaining === 1 ? 'día' : 'días'} restantes</span>
              </div>
            )}
          </div>

          <p className="rider-limit-action-text">
            {(isExpired || forceOpen)
              ? (isAdmin
                  ? 'Para desbloquear la aplicación, actualiza tu plan ahora.'
                  : 'La aplicación está bloqueada. Contacta con un supervisor o administrador.')
              : (isAdmin
                  ? `Debes actualizar tu plan antes del ${expirationDate} o se bloqueará la aplicación.`
                  : `Debes actualizar tu plan antes del ${expirationDate} o se bloqueará la aplicación. Avise a un supervisor.`)}
          </p>
        </div>

        <div className="rider-limit-modal-footer">
          {/* Botón Cerrar: siempre visible para USER, solo en período de gracia para ADMIN */}
          {(!isExpired && !forceOpen) || !isAdmin ? (
            <button
              className="btn-close"
              onClick={handleClose}
            >
              Cerrar
            </button>
          ) : null}
          {/* Botón Actualizar Plan: solo visible para TENANT_ADMIN */}
          {isAdmin && (
            <button
              className="btn-upgrade-plan"
              onClick={handleUpgradePlan}
            >
              Actualizar Plan
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default RiderLimitExceededModal;
