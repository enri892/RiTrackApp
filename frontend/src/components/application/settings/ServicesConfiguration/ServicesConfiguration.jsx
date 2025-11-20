import { useState, useEffect } from 'react';
import { Shield, DollarSign, Loader2, Save, AlertCircle, CheckCircle2, Info, ChevronDown, Users, MapPin } from 'lucide-react';
import { Switch } from '../../../ui/switch';
import { getAllCityConfigs, updateCityConfig, getBlockedRiders, getRiderBlockStatus } from '../../../../services/autoBlockService';
import { handleApiError } from '../../../../utils/errorHandler';
import { isTenantAdmin, getCurrentUser } from '../../../../utils/auth';
import { useTenantCities } from '../../../../hooks/useTenantCities';

/**
 * ServicesConfiguration - Componente para configurar servicios automáticos
 * Incluye auto-bloqueo por saldo alto POR CIUDAD
 */
const ServicesConfiguration = ({ onClose }) => {
  const [loading, setLoading] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Hook de ciudades del tenant
  const { tenantCities, loadingCities } = useTenantCities();

  // Estado de configuraciones por ciudad
  // { cityId: { enabled: boolean, cashLimit: number, unblockThreshold: number, hasChanges: boolean } }
  const [cityConfigs, setCityConfigs] = useState({});
  const [expandedCities, setExpandedCities] = useState({});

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
    if (!loadingCities && tenantCities.length > 0) {
      loadConfiguration();
    }
  }, [loadingCities, tenantCities]);

  const loadConfiguration = async () => {
    try {
      setLoadingInitial(true);
      setError(null);

      // Obtener todas las configs por ciudad del backend
      const response = await getAllCityConfigs();
      const backendConfigs = response.configs || [];

      // Crear mapa de configs por cityId
      const configMap = {};

      // Para cada ciudad activa del tenant
      tenantCities.forEach(city => {
        // Buscar si existe config en el backend
        const backendConfig = backendConfigs.find(c => c.cityId === city.id);

        if (backendConfig) {
          // Existe config en BD
          configMap[city.id] = {
            enabled: backendConfig.enabled,
            cashLimit: backendConfig.cashLimit || 150,
            unblockThreshold: backendConfig.unblockThreshold || 120,
            hasChanges: false,
            id: backendConfig.id
          };
        } else {
          // No existe config → valores por defecto
          configMap[city.id] = {
            enabled: false,
            cashLimit: 150,
            unblockThreshold: 120,
            hasChanges: false,
            id: null
          };
        }
      });

      setCityConfigs(configMap);
      setLoadingInitial(false);
    } catch (err) {
      const errorMessage = await handleApiError(err);
      setError(errorMessage);
      setLoadingInitial(false);
    }
  };

  const handleToggleCity = (cityId, newValue) => {
    if (!isAdmin) {
      setError('Solo administradores pueden modificar esta configuración');
      return;
    }

    setCityConfigs(prev => ({
      ...prev,
      [cityId]: {
        ...prev[cityId],
        enabled: newValue,
        hasChanges: true
      }
    }));
  };

  const handleCashLimitChange = (cityId, value) => {
    if (!isAdmin) {
      return;
    }

    const numValue = parseFloat(value);
    if (numValue > 0) {
      setCityConfigs(prev => ({
        ...prev,
        [cityId]: {
          ...prev[cityId],
          cashLimit: numValue,
          unblockThreshold: parseFloat((numValue * 0.8).toFixed(2)),
          hasChanges: true
        }
      }));
    }
  };

  const toggleCityExpanded = (cityId) => {
    setExpandedCities(prev => ({
      ...prev,
      [cityId]: !prev[cityId]
    }));
  };

  const handleSaveCity = async (cityId, cityName) => {
    if (!isAdmin) {
      setError('Solo administradores pueden guardar cambios');
      return;
    }

    const config = cityConfigs[cityId];
    if (!config) return;

    if (config.cashLimit <= 0) {
      setError(`${cityName}: El límite de cash debe ser mayor a 0`);
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await updateCityConfig(cityId, config.enabled, config.cashLimit);

      setSuccess(
        config.enabled
          ? `${cityName}: Auto-bloqueo ACTIVADO con límite de ${config.cashLimit}€`
          : `${cityName}: Auto-bloqueo DESACTIVADO`
      );

      // Actualizar estado para quitar el indicador de cambios
      setCityConfigs(prev => ({
        ...prev,
        [cityId]: {
          ...prev[cityId],
          hasChanges: false
        }
      }));

      // Auto-cerrar el success después de 3 segundos
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage = await handleApiError(err);
      setError(`${cityName}: ${errorMessage}`);
    } finally {
      setLoading(false);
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

  // Verificar si hay cambios sin guardar en alguna ciudad
  const hasAnyChanges = Object.values(cityConfigs).some(config => config.hasChanges);

  if (loadingInitial || loadingCities) {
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
            Auto-Bloqueo por Ciudad
          </h3>
        </div>
        <p className="text-xs sm:text-sm" style={{ color: '#888888' }}>
          Configura el auto-bloqueo por saldo alto de forma independiente para cada ciudad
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
                <>Administrador - Puedes modificar la configuración por ciudad</>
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

          {/* Info general */}
          <div
            className="p-4 rounded-lg text-xs flex items-start gap-2"
            style={{
              background: '#1e3a8a',
              border: '1px solid #3b82f6',
              color: '#60a5fa'
            }}
          >
            <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium mb-1">Configuración personalizada por ciudad:</p>
              <ul className="space-y-1 opacity-90">
                <li>Cada ciudad puede tener su propio límite de cash y estar habilitada/deshabilitada independientemente</li>
                <li>El sistema verifica automáticamente el saldo cada 30 segundos por ciudad</li>
                <li>Bloqueos manuales tienen prioridad sobre auto-bloqueos</li>
              </ul>
            </div>
          </div>

          {/* Lista de ciudades */}
          {tenantCities.length === 0 ? (
            <div
              className="p-6 rounded-lg border text-center"
              style={{
                background: '#1a1a1a',
                borderColor: '#333333',
                color: '#888888'
              }}
            >
              <MapPin className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No hay ciudades configuradas para este tenant</p>
            </div>
          ) : (
            <div className="space-y-4">
              {tenantCities.map(city => {
                const config = cityConfigs[city.id];
                if (!config) return null;

                const isExpanded = expandedCities[city.id];
                const hasChanges = config.hasChanges;

                return (
                  <div
                    key={city.id}
                    className="border rounded-xl p-5 transition-all duration-300"
                    style={{
                      background: '#0f0f0f',
                      borderColor: config.enabled ? '#3b82f6' : '#333333'
                    }}
                  >
                    {/* Header de la ciudad */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3 flex-1">
                        <div
                          className="p-2 rounded-lg"
                          style={{
                            background: config.enabled ? '#1e3a8a' : '#1a1a1a',
                            border: `1px solid ${config.enabled ? '#3b82f6' : '#333333'}`
                          }}
                        >
                          <MapPin className="w-5 h-5" style={{ color: config.enabled ? '#3b82f6' : '#666666' }} />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-base font-semibold mb-1" style={{ color: '#ffffff' }}>
                            {city.name}
                          </h4>
                          <p className="text-xs" style={{ color: '#888888' }}>
                            ID: {city.id} • {city.code || 'N/A'}
                          </p>
                        </div>
                      </div>

                      {/* Toggle Switch */}
                      <Switch
                        checked={config.enabled}
                        onCheckedChange={(value) => handleToggleCity(city.id, value)}
                        disabled={!isAdmin || loading}
                        className="flex-shrink-0"
                      />
                    </div>

                    {/* Estado y límite */}
                    <div className="mb-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* Estado */}
                      <div
                        className="p-2 rounded-lg text-sm flex items-center gap-2"
                        style={{
                          background: config.enabled ? '#1e3a8a' : '#1a1a1a',
                          border: `1px solid ${config.enabled ? '#3b82f6' : '#333333'}`,
                          color: config.enabled ? '#60a5fa' : '#888888'
                        }}
                      >
                        <div
                          className={`w-2 h-2 rounded-full ${config.enabled ? 'animate-pulse' : ''}`}
                          style={{ background: config.enabled ? '#3b82f6' : '#666666' }}
                        ></div>
                        <span className="font-medium text-xs">
                          {config.enabled ? 'ACTIVADO' : 'DESACTIVADO'}
                        </span>
                      </div>

                      {/* Límite desplegable */}
                      <div
                        className="p-2 rounded-lg text-sm border cursor-pointer transition-all duration-200"
                        style={{
                          background: '#1a1a1a',
                          borderColor: '#333333'
                        }}
                        onClick={() => toggleCityExpanded(city.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4" style={{ color: '#3b82f6' }} />
                            <span className="font-medium text-xs" style={{ color: '#ffffff' }}>
                              Límite: {config.cashLimit}€
                            </span>
                          </div>
                          <ChevronDown
                            className="w-4 h-4 transition-transform duration-300"
                            style={{
                              color: '#888888',
                              transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)'
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Formulario desplegable */}
                    <div
                      style={{
                        maxHeight: isExpanded ? '400px' : '0px',
                        opacity: isExpanded ? 1 : 0,
                        overflow: 'hidden',
                        transition: 'max-height 0.3s ease, opacity 0.3s ease',
                        marginBottom: isExpanded ? '12px' : '0px'
                      }}
                    >
                      <div
                        className="p-4 rounded-lg border"
                        style={{
                          background: '#1a1a1a',
                          borderColor: '#333333'
                        }}
                      >
                        <label className="block text-sm font-semibold mb-3" style={{ color: '#ffffff' }}>
                          <DollarSign className="inline w-4 h-4 mr-1" />
                          Configurar Límite de Cash
                        </label>

                        {isAdmin ? (
                          <>
                            <div className="flex items-center gap-3 mb-3">
                              <input
                                type="number"
                                value={config.cashLimit}
                                onChange={(e) => handleCashLimitChange(city.id, e.target.value)}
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
                              <p>Bloqueo: <strong style={{ color: '#3b82f6' }}>{config.cashLimit}€</strong> o más</p>
                              <p>Desbloqueo: <strong style={{ color: '#51cf66' }}>{config.unblockThreshold}€</strong> o menos</p>
                              <p className="opacity-75">Hysteresis: 20%</p>
                            </div>
                          </>
                        ) : (
                          <div className="text-xs space-y-1" style={{ color: '#888888' }}>
                            <p>Límite de bloqueo: <strong style={{ color: '#3b82f6' }}>{config.cashLimit}€</strong></p>
                            <p>Umbral de desbloqueo: <strong style={{ color: '#51cf66' }}>{config.unblockThreshold}€</strong></p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Botón de guardar individual */}
                    {hasChanges && isAdmin && (
                      <button
                        onClick={() => handleSaveCity(city.id, city.name)}
                        disabled={loading}
                        className="w-full px-4 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 text-sm"
                        style={{
                          background: loading ? '#666666' : '#3b82f6',
                          color: '#ffffff',
                          cursor: loading ? 'not-allowed' : 'pointer',
                          border: 'none'
                        }}
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Guardando...
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4" />
                            Guardar {city.name}
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Riders bloqueados */}
          <div className="border-t pt-6" style={{ borderColor: '#333333' }}>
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
                  {showBlockedRiders ? 'Ocultar Riders Bloqueados' : 'Ver Riders Bloqueados'}
                </>
              )}
            </button>

            {/* Lista de riders bloqueados */}
            {showBlockedRiders && (
              <div
                className="mt-4 p-4 rounded-lg border"
                style={{
                  background: '#1a1a1a',
                  borderColor: '#3b82f6',
                  maxHeight: '400px',
                  overflowY: 'auto'
                }}
              >
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: '#ffffff' }}>
                  <Users className="w-4 h-4" style={{ color: '#3b82f6' }} />
                  Riders Bloqueados ({blockedRiders.length})
                </h4>

                {blockedRiders.length === 0 ? (
                  <p className="text-xs" style={{ color: '#888888' }}>
                    No hay riders bloqueados automáticamente.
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
                              <p>Saldo: <strong style={{ color: '#dc2626' }}>{rider.lastBalance}€</strong></p>
                            </div>
                          </div>

                          {isSelected && riderDetail && (
                            <div
                              className="p-3 rounded-lg border ml-4"
                              style={{
                                background: '#0f0f0f',
                                borderColor: '#3b82f6'
                              }}
                            >
                              <h5 className="text-sm font-semibold mb-2" style={{ color: '#60a5fa' }}>
                                Detalle
                              </h5>
                              <div className="text-xs space-y-1" style={{ color: '#888888' }}>
                                <p>Auto-bloqueado: <span style={{ color: riderDetail.isAutoBlocked ? '#dc2626' : '#51cf66' }}>
                                  {riderDetail.isAutoBlocked ? 'Sí' : 'No'}
                                </span></p>
                                <p>Bloqueo manual: <span style={{ color: riderDetail.isManualBlocked ? '#dc2626' : '#51cf66' }}>
                                  {riderDetail.isManualBlocked ? 'Sí' : 'No'}
                                </span></p>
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

      {/* Footer */}
      <div className="p-4 sm:p-6 border-t" style={{ borderColor: '#333333', background: '#0f0f0f' }}>
        <div className="max-w-4xl mx-auto">
          {hasAnyChanges && !loading && (
            <div
              className="mb-4 p-3 rounded-lg text-sm flex items-center gap-2"
              style={{
                background: '#422006',
                border: '1px solid #78350f',
                color: '#fbbf24'
              }}
            >
              <AlertCircle className="w-4 h-4" />
              <span>Hay ciudades con cambios sin guardar. Guarda cada ciudad individualmente.</span>
            </div>
          )}

          <div className="flex justify-end">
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
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServicesConfiguration;
