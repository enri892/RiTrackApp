/**
 * User City Assignment Modal
 * Modal component for TENANT_ADMIN to assign cities to users
 * Similar to CitiesConfiguration but for assigning cities to individual users
 *
 * @version 2.2.0
 * @since 2025-11-19
 */

import { useState, useEffect, useMemo } from 'react';
import { MapPin, Save, RefreshCw, AlertCircle, CheckCircle, X, Search, Check } from 'lucide-react';
import { assignCitiesToUser } from '../services/userCityService';
import { getTenantSettings } from '../services/tenantService';
import { ALL_GLOVO_CITIES_RAW } from '../utils/glovoCities';

const UserCityAssignmentModal = ({ user, isOpen, onClose, onSuccess }) => {
  // State
  const [cityIds, setCityIds] = useState([]);
  const [availableCities, setAvailableCities] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingCities, setLoadingCities] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  /**
   * Load active cities from tenant configuration
   */
  useEffect(() => {
    const loadActiveCities = async () => {
      try {
        setLoadingCities(true);
        const settings = await getTenantSettings();
        const activeCityIds = settings.activeCityIds || [];

        // Map active city IDs to city data
        const citiesData = activeCityIds
          .map(cityId => {
            const cityData = ALL_GLOVO_CITIES_RAW[cityId];
            if (cityData) {
              return {
                id: cityData.id,
                name: cityData.name,
                code: cityData.code || 'N/A',
                country_code: cityData.region || 'ES'
              };
            }
            return null;
          })
          .filter(Boolean);

        setAvailableCities(citiesData);
      } catch (err) {
        console.error('Error loading active cities:', err);
        setError('Error cargando ciudades disponibles');
      } finally {
        setLoadingCities(false);
      }
    };

    if (isOpen) {
      loadActiveCities();
    }
  }, [isOpen]);

  /**
   * Initialize with user's current cities
   */
  useEffect(() => {
    if (user && user.assignedCityIds) {
      setCityIds([...user.assignedCityIds]);
    }
  }, [user]);

  if (!isOpen) return null;

  /**
   * Toggle city selection
   */
  const toggleCity = (cityId) => {
    setCityIds(prev => {
      if (prev.includes(cityId)) {
        return prev.filter(id => id !== cityId);
      }
      return [...prev, cityId];
    });
  };

  /**
   * Remove city from selection
   */
  const removeCity = (cityId) => {
    setCityIds(prev => prev.filter(id => id !== cityId));
  };

  /**
   * Save city assignments
   */
  const handleSave = async () => {
    if (cityIds.length === 0) {
      setError('Debes asignar al menos una ciudad o déjalas todas sin seleccionar para que vea todas');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      await assignCitiesToUser(user.userId, cityIds);

      setSuccess(true);

      // Close modal after short delay
      setTimeout(() => {
        onSuccess();
      }, 1000);
    } catch (err) {
      console.error('❌ Error assigning cities:', err);
      setError(err.message || 'Error asignando ciudades');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle modal close
   */
  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  // Filter cities by search query
  const filteredCities = useMemo(() => {
    if (!availableCities) return [];

    return availableCities.filter(city => {
      const cityName = city?.name || '';
      const countryCode = city?.country_code || '';

      const matchesSearch = cityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           countryCode.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [availableCities, searchQuery]);

  // Get selected cities data for badges
  const selectedCitiesData = useMemo(() => {
    return cityIds
      .map(cityId => availableCities.find(city => city.id === cityId))
      .filter(Boolean);
  }, [cityIds, availableCities]);

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      zIndex: 10000  // Mayor que ConfigurationModal (9999)
    }}>
      {/* Overlay */}
      <div
        onClick={handleClose}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(4px)'
        }}
      />

      {/* Modal Content */}
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: '700px',
        background: '#1a1a1a',
        borderRadius: '8px',
        border: '1px solid #333333',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.7)',
        maxHeight: '90vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #333333',
          background: '#1a1a1a'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <MapPin style={{ width: '20px', height: '20px', color: '#3b82f6' }} />
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', color: '#ffffff' }}>
              Asignar Ciudades a Usuario
            </h3>
          </div>
          <p style={{ margin: 0, fontSize: '13px', color: '#888888' }}>
            Usuario ID: <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#e0e0e0' }}>{user?.userId}</span>
            {user?.userEmail && (
              <span style={{ marginLeft: '8px', color: '#888888' }}>({user.userEmail})</span>
            )}
          </p>
        </div>

        {/* Selected Cities Badges */}
        {cityIds.length > 0 && (
          <div style={{
            padding: '16px 24px',
            borderBottom: '1px solid #333333',
            background: '#0f0f0f'
          }}>
            <p style={{
              margin: '0 0 12px 0',
              fontSize: '11px',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              color: '#888888'
            }}>
              Ciudades Seleccionadas ({cityIds.length})
            </p>
            <div style={{
              display: 'flex',
              gap: '8px',
              overflowX: 'auto',
              paddingBottom: '8px'
            }}>
              {selectedCitiesData.map((city) => (
                <div
                  key={city.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 12px',
                    background: '#3b82f6',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: '500',
                    color: '#ffffff',
                    whiteSpace: 'nowrap',
                    flexShrink: 0
                  }}
                >
                  <MapPin style={{ width: '14px', height: '14px' }} />
                  {city.name}
                  <button
                    onClick={() => removeCity(city.id)}
                    style={{
                      marginLeft: '4px',
                      padding: '2px',
                      background: 'transparent',
                      border: 'none',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0, 0, 0, 0.2)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    title="Quitar ciudad"
                  >
                    <X style={{ width: '14px', height: '14px', color: '#ffffff' }} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Body */}
        <div style={{
          padding: '24px',
          overflowY: 'auto',
          flex: 1
        }}>
          {/* Loading State */}
          {loadingCities && (
            <div style={{ textAlign: 'center', padding: '48px' }}>
              <RefreshCw style={{ width: '32px', height: '32px', color: '#3b82f6', margin: '0 auto 16px' }} className="animate-spin" />
              <p style={{ color: '#888888', margin: 0 }}>Cargando ciudades disponibles...</p>
            </div>
          )}

          {/* Content */}
          {!loadingCities && (
            <>
              {/* Error Message */}
              {error && (
                <div style={{
                  padding: '12px',
                  marginBottom: '20px',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'start',
                  gap: '10px'
                }}>
                  <AlertCircle style={{ width: '16px', height: '16px', color: '#ef4444', flexShrink: 0, marginTop: '2px' }} />
                  <span style={{ fontSize: '13px', color: '#ef4444' }}>{error}</span>
                </div>
              )}

              {/* Success Message */}
              {success && (
                <div style={{
                  padding: '12px',
                  marginBottom: '20px',
                  background: 'rgba(34, 197, 94, 0.1)',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'start',
                  gap: '10px'
                }}>
                  <CheckCircle style={{ width: '16px', height: '16px', color: '#22c55e', flexShrink: 0, marginTop: '2px' }} />
                  <span style={{ fontSize: '13px', color: '#22c55e' }}>Ciudades asignadas correctamente</span>
                </div>
              )}

              {/* Search Input */}
              <div style={{ position: 'relative', marginBottom: '20px' }}>
                <Search style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '18px',
                  height: '18px',
                  color: '#888888'
                }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar ciudad..."
                  style={{
                    width: '100%',
                    paddingLeft: '40px',
                    paddingRight: '12px',
                    paddingTop: '10px',
                    paddingBottom: '10px',
                    background: '#0f0f0f',
                    border: '1px solid #333333',
                    borderRadius: '6px',
                    color: '#e0e0e0',
                    fontSize: '13px',
                    outline: 'none',
                    transition: 'all 0.2s'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#3b82f6';
                    e.target.style.background = '#262626';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#333333';
                    e.target.style.background = '#0f0f0f';
                  }}
                />
              </div>

              {/* Cities List */}
              <div style={{
                maxHeight: '350px',
                overflowY: 'auto',
                borderRadius: '6px',
                border: '1px solid #333333',
                background: '#0f0f0f'
              }}>
                {filteredCities.length === 0 ? (
                  <div style={{ padding: '48px', textAlign: 'center' }}>
                    <MapPin style={{ width: '48px', height: '48px', color: '#444444', margin: '0 auto 16px' }} />
                    <p style={{ margin: 0, fontSize: '13px', color: '#888888' }}>
                      {availableCities.length === 0 ? 'No hay ciudades activas configuradas en el tenant' : 'No se encontraron ciudades'}
                    </p>
                    {searchQuery && (
                      <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: '#666666' }}>
                        Intenta con otro término de búsqueda
                      </p>
                    )}
                  </div>
                ) : (
                  <div style={{ padding: '12px' }}>
                    {filteredCities.map(city => {
                      const isSelected = cityIds.includes(city.id);
                      return (
                        <label
                          key={city.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px',
                            marginBottom: '8px',
                            borderRadius: '6px',
                            border: '1px solid',
                            borderColor: isSelected ? '#3b82f6' : '#333333',
                            background: isSelected ? '#262626' : '#1a1a1a',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => {
                            if (!isSelected) {
                              e.currentTarget.style.background = '#262626';
                              e.currentTarget.style.borderColor = '#444444';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!isSelected) {
                              e.currentTarget.style.background = '#1a1a1a';
                              e.currentTarget.style.borderColor = '#333333';
                            }
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleCity(city.id)}
                            style={{
                              width: '18px',
                              height: '18px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              accentColor: '#3b82f6',
                              flexShrink: 0
                            }}
                          />
                          <MapPin
                            style={{
                              width: '18px',
                              height: '18px',
                              color: isSelected ? '#3b82f6' : '#666666',
                              flexShrink: 0
                            }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{
                              margin: 0,
                              fontSize: '14px',
                              fontWeight: '600',
                              color: isSelected ? '#ffffff' : '#cccccc',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}>
                              {city.name}
                            </p>
                            <p style={{
                              margin: 0,
                              fontSize: '11px',
                              color: '#666666',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}>
                              ID: {city.id} • Código: {city.code} • Provincia: {city.country_code}
                            </p>
                          </div>
                          {isSelected && (
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              background: '#3b82f6',
                              flexShrink: 0
                            }}>
                              <Check style={{ width: '16px', height: '16px', color: '#ffffff' }} />
                            </div>
                          )}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Info Box */}
              <div style={{
                marginTop: '20px',
                padding: '12px',
                background: 'rgba(59, 130, 246, 0.1)',
                border: '1px solid rgba(59, 130, 246, 0.2)',
                borderRadius: '6px',
                fontSize: '12px'
              }}>
                <p style={{ margin: '0 0 6px 0', fontWeight: '600', color: '#60a5fa' }}>
                  ℹ️ Información
                </p>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#93c5fd', lineHeight: '1.6' }}>
                  <li>Selecciona las ciudades que el usuario podrá ver</li>
                  <li>Si no asignas ninguna ciudad, verá todas las ciudades del tenant</li>
                  <li>Los cambios se aplican inmediatamente en búsquedas y filtros</li>
                </ul>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid #333333',
          background: '#1a1a1a',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '12px'
        }}>
          <button
            onClick={handleClose}
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: 'transparent',
              border: '1px solid #444444',
              borderRadius: '6px',
              color: '#e0e0e0',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '13px',
              fontWeight: '500',
              opacity: loading ? 0.5 : 1,
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => !loading && (e.currentTarget.style.background = '#333333')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={loading || loadingCities}
            style={{
              padding: '10px 20px',
              background: !loading && !loadingCities ? '#3b82f6' : '#1a1a1a',
              border: '1px solid #444444',
              borderRadius: '6px',
              color: !loading && !loadingCities ? '#ffffff' : '#666666',
              cursor: !loading && !loadingCities ? 'pointer' : 'not-allowed',
              fontSize: '13px',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => !loading && !loadingCities && (e.currentTarget.style.background = '#2563eb')}
            onMouseLeave={(e) => (e.currentTarget.style.background = !loading && !loadingCities ? '#3b82f6' : '#1a1a1a')}
          >
            {loading ? (
              <>
                <RefreshCw style={{ width: '16px', height: '16px' }} className="animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save style={{ width: '16px', height: '16px' }} />
                Guardar Asignación
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserCityAssignmentModal;
