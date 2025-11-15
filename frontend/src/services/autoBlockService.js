import { getJWT, getTenantId } from '../utils/auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
const API_BASE = `${API_BASE_URL}/api/v1/auto-block`;

/**
 * Servicio para gestionar el auto-bloqueo de riders por saldo alto
 */

/**
 * Obtiene la configuración actual del auto-bloqueo
 * @returns {Promise<Object>} { enabled: boolean, cashLimit: number, unblockThreshold: number, hysteresisPercent: number }
 */
export const getAutoBlockConfig = async () => {
  const response = await fetch(`${API_BASE}/config`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${getJWT()}`,
      'X-Tenant-Id': getTenantId(),
      'Content-Type': 'application/json'
    }
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Error obteniendo configuración de auto-bloqueo');
  }

  return response.json();
};

/**
 * Actualiza la configuración del auto-bloqueo
 * @param {boolean} enabled - Sistema activado/desactivado
 * @param {number} cashLimit - Límite de cash en euros
 * @returns {Promise<Object>} Configuración actualizada
 */
export const updateAutoBlockConfig = async (enabled, cashLimit) => {
  const response = await fetch(`${API_BASE}/config`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${getJWT()}`,
      'X-Tenant-Id': getTenantId(),
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      enabled,
      cashLimit
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Error actualizando configuración de auto-bloqueo');
  }

  return response.json();
};

/**
 * Obtiene la lista de riders actualmente auto-bloqueados
 * @returns {Promise<Object>} { count: number, riders: Array }
 */
export const getBlockedRiders = async () => {
  const response = await fetch(`${API_BASE}/status`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${getJWT()}`,
      'X-Tenant-Id': getTenantId(),
      'Content-Type': 'application/json'
    }
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Error obteniendo riders bloqueados');
  }

  return response.json();
};

/**
 * Obtiene el estado de bloqueo de un rider específico
 * @param {string} employeeId - ID del rider
 * @returns {Promise<Object>} Estado del rider
 */
export const getRiderBlockStatus = async (employeeId) => {
  const response = await fetch(`${API_BASE}/status/${employeeId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${getJWT()}`,
      'X-Tenant-Id': getTenantId(),
      'Content-Type': 'application/json'
    }
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Error obteniendo estado del rider');
  }

  return response.json();
};
