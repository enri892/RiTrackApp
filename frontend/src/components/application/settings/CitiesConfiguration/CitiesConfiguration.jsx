import { useState, useEffect, useMemo } from 'react';
import { Search, Check, MapPin, Globe, Loader2, Save, RefreshCw } from 'lucide-react';
import { useDarkMode } from '../../../../context/DarkModeContext';
import { getJWT, getTenantId } from '../../../../utils/auth';
import { handleApiError } from '../../../../utils/errorHandler';
import { cacheActiveCities, getActiveCityIds } from '../../../../services/tenantService';
import { ALL_GLOVO_CITIES_RAW } from '../../../../utils/glovoCities';

/**
 * CitiesConfiguration - Componente para modificar ciudades activas
 * Reutiliza la misma lógica de OnboardingPage con diseño actualizado
 */
const CitiesConfiguration = ({ onClose }) => {
  const { isDarkMode } = useDarkMode();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [availableCities, setAvailableCities] = useState([]);
  const [selectedCities, setSelectedCities] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [initialCities, setInitialCities] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [currentConfig, setCurrentConfig] = useState(null); // Guardar configuración actual

  // Cargar ciudades disponibles y configuración actual
  useEffect(() => {
    loadConfiguration();
  }, []);

  const loadConfiguration = async () => {
    try {
      setLoadingInitial(true);
      setError(null);

      const jwt = getJWT();
      const tenantId = getTenantId();

      // Obtener el estado actual de configuración
      const statusResponse = await fetch('http://localhost:8080/api/v1/tenant/onboarding/status', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${jwt}`,
          'X-Tenant-Id': tenantId,
        },
      });

      if (!statusResponse.ok) {
        throw new Error('Error al cargar la configuración actual');
      }

      const statusData = await statusResponse.json();
      console.log('📊 [CitiesConfiguration] Status data:', statusData);

      if (!statusData.configured) {
        setError('El tenant no está configurado. Por favor completa el onboarding primero.');
        setLoadingInitial(false);
        return;
      }

      // Guardar la configuración actual para enviarla al actualizar
      setCurrentConfig(statusData);

      // Obtener ciudades disponibles desde el archivo local
      // Convertir ALL_GLOVO_CITIES_RAW a un array de objetos
      const citiesArray = Object.values(ALL_GLOVO_CITIES_RAW).map(city => ({
        id: city.id,
        name: city.name,
        code: city.code || 'N/A',
        country_code: city.region || 'ES'
      }));

      setAvailableCities(citiesArray);

      // Obtener las ciudades activas actuales usando el servicio
      const activeCityIds = await getActiveCityIds();
      console.log('✅ [CitiesConfiguration] Active city IDs:', activeCityIds);

      if (activeCityIds && activeCityIds.length > 0) {
        setSelectedCities(activeCityIds);
        setInitialCities(activeCityIds);
      } else {
        console.warn('⚠️ [CitiesConfiguration] No active cities found');
      }

      setLoadingInitial(false);
    } catch (err) {
      console.error('[CitiesConfiguration] Error cargando configuración:', err);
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
        alert('⚠️ Límite alcanzado: Solo puedes seleccionar hasta 10 ciudades.\n\nSi necesitas monitorear más ciudades, por favor contacta con soporte.');
        return prev;
      }

      return [...prev, cityId];
    });
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const jwt = getJWT();
      const tenantId = getTenantId();

      const formData = new FormData();

      // El endpoint /update requiere campos obligatorios aunque no cambien
      // Obtenerlos desde localStorage (guardados durante onboarding)
      const emailDomain = localStorage.getItem('ritrack_onboarding_emailDomain') || '';
      const emailBase = localStorage.getItem('ritrack_onboarding_emailBase') || 'gmail.com';
      const nameBase = localStorage.getItem('ritrack_onboarding_nameBase') || '';

      // Agregar campos obligatorios
      if (emailDomain) formData.append('emailDomain', emailDomain);
      if (emailBase) formData.append('emailBase', emailBase);
      if (nameBase) formData.append('nameBase', nameBase);

      // Agregar las ciudades seleccionadas
      selectedCities.forEach(cityId => {
        formData.append('activeCityIds', cityId);
      });

      const response = await fetch('http://localhost:8080/api/v1/tenant/onboarding/update', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${jwt}`,
          'X-Tenant-Id': tenantId,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al actualizar las ciudades');
      }

      const result = await response.json();

      // Actualizar el cache de ciudades activas
      if (selectedCities && selectedCities.length > 0) {
        cacheActiveCities(selectedCities);
      }

      setSuccess('Ciudades actualizadas correctamente. Por favor, recarga la página para ver los cambios.');
      setInitialCities(selectedCities);

      // Cerrar el modal después de 2 segundos
      setTimeout(() => {
        onClose();
        window.location.reload(); // Recargar para aplicar cambios
      }, 2000);

    } catch (err) {
      console.error('[CitiesConfiguration] Error actualizando ciudades:', err);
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

  if (loadingInitial) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Loader2 className={`w-12 h-12 animate-spin mx-auto mb-4 ${
            isDarkMode ? 'text-blue-400' : 'text-blue-600'
          }`} />
          <p className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>
            Cargando configuración...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header Section */}
      <div className="p-6 border-b" style={{
        borderColor: isDarkMode ? '#374151' : '#e5e7eb'
      }}>
        <div className="flex items-center gap-3 mb-2">
          <MapPin className={`w-6 h-6 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
          <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Configurar Ciudades Activas
          </h3>
        </div>
        <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Selecciona las ciudades que deseas monitorear (máximo 10 ciudades)
        </p>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Success message */}
          {success && (
            <div className={`border rounded-lg p-4 flex items-start gap-3 transition-colors duration-300 ${
              isDarkMode
                ? 'bg-green-900/30 border-green-700 text-green-300'
                : 'bg-green-50 border-green-200 text-green-800'
            }`}>
              <Check className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="text-sm">{success}</p>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className={`border rounded-lg p-4 flex items-start gap-3 transition-colors duration-300 ${
              isDarkMode
                ? 'bg-red-900/30 border-red-700 text-red-300'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <div className="w-5 h-5 flex-shrink-0 mt-0.5">⚠️</div>
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Search input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar ciudad..."
              className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-300 ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
              }`}
            />
          </div>

          {/* Selection counter */}
          <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            <span className={`font-semibold ${selectedCities.length >= 10 ? 'text-orange-500' : 'text-blue-600 dark:text-blue-400'}`}>
              {selectedCities.length}
            </span>
            <span className="mx-1">/</span>
            <span className="font-semibold">10</span> ciudades seleccionadas
            {selectedCities.length >= 10 && (
              <span className={`ml-2 text-xs ${isDarkMode ? 'text-orange-400' : 'text-orange-600'}`}>
                (Límite alcanzado)
              </span>
            )}
          </div>

          {/* Warning message */}
          {selectedCities.length >= 10 && (
            <div className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
              isDarkMode ? 'bg-orange-900/30 border border-orange-700/50 text-orange-300' : 'bg-orange-50 border border-orange-200 text-orange-700'
            }`}>
              <svg className="w-4 h-4 flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              <span>Has alcanzado el límite de 10 ciudades. Si necesitas monitorear más ciudades, contacta con soporte.</span>
            </div>
          )}

          {/* Cities list */}
          <div className={`max-h-96 overflow-y-auto rounded-lg border transition-colors duration-300 ${
            isDarkMode ? 'border-gray-700 bg-gray-900/50' : 'border-gray-300 bg-gray-50'
          }`} style={{
            scrollbarWidth: 'thin',
            scrollbarColor: isDarkMode ? 'rgb(59, 130, 246) rgb(31, 41, 55)' : 'rgb(59, 130, 246) rgb(243, 244, 246)'
          }}>
            {filteredCities.length === 0 ? (
              <div className="p-8 text-center">
                <Globe className={`w-12 h-12 mx-auto mb-3 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`} />
                <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>
                  {availableCities.length === 0 ? 'No hay ciudades disponibles' : 'No se encontraron ciudades'}
                </p>
              </div>
            ) : (
              <div className="p-2 space-y-1">
                {filteredCities.map(city => (
                  <label
                    key={city.id}
                    className={`flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer transition-all duration-200 border ${
                      selectedCities.includes(city.id)
                        ? (isDarkMode ? 'bg-blue-900/30 border-blue-700' : 'bg-blue-50 border-blue-200')
                        : (isDarkMode ? 'hover:bg-gray-800 border-transparent' : 'hover:bg-gray-100 border-transparent')
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedCities.includes(city.id)}
                      onChange={() => toggleCity(city.id)}
                      className="w-5 h-5 rounded border-gray-600 text-blue-600 focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    />
                    <div className="flex-1">
                      <p className={`font-medium ${
                        selectedCities.includes(city.id)
                          ? (isDarkMode ? 'text-white' : 'text-gray-900')
                          : (isDarkMode ? 'text-gray-300' : 'text-gray-700')
                      }`}>
                        {city.name}
                      </p>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                        ID: {city.id} • {city.code || 'N/A'} • {city.country_code}
                      </p>
                    </div>
                    {selectedCities.includes(city.id) && (
                      <Check className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    )}
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer - Action buttons */}
      <div className={`p-6 border-t ${isDarkMode ? 'border-gray-700 bg-gray-900/50' : 'border-gray-200 bg-gray-50'}`}>
        <div className="max-w-4xl mx-auto flex gap-3 justify-end">
          <button
            onClick={onClose}
            disabled={loading}
            className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
              isDarkMode
                ? 'bg-gray-700 text-white hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-500'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400'
            }`}
          >
            Cancelar
          </button>

          <button
            onClick={handleSave}
            disabled={loading || selectedCities.length === 0 || !hasChanges}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-all duration-200 flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Guardando...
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
  );
};

export default CitiesConfiguration;
