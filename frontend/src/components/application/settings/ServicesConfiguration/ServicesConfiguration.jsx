import { useState, useEffect } from 'react';
import { Shield, DollarSign, Loader2, Save, AlertCircle, CheckCircle2, Info, ChevronDown, Users } from 'lucide-react';
import { Switch } from '../../../ui/switch';
import { getAutoBlockConfig, updateAutoBlockConfig, getBlockedRiders, getRiderBlockStatus } from '../../../../services/autoBlockService';
import { handleApiError } from '../../../../utils/errorHandler';
import { isTenantAdmin, getCurrentUser } from '../../../../utils/auth';

/**
 * ServicesConfiguration - Componente para configurar servicios automáticos
 * Incluye auto-bloqueo por saldo alto
 */
const ServicesConfiguration = ({ onClose }) => {
  const [loading, setLoading] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Estado del auto-bloqueo
  const [autoBlockEnabled, setAutoBlockEnabled] = useState(false);
  const [cashLimit, setCashLimit] = useState(null);
  const [unblockThreshold, setUnblockThreshold] = useState(null);
  const [initialConfig, setInitialConfig] = useState(null);
  const [isLimitExpanded, setIsLimitExpanded] = useState(false);

  // Estado de riders bloqueados
  const [showBlockedRiders, setShowBlockedRiders] = useState(false);
  const [blockedRiders, setBlockedRiders] = useState([]);
  const [loadingRiders, setLoadingRiders] = useState(false);

  // Estado de detalle de rider seleccionado
  const [selectedRider, setSelectedRider] = useState(null);
  const [riderDetail, setRiderDetail] = useState(null);
  const [loadingRiderDetail, setLoadingRiderDetail] = useState(false);

  // Verificar permisos y obtener usuario
  const isAdmin = isTenantAdmin();
  const currentUser = getCurrentUser();

  useEffect(() => {
    loadConfiguration();
  }, []);

  const loadConfiguration = async () => {
    try {
      setLoadingInitial(true);
      setError(null);

      const config = await getAutoBlockConfig();

      const limitValue = config.cashLimit || 150;
      const thresholdValue = config.unblockThreshold || (limitValue * 0.8);

      setAutoBlockEnabled(config.enabled || false);
      setCashLimit(limitValue);
      setUnblockThreshold(thresholdValue);
      setInitialConfig(config);

      setLoadingInitial(false);
    } catch (err) {
      const errorMessage = await handleApiError(err);
      setError(errorMessage);

      // Si hay error, establecer valores por defecto
      setCashLimit(150);
      setUnblockThreshold(120);

      setLoadingInitial(false);
    }
  };

  const handleToggleAutoBlock = async (newValue) => {
    if (!isAdmin) {
      setError('Solo administradores pueden modificar esta configuración');
      return;
    }

    setAutoBlockEnabled(newValue);
  };

  const handleCashLimitChange = (e) => {
    const value = parseFloat(e.target.value);
    if (value > 0) {
      setCashLimit(value);
      // Calcular automáticamente el threshold (80% del límite)
      setUnblockThreshold((value * 0.8).toFixed(2));
    }
  };

  const handleViewBlockedRiders = async () => {
    if (showBlockedRiders) {
      setShowBlockedRiders(false);
      setSelectedRider(null);
      setRiderDetail(null);
      return;
    }

    setLoadingRiders(true);
    try {
      const response = await getBlockedRiders();
      setBlockedRiders(response.riders || []);
      setShowBlockedRiders(true);
    } catch (err) {
      const errorMessage = await handleApiError(err);
      setError(errorMessage);
    } finally {
      setLoadingRiders(false);
    }
  };

  const handleRiderClick = async (rider) => {
    if (selectedRider === rider.employeeId) {
      // Si ya está seleccionado, deseleccionar
      setSelectedRider(null);
      setRiderDetail(null);
      return;
    }

    setSelectedRider(rider.employeeId);
    setLoadingRiderDetail(true);
    setRiderDetail(null);

    try {
      const detail = await getRiderBlockStatus(rider.employeeId);
      setRiderDetail(detail);
    } catch (err) {
      const errorMessage = await handleApiError(err);
      setError(errorMessage);
      setSelectedRider(null);
    } finally {
      setLoadingRiderDetail(false);
    }
  };

  const handleSave = async () => {
    if (!isAdmin) {
      setError('Solo administradores pueden guardar cambios');
      return;
    }

    if (cashLimit <= 0) {
      setError('El límite de cash debe ser mayor a 0');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await updateAutoBlockConfig(autoBlockEnabled, cashLimit);

      setSuccess(
        autoBlockEnabled
          ? `Auto-bloqueo ACTIVADO con límite de ${cashLimit} euros`
          : 'Auto-bloqueo DESACTIVADO'
      );

      setInitialConfig(response.config);
    } catch (err) {
      const errorMessage = await handleApiError(err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Verificar si hay cambios sin guardar
  const hasChanges = initialConfig && (
    initialConfig.enabled !== autoBlockEnabled ||
    initialConfig.cashLimit !== cashLimit
  );

  if (loadingInitial) {
    return (
      <div className="flex items-center justify-center h-full" style={{ background: '#1a1a1a' }}>
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" style={{ color: '#3b82f6' }} />
          <p style={{ color: '#cccccc' }}>Cargando configuración...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col" style={{ background: '#1a1a1a' }}>
      {/* Header */}
      <div className="p-4 sm:p-6 border-b" style={{ borderColor: '#333333', background: '#1a1a1a' }}>
        <div className="flex items-center gap-3 mb-2">
          <Shield className="w-5 h-5 sm:w-6 sm:h-6" style={{ color: '#3b82f6' }} />
          <h3 className="text-lg sm:text-xl font-bold" style={{ color: '#ffffff' }}>
            Servicios Automáticos
          </h3>
        </div>
        <p className="text-xs sm:text-sm" style={{ color: '#888888' }}>
          Configura funciones automáticas del sistema
        </p>

        {/* Banner de permisos */}
        <div
          className="mt-3 p-3 rounded-lg text-xs sm:text-sm flex items-start gap-2"
          style={{
            background: isAdmin ? '#1e3a8a' : '#422006',
            border: isAdmin ? '1px solid #3b82f6' : '1px solid #78350f',
            color: isAdmin ? '#60a5fa' : '#fbbf24'
          }}
        >
          <Shield className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-medium">
              {isAdmin ? (
                <>Administrador - Puedes modificar las ciudades activas</>
              ) : (
                <>Usuario - Solo puedes ver la configuración (sin permisos de edición)</>
              )}
            </span>
            {currentUser && (
              <p className="text-xs opacity-80 mt-1">
                Usuario: {currentUser.email}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Success message */}
          {success && (
            <div
              className="border rounded-xl p-4 flex items-start gap-3 transition-all duration-300 shadow-lg"
              style={{
                background: '#1b2d1b',
                borderColor: '#264a26',
                color: '#51cf66'
              }}
            >
              <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold mb-1">Configuración actualizada</p>
                <p className="text-xs opacity-90">{success}</p>
              </div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div
              className="border rounded-xl p-4 flex items-start gap-3 transition-all duration-300 shadow-lg"
              style={{
                background: '#2d1b1b',
                borderColor: '#4a2626',
                color: '#ff6b6b'
              }}
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold mb-1">Error</p>
                <p className="text-xs opacity-90">{error}</p>
              </div>
            </div>
          )}

          {/* Auto-Bloqueo Card */}
          <div
            className="border rounded-xl p-6 transition-all duration-300"
            style={{
              background: '#0f0f0f',
              borderColor: autoBlockEnabled ? '#3b82f6' : '#333333'
            }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-3 flex-1">
                <div
                  className="p-3 rounded-lg"
                  style={{
                    background: autoBlockEnabled ? '#1e3a8a' : '#1a1a1a',
                    border: `1px solid ${autoBlockEnabled ? '#3b82f6' : '#333333'}`
                  }}
                >
                  <DollarSign className="w-6 h-6" style={{ color: autoBlockEnabled ? '#3b82f6' : '#666666' }} />
                </div>
                <div className="flex-1">
                  <h4 className="text-base font-semibold mb-1" style={{ color: '#ffffff' }}>
                    Auto-Bloqueo por Saldo Alto
                  </h4>
                  <p className="text-xs sm:text-sm mb-3" style={{ color: '#888888' }}>
                    Bloquea automáticamente riders cuando su saldo de efectivo supera el límite configurado
                  </p>
                </div>
              </div>

              {/* Toggle Switch */}
              <Switch
                checked={autoBlockEnabled}
                onCheckedChange={handleToggleAutoBlock}
                disabled={!isAdmin || loading}
                className="flex-shrink-0"
              />
            </div>

            {/* Estado y Configuración del límite en el mismo nivel */}
            <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Caja de Estado */}
              <div
                className="p-3 rounded-lg text-sm flex items-center gap-2"
                style={{
                  background: autoBlockEnabled ? '#1e3a8a' : '#1a1a1a',
                  border: `1px solid ${autoBlockEnabled ? '#3b82f6' : '#333333'}`,
                  color: autoBlockEnabled ? '#60a5fa' : '#888888'
                }}
              >
                <div className={`w-2 h-2 rounded-full ${autoBlockEnabled ? 'animate-pulse' : ''}`} style={{ background: autoBlockEnabled ? '#3b82f6' : '#666666' }}></div>
                <span className="font-medium">
                  Estado: {autoBlockEnabled ? 'ACTIVADO' : 'DESACTIVADO'}
                </span>
              </div>

              {/* Caja de Límite - Desplegable */}
              <div
                className="p-3 rounded-lg text-sm border cursor-pointer transition-all duration-200"
                style={{
                  background: '#1a1a1a',
                  borderColor: '#333333'
                }}
                onClick={() => setIsLimitExpanded(!isLimitExpanded)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4" style={{ color: '#3b82f6' }} />
                    <span className="font-medium" style={{ color: '#ffffff' }}>
                      Límite: {cashLimit !== null ? `${cashLimit} euros` : 'Cargando...'}
                    </span>
                  </div>
                  <ChevronDown
                    className="w-4 h-4 transition-transform duration-300"
                    style={{
                      color: '#888888',
                      transform: isLimitExpanded ? 'rotate(180deg)' : 'rotate(0deg)'
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Formulario desplegable del límite */}
            <div
              style={{
                maxHeight: isLimitExpanded ? '500px' : '0px',
                opacity: isLimitExpanded ? 1 : 0,
                overflow: 'hidden',
                transition: 'max-height 0.3s ease, opacity 0.3s ease',
                marginBottom: isLimitExpanded ? '16px' : '0px'
              }}
            >
              {isAdmin ? (
                // Vista completa para ADMIN - con input editable
                <div
                  className="p-4 rounded-lg border"
                  style={{
                    background: '#1a1a1a',
                    borderColor: '#333333'
                  }}
                >
                  <label className="block text-sm font-semibold mb-3" style={{ color: '#ffffff' }}>
                    <DollarSign className="inline w-4 h-4 mr-1" />
                    Configurar Límite de Cash para Bloqueo
                  </label>

                  <div className="flex items-center gap-3 mb-3">
                    <input
                      type="number"
                      value={cashLimit}
                      onChange={handleCashLimitChange}
                      placeholder="150"
                      min="10"
                      step="10"
                      disabled={loading}
                      className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 transition-colors"
                      style={{
                        background: '#0f0f0f',
                        borderColor: '#333333',
                        color: '#ffffff',
                        outline: 'none'
                      }}
                    />
                    <span style={{ color: '#888888' }}>euros</span>
                  </div>

                  <div className="text-xs space-y-1" style={{ color: '#888888' }}>
                    <p>Riders se bloquearán cuando tengan <strong style={{ color: '#3b82f6' }}>{cashLimit || 150} euros</strong> o más en efectivo</p>
                    <p>Se desbloquearán automáticamente cuando liquiden hasta <strong style={{ color: '#51cf66' }}>{unblockThreshold || 120} euros</strong> o menos</p>
                    <p className="text-xs opacity-75">Zona de hysteresis: 20% para evitar bloqueos/desbloqueos repetitivos</p>
                  </div>
                </div>
              ) : (
                // Vista simplificada para USER - solo lectura
                <div
                  className="p-4 rounded-lg border"
                  style={{
                    background: '#1a1a1a',
                    borderColor: '#333333'
                  }}
                >
                  <label className="block text-sm font-semibold mb-3" style={{ color: '#ffffff' }}>
                    <DollarSign className="inline w-4 h-4 mr-1" />
                    Información del Límite
                  </label>

                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl font-bold" style={{ color: '#3b82f6' }}>
                      {cashLimit || 150}
                    </span>
                    <span style={{ color: '#888888' }}>euros (límite de bloqueo)</span>
                  </div>

                  <div className="text-xs space-y-1" style={{ color: '#888888' }}>
                    <p>Umbral de desbloqueo: <strong style={{ color: '#51cf66' }}>{unblockThreshold || 120} euros</strong></p>
                  </div>
                </div>
              )}
            </div>

            {/* Info adicional - solo visible cuando está activado */}
            {autoBlockEnabled && (
              <div
                className="mb-4 p-3 rounded-lg text-xs flex items-start gap-2"
                style={{
                  background: '#1e3a8a',
                  border: '1px solid #3b82f6',
                  color: '#60a5fa'
                }}
              >
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium mb-1">Cómo funciona:</p>
                  <ul className="space-y-1 opacity-90">
                    <li>El sistema verifica automáticamente el saldo cada 30 segundos</li>
                    <li>Bloqueos manuales tienen prioridad sobre auto-bloqueos</li>
                    <li>Los riders bloqueados manualmente NO se desbloquean automáticamente</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Mensaje informativo cuando está desactivado */}
            {!autoBlockEnabled && (
              <div
                className="mb-4 p-3 rounded-lg text-xs"
                style={{
                  background: '#1a1a1a',
                  border: '1px solid #333333',
                  color: '#888888'
                }}
              >
                <p>El auto-bloqueo está desactivado. Los riders NO se bloquearán automáticamente por saldo alto.</p>
              </div>
            )}

            {/* Botón para ver riders bloqueados - SIEMPRE VISIBLE */}
            <div className="mb-4">
              <button
                onClick={handleViewBlockedRiders}
                disabled={loadingRiders}
                className="w-full px-4 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2"
                style={{
                  background: showBlockedRiders ? '#422006' : '#1e3a8a',
                  color: showBlockedRiders ? '#fbbf24' : '#60a5fa',
                  border: `1px solid ${showBlockedRiders ? '#78350f' : '#3b82f6'}`,
                  cursor: loadingRiders ? 'not-allowed' : 'pointer',
                  opacity: loadingRiders ? 0.7 : 1
                }}
              >
                {loadingRiders ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Cargando...
                  </>
                ) : (
                  <>
                    <Users className="w-5 h-5" />
                    {showBlockedRiders ? 'Ocultar Riders Bloqueados' : 'Ver Riders Bloqueados por Saldo Alto'}
                  </>
                )}
              </button>
            </div>

            {/* Lista de riders bloqueados */}
            {showBlockedRiders && (
              <div
                className="mb-4 p-4 rounded-lg border"
                style={{
                  background: '#1a1a1a',
                  borderColor: '#3b82f6',
                  maxHeight: '400px',
                  overflowY: 'auto'
                }}
              >
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: '#ffffff' }}>
                  <Users className="w-4 h-4" style={{ color: '#3b82f6' }} />
                  Riders Bloqueados Automáticamente ({blockedRiders.length})
                </h4>

                {blockedRiders.length === 0 ? (
                  <p className="text-xs" style={{ color: '#888888' }}>
                    No hay riders bloqueados automáticamente en este momento.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {blockedRiders.map((rider, index) => {
                      const isSelected = selectedRider === rider.employeeId;

                      return (
                        <div key={index} className="space-y-2">
                          <div
                            className="p-3 rounded-lg border cursor-pointer transition-all duration-200"
                            style={{
                              background: isSelected ? '#1e3a8a' : '#0f0f0f',
                              borderColor: isSelected ? '#3b82f6' : '#333333'
                            }}
                            onClick={() => handleRiderClick(rider)}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-semibold" style={{ color: '#ffffff' }}>
                                {rider.employeeName || rider.employeeId}
                              </span>
                              <span className="text-xs px-2 py-1 rounded" style={{ background: '#dc2626', color: '#ffffff' }}>
                                BLOQUEADO
                              </span>
                            </div>
                            <div className="text-xs space-y-1" style={{ color: '#888888' }}>
                              <p>ID: {rider.employeeId}</p>
                              <p>Saldo actual: <strong style={{ color: '#dc2626' }}>{rider.lastBalance} €</strong></p>
                              {rider.blockedAt && (
                                <p>Bloqueado: {new Date(rider.blockedAt).toLocaleString('es-ES')}</p>
                              )}
                            </div>
                            {isSelected && (
                              <div className="mt-2 text-xs" style={{ color: '#60a5fa' }}>
                                {loadingRiderDetail ? 'Cargando detalle...' : 'Click para ocultar detalle'}
                              </div>
                            )}
                          </div>

                          {/* Detalle del rider seleccionado */}
                          {isSelected && riderDetail && (
                            <div
                              className="p-3 rounded-lg border ml-4"
                              style={{
                                background: '#0f0f0f',
                                borderColor: '#3b82f6'
                              }}
                            >
                              <h5 className="text-sm font-semibold mb-2" style={{ color: '#60a5fa' }}>
                                Detalle del Estado
                              </h5>
                              <div className="text-xs space-y-1" style={{ color: '#888888' }}>
                                <p>
                                  <strong>Auto-bloqueado:</strong>{' '}
                                  <span style={{ color: riderDetail.isAutoBlocked ? '#dc2626' : '#51cf66' }}>
                                    {riderDetail.isAutoBlocked ? 'Sí' : 'No'}
                                  </span>
                                </p>
                                <p>
                                  <strong>Bloqueado manual:</strong>{' '}
                                  <span style={{ color: riderDetail.isManualBlocked ? '#dc2626' : '#51cf66' }}>
                                    {riderDetail.isManualBlocked ? 'Sí' : 'No'}
                                  </span>
                                </p>
                                <p>
                                  <strong>Último saldo:</strong>{' '}
                                  <span style={{ color: '#ffffff' }}>{riderDetail.lastBalance} €</span>
                                </p>
                                {riderDetail.blockedAt && (
                                  <p>
                                    <strong>Bloqueado en:</strong>{' '}
                                    {new Date(riderDetail.blockedAt).toLocaleString('es-ES')}
                                  </p>
                                )}
                                {riderDetail.lastCheckedAt && (
                                  <p>
                                    <strong>Última verificación:</strong>{' '}
                                    {new Date(riderDetail.lastCheckedAt).toLocaleString('es-ES')}
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer - Action buttons */}
      <div className="p-4 sm:p-6 border-t" style={{ borderColor: '#333333', background: '#0f0f0f' }}>
        <div className="max-w-4xl mx-auto">
          {/* Changes indicator */}
          {hasChanges && !loading && (
            <div
              className="mb-4 p-3 rounded-lg text-sm flex items-center gap-2"
              style={{
                background: '#422006',
                border: '1px solid #78350f',
                color: '#fbbf24'
              }}
            >
              <AlertCircle className="w-4 h-4" />
              <span>Tienes cambios sin guardar</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-end">
            <button
              onClick={onClose}
              disabled={loading}
              className="px-6 py-3 rounded-xl font-semibold transition-all duration-200 border-2"
              style={{
                background: '#1a1a1a',
                color: '#cccccc',
                borderColor: '#333333',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.5 : 1
              }}
            >
              Cancelar
            </button>

            <button
              onClick={handleSave}
              disabled={loading || !hasChanges || !isAdmin}
              className="px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-lg"
              style={{
                background: (loading || !hasChanges || !isAdmin) ? '#666666' : '#3b82f6',
                color: (loading || !hasChanges || !isAdmin) ? '#cccccc' : '#ffffff',
                cursor: (loading || !hasChanges || !isAdmin) ? 'not-allowed' : 'pointer',
                border: 'none'
              }}
              title={!isAdmin ? 'Solo administradores pueden guardar cambios' : ''}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Guardando...
                </>
              ) : !isAdmin ? (
                <>
                  <Shield className="w-5 h-5" />
                  Solo Administradores
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Guardar Cambios
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServicesConfiguration;
