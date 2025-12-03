import { useState, useEffect, useMemo } from 'react';
import { Search, Check, MapPin, Globe, Loader2, Save, AlertCircle, CheckCircle2, X, Shield } from 'lucide-react';
import { handleApiError } from '../../../../utils/errorHandler';
import { getTenantSettings, updateTenantSettings, cacheActiveCities } from '../../../../services/tenantService';
import { ALL_GLOVO_CITIES_RAW } from '../../../../utils/glovoCities';
import { isTenantAdmin, getCurrentUser } from '../../../../utils/auth';

/**
 * CitiesConfiguration - Componente para modificar ciudades activas
 * Utiliza el nuevo endpoint REST PATCH /api/v1/tenant/settings
 * Paleta de colores: Negro mate (#1a1a1a, #0f0f0f) y grises (#333333, #444444, #888888)
 *
 * CONTROL DE ROLES:
 * - Todos los usuarios pueden VER la configuración
 * - Solo TENANT_ADMIN puede MODIFICAR las ciudades
 */
const CitiesConfiguration = ({ onClose }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [availableCities, setAvailableCities] = useState([]);
  const [selectedCities, setSelectedCities] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [initialCities, setInitialCities] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [showLimitModal, setShowLimitModal] = useState(false);

  // Verificar si el usuario es TENANT_ADMIN
  const isAdmin = isTenantAdmin();
  const currentUser = getCurrentUser();

  // Cargar ciudades disponibles y configuración actual
  useEffect(() => {
    loadConfiguration();
  }, []);

  const loadConfiguration = async () => {
    try {
      setLoadingInitial(true);
      setError(null);
      // Obtener la configuración actual usando el nuevo endpoint REST
      const settings = await getTenantSettings();
      // Obtener ciudades disponibles desde el archivo local
      const citiesArray = Object.values(ALL_GLOVO_CITIES_RAW).map(city => ({
        id: city.id,
        name: city.name,
        code: city.code || 'N/A',
        country_code: city.region || 'ES'
      }));

      setAvailableCities(citiesArray);

      // Establecer las ciudades activas actuales
      const activeCityIds = settings.activeCityIds || [];
      setSelectedCities(activeCityIds);
      setInitialCities(activeCityIds);
      setLoadingInitial(false);
    } catch (err) {
      const errorMessage = await handleApiError(err);
      setError(errorMessage);
      setLoadingInitial(false);
    }
  };

  const toggleCity = (cityId) => {
    setSelectedCities(prev => {
      if (prev.includes(cityId)) {
        return prev.filter(id => id !== cityId);
      }

      if (prev.length >= 10) {
        setShowLimitModal(true);
        return prev;
      }

      return [...prev, cityId];
    });
  };

  const removeCity = (cityId) => {
    setSelectedCities(prev => prev.filter(id => id !== cityId));
  };

  const handleSave = async () => {
    if (selectedCities.length === 0) {
      setError('Debes seleccionar al menos una ciudad');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Usar el nuevo endpoint REST PATCH - solo enviamos las ciudades
      await updateTenantSettings({
        activeCityIds: selectedCities
      });
      // Actualizar el cache de ciudades activas
      cacheActiveCities(selectedCities);

      // Disparar evento personalizado para notificar a otros componentes
      window.dispatchEvent(new CustomEvent('tenantCitiesUpdated', {
        detail: { cityIds: selectedCities }
      }));
      setSuccess('Ciudades actualizadas correctamente. Los cambios se aplicarán inmediatamente.');
      setInitialCities(selectedCities);

      // Cerrar el modal después de 1.5 segundos
      setTimeout(() => {
        onClose();
        // Ya no necesitamos recargar la página completa
        // El cache se ha actualizado y los componentes lo usarán
      }, 1500);

    } catch (err) {
      const errorMessage = await handleApiError(err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Filtrar ciudades por búsqueda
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

  // Verificar si hay cambios sin guardar
  const hasChanges = JSON.stringify(selectedCities.sort()) !== JSON.stringify(initialCities.sort());

  // Obtener nombres de ciudades seleccionadas con IDs
  const selectedCitiesData = useMemo(() => {
    return selectedCities
      .map(cityId => availableCities.find(city => city.id === cityId))
      .filter(Boolean);
  }, [selectedCities, availableCities]);

  if (loadingInitial) {
    return (
      <div className="flex items-center justify-center h-full" style={{ background: '#1a1a1a' }}>
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" style={{ color: '#3b82f6' }} />
          <p style={{ color: '#cccccc' }}>
            Cargando configuración...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col" style={{ background: '#1a1a1a' }}>
        {/* Header Section */}
        <div className="p-4 sm:p-6 border-b" style={{ borderColor: '#333333', background: '#1a1a1a' }}>
        <div className="flex items-center gap-3 mb-2">
          <MapPin className="w-5 h-5 sm:w-6 sm:h-6" style={{ color: '#3b82f6' }} />
          <h3 className="text-lg sm:text-xl font-bold" style={{ color: '#ffffff' }}>
            Configurar Ciudades Activas
          </h3>
        </div>
        <p className="text-xs sm:text-sm" style={{ color: '#888888' }}>
          Selecciona las ciudades que deseas monitorear (máximo 10 ciudades)
        </p>

        {/* Banner de rol del usuario */}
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

        {/* Mensaje de advertencia para consultar con supervisor (solo para admins) */}
        {isAdmin && (
          <div
            className="mt-3 p-3 rounded-lg text-xs sm:text-sm flex items-start gap-2"
            style={{
              background: '#422006',
              border: '1px solid #78350f',
              color: '#fbbf24'
            }}
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span className="font-medium">
              Por favor, consultar con un supervisor antes de realizar cambios en las ciudades activas
            </span>
          </div>
        )}
      </div>

      {/* Ciudades Seleccionadas - Badges Horizontales con botón X */}
      {selectedCities.length > 0 && (
        <div
          className="px-4 sm:px-6 py-3 sm:py-4 border-b"
          style={{
            borderColor: '#333333',
            background: '#0f0f0f'
          }}
        >
          <p className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: '#888888' }}>
            Ciudades Seleccionadas ({selectedCities.length}/10)
          </p>
          <div
            className="flex gap-2 overflow-x-auto pb-2"
            style={{
              scrollbarWidth: 'thin',
              scrollbarColor: '#3b82f6 #0f0f0f'
            }}
          >
            {selectedCitiesData.map((city) => (
              <div
                key={city.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border whitespace-nowrap"
                style={{
                  background: '#3b82f6',
                  borderColor: '#2563eb',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: '500',
                  flexShrink: 0
                }}
              >
                <MapPin className="w-3.5 h-3.5" />
                {city.name}
                {isAdmin && (
                  <button
                    onClick={() => removeCity(city.id)}
                    className="ml-1 p-0.5 rounded hover:bg-blue-700 transition-colors"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#ffffff'
                    }}
                    title="Quitar ciudad"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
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
                <p className="text-sm font-semibold mb-1">¡Actualización exitosa!</p>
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

          {/* Search input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: '#888888' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar ciudad..."
              className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 transition-colors duration-300"
              style={{
                background: '#0f0f0f',
                borderColor: '#333333',
                color: '#ffffff',
                outline: 'none'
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

          {/* Selection counter */}
          <div
            className="flex items-center gap-3 p-3 sm:p-4 rounded-xl border transition-all duration-300"
            style={{
              background: selectedCities.length >= 10 ? '#422006' : '#1e3a8a',
              borderColor: selectedCities.length >= 10 ? '#78350f' : '#1e40af'
            }}
          >
            <div
              className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full font-bold text-base sm:text-lg"
              style={{
                background: selectedCities.length >= 10 ? '#ea580c' : '#3b82f6',
                color: '#ffffff'
              }}
            >
              {selectedCities.length}
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold" style={{ color: '#ffffff' }}>
                {selectedCities.length === 0 && 'No hay ciudades seleccionadas'}
                {selectedCities.length === 1 && '1 ciudad seleccionada'}
                {selectedCities.length > 1 && selectedCities.length < 10 && `${selectedCities.length} ciudades seleccionadas`}
                {selectedCities.length >= 10 && 'Límite de 10 ciudades alcanzado'}
              </p>
              <p className="text-xs" style={{ color: '#cccccc' }}>
                Máximo: 10 ciudades
              </p>
            </div>
          </div>

          {/* Warning message */}
          {selectedCities.length >= 10 && (
            <div
              className="p-3 rounded-lg text-xs flex items-start gap-2"
              style={{
                background: '#422006',
                border: '1px solid #78350f',
                color: '#fbbf24'
              }}
            >
              <svg className="w-4 h-4 flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              <span>Has alcanzado el límite de 10 ciudades. Si necesitas monitorear más ciudades, contacta con soporte: <a href="mailto:hargos@hargos.es" style={{ fontWeight: '600', textDecoration: 'underline' }}>hargos@hargos.es</a></span>
            </div>
          )}

          {/* Cities list */}
          <div
            className="max-h-96 overflow-y-auto rounded-xl border-2 transition-colors duration-300 shadow-inner"
            style={{
              borderColor: '#333333',
              background: '#0f0f0f',
              scrollbarWidth: 'thin',
              scrollbarColor: '#3b82f6 #0f0f0f'
            }}
          >
            {filteredCities.length === 0 ? (
              <div className="p-8 text-center">
                <Globe className="w-12 h-12 mx-auto mb-3" style={{ color: '#444444' }} />
                <p className="font-medium" style={{ color: '#888888' }}>
                  {availableCities.length === 0 ? 'No hay ciudades disponibles' : 'No se encontraron ciudades'}
                </p>
                {searchQuery && (
                  <p className="text-xs mt-2" style={{ color: '#666666' }}>
                    Intenta con otro término de búsqueda
                  </p>
                )}
              </div>
            ) : (
              <div className="p-3 space-y-2">
                {filteredCities.map(city => (
                  <label
                    key={city.id}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 border"
                    style={{
                      background: selectedCities.includes(city.id) ? '#262626' : '#1a1a1a',
                      borderColor: selectedCities.includes(city.id) ? '#3b82f6' : '#333333',
                      width: '100%',
                      cursor: isAdmin ? 'pointer' : 'not-allowed',
                      opacity: isAdmin ? 1 : 0.7
                    }}
                    onMouseEnter={(e) => {
                      if (isAdmin && !selectedCities.includes(city.id)) {
                        e.currentTarget.style.background = '#262626';
                        e.currentTarget.style.borderColor = '#444444';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (isAdmin && !selectedCities.includes(city.id)) {
                        e.currentTarget.style.background = '#1a1a1a';
                        e.currentTarget.style.borderColor = '#333333';
                      }
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedCities.includes(city.id)}
                      onChange={() => isAdmin && toggleCity(city.id)}
                      disabled={!isAdmin}
                      className="w-5 h-5 rounded flex-shrink-0"
                      style={{
                        accentColor: '#3b82f6',
                        cursor: isAdmin ? 'pointer' : 'not-allowed'
                      }}
                    />
                    <MapPin
                      className="w-5 h-5 flex-shrink-0"
                      style={{
                        color: selectedCities.includes(city.id) ? '#3b82f6' : '#666666'
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate" style={{
                        color: selectedCities.includes(city.id) ? '#ffffff' : '#cccccc'
                      }}>
                        {city.name}
                      </p>
                      <p className="text-xs truncate" style={{ color: '#666666' }}>
                        ID: {city.id} • Código: {city.code || 'N/A'} • Provincia: {city.country_code}
                      </p>
                    </div>
                    {selectedCities.includes(city.id) && (
                      <div
                        className="flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0"
                        style={{ background: '#3b82f6' }}
                      >
                        <Check className="w-5 h-5" style={{ color: '#ffffff' }} />
                      </div>
                    )}
                  </label>
                ))}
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
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.background = '#333333';
                  e.currentTarget.style.color = '#ffffff';
                }
              }}
              onMouseLeave={(e) => {
                if (!loading) {
                  e.currentTarget.style.background = '#1a1a1a';
                  e.currentTarget.style.color = '#cccccc';
                }
              }}
            >
              Cancelar
            </button>

            <button
              onClick={handleSave}
              disabled={loading || selectedCities.length === 0 || !hasChanges || !isAdmin}
              className="px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-lg"
              style={{
                background: (loading || selectedCities.length === 0 || !hasChanges || !isAdmin) ? '#666666' : '#3b82f6',
                color: (loading || selectedCities.length === 0 || !hasChanges || !isAdmin) ? '#cccccc' : '#ffffff',
                cursor: (loading || selectedCities.length === 0 || !hasChanges || !isAdmin) ? 'not-allowed' : 'pointer',
                border: 'none'
              }}
              onMouseEnter={(e) => {
                if (!loading && selectedCities.length > 0 && hasChanges && isAdmin) {
                  e.currentTarget.style.background = '#2563eb';
                }
              }}
              onMouseLeave={(e) => {
                if (!loading && selectedCities.length > 0 && hasChanges && isAdmin) {
                  e.currentTarget.style.background = '#3b82f6';
                }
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

      {/* Modal de límite de ciudades alcanzado */}
      {showLimitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0, 0, 0, 0.8)' }}>
          <div
            className="relative w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            style={{ background: '#1a1a1a', border: '1px solid #333333' }}
          >
            {/* Header con icono */}
            <div className="p-6 text-center" style={{ background: '#422006', borderBottom: '1px solid #78350f' }}>
              <div
                className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
                style={{ background: '#ea580c' }}
              >
                <AlertCircle className="w-8 h-8" style={{ color: '#ffffff' }} />
              </div>
              <h3 className="text-xl font-bold" style={{ color: '#ffffff' }}>
                Límite de Ciudades Alcanzado
              </h3>
            </div>

            {/* Contenido */}
            <div className="p-6">
              <p className="text-sm mb-4" style={{ color: '#cccccc' }}>
                Has alcanzado el límite máximo de <strong style={{ color: '#fbbf24' }}>10 ciudades</strong> que puedes monitorear con tu plan actual.
              </p>

              <p className="text-sm mb-6" style={{ color: '#888888' }}>
                Si necesitas monitorear más ciudades, por favor contacta con nuestro equipo de soporte para ampliar tu plan.
              </p>

              {/* Info de contacto */}
              <div
                className="p-4 rounded-xl mb-6"
                style={{ background: '#0f0f0f', border: '1px solid #333333' }}
              >
                <p className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: '#888888' }}>
                  Contacto de Soporte
                </p>
                <a
                  href="mailto:hargos@hargos.es"
                  className="flex items-center gap-3 p-3 rounded-lg transition-colors"
                  style={{ background: '#262626', color: '#3b82f6', textDecoration: 'none' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#333333'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#262626'}
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span className="font-medium">hargos@hargos.es</span>
                </a>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4" style={{ background: '#0f0f0f', borderTop: '1px solid #333333' }}>
              <button
                onClick={() => setShowLimitModal(false)}
                className="w-full py-3 rounded-xl font-semibold transition-colors"
                style={{ background: '#3b82f6', color: '#ffffff', border: 'none', cursor: 'pointer' }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#2563eb'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#3b82f6'}
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CitiesConfiguration;
