import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getJWT, getTenantId, clearAuthData, isTenantAdminForCurrentTenant, getRoleForCurrentTenant } from '../utils/auth';
import { handleApiError } from '../utils/errorHandler';
import { cacheActiveCities } from '../services/tenantService';
import { Search, Check, MapPin, Globe, Loader2, ArrowRight, ArrowLeft, X, Home, Info, ShieldAlert, Mail, FileText } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { API_URL } from '../services/api';
import { HARGOS_AUTH_ROUTES } from '../config/urls';

// Componente Tooltip para información
const Tooltip = ({ text, isDarkMode }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div
      className="relative inline-block ml-2"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {/* Icono de información (SVG custom para garantizar renderizado) */}
      <svg
        className={`w-4 h-4 cursor-help transition-colors ${
          isDarkMode ? 'text-gray-400 hover:text-blue-400' : 'text-gray-500 hover:text-blue-600'
        }`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="16" x2="12" y2="12"/>
        <line x1="12" y1="8" x2="12.01" y2="8"/>
      </svg>

      {/* Tooltip popup */}
      {isVisible && (
        <div className={`absolute left-0 top-full mt-2 w-64 p-3 rounded-lg shadow-xl transition-all duration-200 z-[9999] ${
          isDarkMode ? 'bg-gray-700 text-gray-200' : 'bg-white text-gray-700 border border-gray-200'
        }`}>
          <div className="text-xs leading-relaxed">{text}</div>
          {/* Flecha del tooltip */}
          <div className={`absolute -top-1 left-2 w-2 h-2 rotate-45 ${
            isDarkMode ? 'bg-gray-700' : 'bg-white border-l border-t border-gray-200'
          }`} />
        </div>
      )}
    </div>
  );
};

// Componente para mostrar cuando el usuario no tiene permisos de admin
const AccessDeniedView = ({ isDarkMode }) => {
  return (
    <div className={`min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
      isDarkMode
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900'
        : 'bg-gradient-to-br from-blue-50 via-white to-blue-50'
    }`}>
      {/* Botón volver a mis aplicaciones */}
      <button
        onClick={() => window.location.href = HARGOS_AUTH_ROUTES.DASHBOARD}
        className={`absolute top-6 left-6 flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
          isDarkMode
            ? 'text-gray-300 hover:text-white hover:bg-gray-800'
            : 'text-gray-600 hover:text-gray-900 hover:bg-white shadow-sm'
        }`}
      >
        <ArrowLeft className="w-5 h-5" />
        Volver a mis aplicaciones
      </button>

      <div className={`w-full max-w-lg mx-auto rounded-2xl shadow-2xl p-8 text-center transition-colors duration-300 ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        {/* Icono de acceso denegado */}
        <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-6 ${
          isDarkMode ? 'bg-orange-500/20' : 'bg-orange-100'
        }`}>
          <ShieldAlert className={`w-10 h-10 ${isDarkMode ? 'text-orange-400' : 'text-orange-600'}`} />
        </div>

        {/* Título */}
        <h1 className={`text-2xl sm:text-3xl font-bold mb-4 ${
          isDarkMode ? 'text-white' : 'text-gray-900'
        }`}>
          Configuración pendiente
        </h1>

        {/* Mensaje principal */}
        <p className={`text-base mb-6 leading-relaxed ${
          isDarkMode ? 'text-gray-300' : 'text-gray-600'
        }`}>
          Tu organización aún no ha sido configurada en RiTrack.
          <br />
          <span className="font-semibold">Solo el administrador del tenant</span> puede completar la configuración inicial.
        </p>

        {/* Caja informativa */}
        <div className={`p-4 rounded-lg mb-6 text-left ${
          isDarkMode
            ? 'bg-blue-900/30 border border-blue-700/50'
            : 'bg-blue-50 border border-blue-200'
        }`}>
          <p className={`text-sm ${isDarkMode ? 'text-blue-300' : 'text-blue-700'}`}>
            <strong>¿Qué puedes hacer?</strong>
          </p>
          <ul className={`text-sm mt-2 space-y-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            <li>• Contacta al administrador de tu organización</li>
            <li>• Pídele que complete la configuración de RiTrack</li>
            <li>• Una vez configurado, podrás acceder normalmente</li>
          </ul>
        </div>

        {/* Contacto de soporte */}
        <div className={`p-4 rounded-lg text-sm ${
          isDarkMode
            ? 'bg-gray-700/50 border border-gray-600'
            : 'bg-gray-50 border border-gray-200'
        }`}>
          <p className={`flex items-center justify-center gap-2 ${
            isDarkMode ? 'text-gray-400' : 'text-gray-500'
          }`}>
            <Mail className="w-4 h-4" />
            ¿Necesitas ayuda? Contacta con soporte:
          </p>
          <a
            href="mailto:hargos@hargos.es"
            className="text-blue-600 hover:text-blue-700 font-semibold underline mt-1 inline-block"
          >
            hargos@hargos.es
          </a>
        </div>

        {/* Botón para volver */}
        <button
          onClick={() => window.location.href = HARGOS_AUTH_ROUTES.DASHBOARD}
          className="w-full mt-6 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-lg transition-all duration-200 flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" />
          Volver a mis aplicaciones
        </button>
      </div>
    </div>
  );
};

// Componente Modal para el mensaje de límite
const LimitModal = ({ isOpen, onClose, isDarkMode }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className={`relative w-full max-w-md mx-4 rounded-2xl shadow-2xl transition-colors duration-300 ${
        isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
      }`}>
        {/* Header */}
        <div className={`flex items-center gap-3 p-6 border-b ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-orange-500/20">
            <svg
              className="w-6 h-6 text-orange-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
          </div>
          <div className="flex-1">
            <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Límite de ciudades alcanzado
            </h3>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition-colors ${
              isDarkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            Solo puedes seleccionar hasta <span className="font-semibold text-orange-500">10 ciudades</span> para monitorear.
          </p>
          <p className={`text-sm mt-3 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Si necesitas deseleccionar una ciudad, puedes hacer clic en el botón <X className="w-3 h-3 inline" /> junto a su nombre en la lista de ciudades seleccionadas, o desmarcando el checkbox en la lista.
          </p>
          <div className={`mt-4 p-3 rounded-lg text-xs ${
            isDarkMode ? 'bg-blue-900/30 border border-blue-700/50 text-blue-300' : 'bg-blue-50 border border-blue-200 text-blue-700'
          }`}>
            💡 Si necesitas monitorear más de 10 ciudades, por favor contacta con soporte: <a href="mailto:soporte@hargos.es" className="font-semibold underline hover:opacity-80">soporte@hargos.es</a>
          </div>
        </div>

        {/* Footer */}
        <div className={`p-6 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <button
            onClick={onClose}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};

// Componente Modal para selección de contratos
const ContractSelectorModal = ({ isOpen, onClose, contracts, onSelect, isDarkMode, loading }) => {
  const [selectedId, setSelectedId] = useState(null);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (selectedId) {
      onSelect(selectedId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className={`relative w-full max-w-lg mx-4 rounded-2xl shadow-2xl transition-colors duration-300 ${
        isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
      }`}>
        {/* Header */}
        <div className={`flex items-center gap-3 p-6 border-b ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-500/20">
            <FileText className="w-6 h-6 text-blue-500" />
          </div>
          <div className="flex-1">
            <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Selecciona un contrato
            </h3>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Tu cuenta tiene {contracts?.length || 0} contratos disponibles
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className={`p-2 rounded-lg transition-colors ${
              isDarkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'
            } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content - Lista de contratos */}
        <div className="p-6 max-h-80 overflow-y-auto">
          <div className="space-y-3">
            {contracts?.map((contract) => (
              <label
                key={contract.id}
                className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                  selectedId === contract.id
                    ? 'border-blue-500 bg-blue-500/10'
                    : isDarkMode
                      ? 'border-gray-700 hover:border-gray-600 hover:bg-gray-700/50'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name="contract"
                  value={contract.id}
                  checked={selectedId === contract.id}
                  onChange={() => setSelectedId(contract.id)}
                  className="w-5 h-5 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <div className="flex-1">
                  <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {contract.name || `Contrato ${contract.id}`}
                  </p>
                  <div className={`flex gap-4 text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    <span>ID: {contract.id}</span>
                    {contract.type && <span>Tipo: {contract.type}</span>}
                  </div>
                </div>
                {selectedId === contract.id && (
                  <Check className="w-5 h-5 text-blue-500" />
                )}
              </label>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className={`p-6 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={loading}
              className={`flex-1 py-3 rounded-lg font-semibold transition-colors ${
                isDarkMode
                  ? 'bg-gray-700 text-white hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Cancelar
            </button>
            <button
              onClick={handleConfirm}
              disabled={!selectedId || loading}
              className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Configurando...
                </>
              ) : (
                <>
                  Continuar
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * ✨ ONBOARDING PAGE - Con paleta de colores HargosWeb
 *
 * Mejoras implementadas:
 * - 🎨 Colores de HargosWeb (AZUL, no morado)
 * - 🌗 Soporte completo para dark/light mode
 * - 🏠 Botón "Volver al inicio" como en HargosWeb
 * - 🔍 Buscador de ciudades con filtro en tiempo real
 * - ✅ Selección múltiple con contador
 * - 🌍 Agrupación por país
 * - 📱 Diseño responsive
 *
 * Paleta HargosWeb:
 * - Primary: #3b82f6 (blue-600)
 * - Light: #eff6ff (blue-50)
 * - Dark: #1e293b (gray-800) / #111827 (gray-900)
 */
const OnboardingPage = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useDarkMode();

  // Estado para verificar si el usuario tiene permisos de admin
  const [hasAdminAccess, setHasAdminAccess] = useState(null); // null = verificando, true/false = resultado

  const [step, setStep] = useState(() => {
    const saved = localStorage.getItem('ritrack_onboarding_step');
    return saved ? parseInt(saved) : 1;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [validationResult, setValidationResult] = useState(() => {
    const saved = localStorage.getItem('ritrack_onboarding_validationResult');
    return saved ? JSON.parse(saved) : null;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [showLimitModal, setShowLimitModal] = useState(false);

  // Estado para selector de contratos
  const [showContractSelector, setShowContractSelector] = useState(false);
  const [availableContracts, setAvailableContracts] = useState([]);
  const [pendingCompanyId, setPendingCompanyId] = useState(null);
  const [pendingPemFileId, setPendingPemFileId] = useState(null); // Para reenviar sin archivo
  const [contractLoading, setContractLoading] = useState(false);

  // Form data con persistencia en localStorage
  const [pemFile, setPemFile] = useState(null);
  const [clientId, setClientId] = useState(() => {
    return localStorage.getItem('ritrack_onboarding_clientId') || '';
  });
  const [keyId, setKeyId] = useState(() => {
    return localStorage.getItem('ritrack_onboarding_keyId') || '';
  });
  const [emailBase, setEmailBase] = useState(() => {
    return localStorage.getItem('ritrack_onboarding_emailBase') || '';
  });
  const [emailDomain, setEmailDomain] = useState(() => {
    return localStorage.getItem('ritrack_onboarding_emailDomain') || '';
  });
  const [nameBase, setNameBase] = useState(() => {
    return localStorage.getItem('ritrack_onboarding_nameBase') || '';
  });
  const [selectedCities, setSelectedCities] = useState(() => {
    const saved = localStorage.getItem('ritrack_onboarding_selectedCities');
    return saved ? JSON.parse(saved) : [];
  });

  // Validar acceso en el montaje del componente
  useEffect(() => {
    validateAccess();
  }, []);

  // Persistir datos del formulario en localStorage
  useEffect(() => {
    if (clientId) {
      localStorage.setItem('ritrack_onboarding_clientId', clientId);
    } else {
      localStorage.removeItem('ritrack_onboarding_clientId');
    }
  }, [clientId]);

  useEffect(() => {
    if (keyId) {
      localStorage.setItem('ritrack_onboarding_keyId', keyId);
    } else {
      localStorage.removeItem('ritrack_onboarding_keyId');
    }
  }, [keyId]);

  useEffect(() => {
    if (emailBase) {
      localStorage.setItem('ritrack_onboarding_emailBase', emailBase);
    } else {
      localStorage.removeItem('ritrack_onboarding_emailBase');
    }
  }, [emailBase]);

  useEffect(() => {
    if (emailDomain) {
      localStorage.setItem('ritrack_onboarding_emailDomain', emailDomain);
    } else {
      localStorage.removeItem('ritrack_onboarding_emailDomain');
    }
  }, [emailDomain]);

  useEffect(() => {
    if (nameBase) {
      localStorage.setItem('ritrack_onboarding_nameBase', nameBase);
    } else {
      localStorage.removeItem('ritrack_onboarding_nameBase');
    }
  }, [nameBase]);

  useEffect(() => {
    if (selectedCities.length > 0) {
      localStorage.setItem('ritrack_onboarding_selectedCities', JSON.stringify(selectedCities));
    }
  }, [selectedCities]);

  // Persistir paso actual
  useEffect(() => {
    localStorage.setItem('ritrack_onboarding_step', step.toString());
  }, [step]);

  // Persistir resultado de validación
  useEffect(() => {
    if (validationResult) {
      localStorage.setItem('ritrack_onboarding_validationResult', JSON.stringify(validationResult));
    }
  }, [validationResult]);

  const validateAccess = () => {
    const jwt = getJWT();
    const tenantId = getTenantId();

    if (!jwt || !tenantId) {
      clearAuthData();
      window.location.href = HARGOS_AUTH_ROUTES.DASHBOARD;
      return;
    }

    // Verificar si el usuario es TENANT_ADMIN para el tenant actual
    const isAdmin = isTenantAdminForCurrentTenant();
    const userRole = getRoleForCurrentTenant();

    console.log('[OnboardingPage] Verificando permisos:', {
      tenantId,
      userRole,
      isAdmin
    });

    // Solo TENANT_ADMIN puede acceder al onboarding
    if (!isAdmin) {
      console.warn('[OnboardingPage] Usuario sin permisos de admin. Rol actual:', userRole);
      setHasAdminAccess(false);
      return;
    }

    setHasAdminAccess(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.name.endsWith('.pem')) {
      setPemFile(file);
      setError(null);
    } else {
      setError('Por favor selecciona un archivo .pem válido');
      setPemFile(null);
    }
  };

  const handleValidateCredentials = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const jwt = getJWT();
      const tenantId = getTenantId();

      const formData = new FormData();
      formData.append('pemFile', pemFile);
      formData.append('clientId', clientId);
      formData.append('keyId', keyId);
      formData.append('emailDomain', emailDomain);
      formData.append('emailBase', emailBase);
      formData.append('nameBase', nameBase);

      const response = await fetch(`${API_URL}/tenant/onboarding/validate-credentials`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${jwt}`,
          'X-Tenant-Id': tenantId,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al validar credenciales');
      }

      const result = await response.json();

      if (result.valid) {
        setValidationResult(result);
        setStep(2);
      } else {
        throw new Error('Credenciales inválidas');
      }
    } catch (err) {
      const errorMessage = await handleApiError(err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleConfigure = async (e, selectedContractId = null, pemFileIdParam = null) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const jwt = getJWT();
      const tenantId = getTenantId();

      const formData = new FormData();

      // Si tenemos pemFileId (del reenvío), usarlo en lugar del archivo
      const usePemFileId = pemFileIdParam || pendingPemFileId;
      if (usePemFileId) {
        formData.append('pemFileId', usePemFileId);
      } else if (pemFile) {
        formData.append('pemFile', pemFile);
      }

      formData.append('clientId', clientId);
      formData.append('keyId', keyId);
      formData.append('emailDomain', emailDomain);
      formData.append('emailBase', emailBase);
      formData.append('nameBase', nameBase);

      selectedCities.forEach(cityId => {
        formData.append('activeCityIds', cityId);
      });

      // Si tenemos un contractId seleccionado (del modal), usarlo
      if (selectedContractId) {
        formData.append('contractId', selectedContractId);
        formData.append('companyId', pendingCompanyId || validationResult?.companyId);
      } else {
        if (validationResult?.companyId) {
          formData.append('companyId', validationResult.companyId);
        }
        if (validationResult?.suggestedContractId) {
          formData.append('contractId', validationResult.suggestedContractId);
        }
      }

      const response = await fetch(`${API_URL}/tenant/onboarding/configure`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${jwt}`,
          'X-Tenant-Id': tenantId.toString(),
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al configurar tenant');
      }

      const result = await response.json();

      // Verificar si necesita selección de contrato
      if (result.needsContractSelection) {
        setAvailableContracts(result.contracts || []);
        setPendingCompanyId(result.companyId);
        setPendingPemFileId(result.pemFileId); // Guardar para reenvío
        setShowContractSelector(true);
        setLoading(false);
        return;
      }

      if (result.configured) {
        if (selectedCities && selectedCities.length > 0) {
          cacheActiveCities(selectedCities);
        }

        // Limpiar datos persistidos del onboarding
        clearOnboardingData();

        navigate('/');
      } else {
        throw new Error('Error en la configuración');
      }
    } catch (err) {
      const errorMessage = await handleApiError(err);
      setError(errorMessage);
    } finally {
      setLoading(false);
      setContractLoading(false);
    }
  };

  // Callback cuando el usuario selecciona un contrato del modal
  const handleContractSelected = async (contractId) => {
    setContractLoading(true);
    setShowContractSelector(false);
    // Pasar el pemFileId que guardamos cuando se detectaron múltiples contratos
    await handleConfigure(null, contractId, pendingPemFileId);
  };

  const toggleCity = (cityId) => {
    setSelectedCities(prev => {
      // Si la ciudad ya está seleccionada, la deseleccionamos
      if (prev.includes(cityId)) {
        return prev.filter(id => id !== cityId);
      }

      // Si ya hay 10 ciudades seleccionadas, mostrar modal
      if (prev.length >= 10) {
        setShowLimitModal(true);
        return prev;
      }

      // Agregar la nueva ciudad
      return [...prev, cityId];
    });
  };

  const removeCity = (cityId) => {
    setSelectedCities(prev => prev.filter(id => id !== cityId));
  };

  const clearOnboardingData = () => {
    localStorage.removeItem('ritrack_onboarding_clientId');
    localStorage.removeItem('ritrack_onboarding_keyId');
    localStorage.removeItem('ritrack_onboarding_emailBase');
    localStorage.removeItem('ritrack_onboarding_emailDomain');
    localStorage.removeItem('ritrack_onboarding_nameBase');
    localStorage.removeItem('ritrack_onboarding_selectedCities');
    localStorage.removeItem('ritrack_onboarding_step');
    localStorage.removeItem('ritrack_onboarding_validationResult');
  };

  const selectAll = () => {
    if (filteredCities.length === selectedCities.length) {
      setSelectedCities([]);
    } else {
      const citiesToSelect = filteredCities.map(city => city.id);

      // Si hay más de 10 ciudades filtradas, solo seleccionar las primeras 10
      if (citiesToSelect.length > 10) {
        setShowLimitModal(true);
        setSelectedCities(citiesToSelect.slice(0, 10));
      } else {
        setSelectedCities(citiesToSelect);
      }
    }
  };

  // Filtrar ciudades por búsqueda
  const filteredCities = useMemo(() => {
    if (!validationResult?.cities) return [];

    return validationResult.cities.filter(city => {
      const cityName = city?.name || '';
      const countryCode = city?.country_code || '';

      const matchesSearch = cityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           countryCode.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [validationResult, searchQuery]);

  // Agrupar ciudades por país
  const citiesByCountry = useMemo(() => {
    const grouped = {};
    filteredCities.forEach(city => {
      const countryCode = city?.country_code || 'ES'; // Default a 'ES' si no hay country_code
      if (!grouped[countryCode]) {
        grouped[countryCode] = [];
      }
      grouped[countryCode].push(city);
    });
    return grouped;
  }, [filteredCities]);

  // Obtener nombres de ciudades seleccionadas con IDs
  const selectedCitiesData = useMemo(() => {
    if (!validationResult?.cities) return [];
    return selectedCities
      .map(cityId => validationResult.cities.find(city => city.id === cityId))
      .filter(Boolean);
  }, [selectedCities, validationResult]);

  // Mostrar loading mientras se verifica el acceso
  if (hasAdminAccess === null) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isDarkMode
          ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900'
          : 'bg-gradient-to-br from-blue-50 via-white to-blue-50'
      }`}>
        <div className="text-center">
          <Loader2 className={`w-12 h-12 animate-spin mx-auto mb-4 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
          <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>Verificando permisos...</p>
        </div>
      </div>
    );
  }

  // Mostrar vista de acceso denegado si el usuario no es TENANT_ADMIN
  if (hasAdminAccess === false) {
    return <AccessDeniedView isDarkMode={isDarkMode} />;
  }

  return (
    <div className={`min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300 relative ${
      isDarkMode
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900'
        : 'bg-gradient-to-br from-blue-50 via-white to-blue-50'
    }`}>
      {/* Botón volver a mis aplicaciones */}
      <button
        onClick={() => window.location.href = HARGOS_AUTH_ROUTES.DASHBOARD}
        className={`absolute top-6 left-6 flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
          isDarkMode
            ? 'text-gray-300 hover:text-white hover:bg-gray-800'
            : 'text-gray-600 hover:text-gray-900 hover:bg-white shadow-sm'
        }`}
      >
        <ArrowLeft className="w-5 h-5" />
        Volver a mis aplicaciones
      </button>

      <div className={`w-full max-w-4xl rounded-2xl shadow-2xl p-8 transition-colors duration-300 ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        {/* Header */}
        <div className="text-center mb-8">
          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 transition-colors duration-300 ${
            isDarkMode ? 'bg-blue-600' : 'bg-blue-100'
          }`}>
            <MapPin className={`w-8 h-8 ${isDarkMode ? 'text-white' : 'text-blue-600'}`} />
          </div>
          <h1 className={`text-3xl sm:text-4xl font-bold mb-2 transition-colors duration-300 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Configuración de RiTrack
          </h1>
          <p className={`text-sm sm:text-base transition-colors duration-300 ${
            isDarkMode ? 'text-gray-400' : 'text-gray-600'
          }`}>
            {step === 1
              ? 'Configura tus credenciales de Glovo para comenzar'
              : 'Selecciona las ciudades que deseas monitorear'}
          </p>
        </div>

        {/* Progress indicator */}
        <div className="flex gap-2 mb-8">
          <div className={`flex-1 h-2 rounded-full transition-all duration-300 ${
            step >= 1 ? 'bg-blue-600' : (isDarkMode ? 'bg-gray-700' : 'bg-gray-200')
          }`} />
          <div className={`flex-1 h-2 rounded-full transition-all duration-300 ${
            step >= 2 ? 'bg-blue-600' : (isDarkMode ? 'bg-gray-700' : 'bg-gray-200')
          }`} />
        </div>

        {/* Error message */}
        {error && (
          <div className={`border rounded-lg p-4 mb-6 flex items-start gap-3 transition-colors duration-300 ${
            isDarkMode
              ? 'bg-red-900/30 border-red-700 text-red-300'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            <X className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Step 1: Credenciales */}
        {step === 1 && (
          <form onSubmit={handleValidateCredentials} className="space-y-6">
            <div>
              <label className={`block text-sm font-semibold mb-2 transition-colors duration-300 flex items-center ${
                isDarkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Archivo .pem (Clave Privada) *
                <Tooltip
                  text="Archivo de clave privada proporcionado por Glovo para autenticar tu cuenta. Es un archivo con extensión .pem que contiene las credenciales de seguridad."
                  isDarkMode={isDarkMode}
                />
              </label>
              <input
                type="file"
                accept=".pem"
                onChange={handleFileChange}
                required
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white file:cursor-pointer hover:file:bg-blue-700 ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
              {pemFile && (
                <p className="text-blue-600 dark:text-blue-400 text-sm mt-2 flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  {pemFile.name}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={`block text-sm font-semibold mb-2 transition-colors duration-300 flex items-center ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Client ID de Glovo *
                  <Tooltip
                    text="Identificador único de tu empresa en la API de Glovo. Lo puedes encontrar en el panel de desarrolladores de Glovo."
                    isDarkMode={isDarkMode}
                  />
                </label>
                <input
                  type="text"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  placeholder="ej: mi-empresa-client-id"
                  required
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-300 ${
                    isDarkMode
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                  }`}
                />
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 transition-colors duration-300 flex items-center ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Key ID de Glovo *
                  <Tooltip
                    text="Identificador de la clave asociada a tu archivo .pem. También se encuentra en el panel de desarrolladores de Glovo."
                    isDarkMode={isDarkMode}
                  />
                </label>
                <input
                  type="text"
                  value={keyId}
                  onChange={(e) => setKeyId(e.target.value)}
                  placeholder="ej: key-12345"
                  required
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-300 ${
                    isDarkMode
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={`block text-sm font-semibold mb-2 transition-colors duration-300 flex items-center ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Base de Email *
                  <Tooltip
                    text="Parte del email de tus riders antes del @. Por ejemplo, si tus riders tienen emails como 'miempresa123@gmail.com', la base sería 'miempresa'."
                    isDarkMode={isDarkMode}
                  />
                </label>
                <input
                  type="text"
                  value={emailBase}
                  onChange={(e) => setEmailBase(e.target.value)}
                  placeholder="ej: miempresa"
                  required
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-300 ${
                    isDarkMode
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                  }`}
                />
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 transition-colors duration-300 flex items-center ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Dominio de Email *
                  <Tooltip
                    text="Dominio completo del proveedor de email que va después del @. Por ejemplo: gmail.com, outlook.com, o el dominio de tu empresa si tienes email corporativo."
                    isDarkMode={isDarkMode}
                  />
                </label>
                <input
                  type="text"
                  value={emailDomain}
                  onChange={(e) => setEmailDomain(e.target.value)}
                  placeholder="ej: gmail.com"
                  required
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-300 ${
                    isDarkMode
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className={`block text-sm font-semibold mb-2 transition-colors duration-300 flex items-center ${
                isDarkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Prefijo de Nombres de Riders *
                <Tooltip
                  text="Nombre o abreviatura de tu empresa que se usará para identificar a tus riders en el sistema. Por ejemplo, si pones 'MiEmpresa', los riders aparecerán como 'MiEmpresa Rider 1', 'MiEmpresa Rider 2', etc."
                  isDarkMode={isDarkMode}
                />
              </label>
              <input
                type="text"
                value={nameBase}
                onChange={(e) => setNameBase(e.target.value)}
                placeholder="ej: MiEmpresa"
                required
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-300 ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !pemFile}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-semibold text-lg transition-all duration-200 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Validando...
                </>
              ) : (
                <>
                  Validar Credenciales
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Step 2: Ciudades */}
        {step === 2 && validationResult && (
          <form onSubmit={handleConfigure} className="space-y-6">
            {/* Success banner */}
            <div className={`border rounded-lg p-4 transition-colors duration-300 ${
              isDarkMode
                ? 'bg-green-900/30 border-green-700'
                : 'bg-green-50 border-green-200'
            }`}>
              <div className="flex items-start gap-3">
                <Check className={`w-5 h-5 flex-shrink-0 mt-0.5 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`} />
                <div>
                  <p className={`font-semibold mb-1 ${isDarkMode ? 'text-green-400' : 'text-green-800'}`}>
                    Credenciales válidas
                  </p>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Company ID: {validationResult.companyId} • {validationResult.totalCities} ciudades disponibles
                  </p>
                </div>
              </div>
            </div>

            {/* Search and filter bar */}
            <div className="space-y-4">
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

              {/* Ciudades Seleccionadas - Badges Horizontales con botón X */}
              {selectedCities.length > 0 && (
                <div className={`p-4 rounded-lg border transition-colors duration-300 ${
                  isDarkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-blue-50 border-blue-200'
                }`}>
                  <p className={`text-xs font-semibold uppercase tracking-wide mb-3 ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    Ciudades Seleccionadas ({selectedCities.length}/10)
                  </p>
                  <div
                    className="flex flex-wrap gap-2"
                  >
                    {selectedCitiesData.map((city) => (
                      <div
                        key={city.id}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border whitespace-nowrap transition-all duration-200"
                        style={{
                          background: '#3b82f6',
                          borderColor: '#2563eb',
                          color: '#ffffff',
                          fontSize: '13px',
                          fontWeight: '500'
                        }}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        {city.name}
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
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Mensaje informativo sobre el límite */}
              {selectedCities.length >= 10 && (
                <div className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
                  isDarkMode ? 'bg-orange-900/30 border border-orange-700/50 text-orange-300' : 'bg-orange-50 border border-orange-200 text-orange-700'
                }`}>
                  <svg className="w-4 h-4 flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                    <line x1="12" y1="9" x2="12" y2="13"/>
                    <line x1="12" y1="17" x2="12.01" y2="17"/>
                  </svg>
                  <span>Has alcanzado el límite de 10 ciudades. Si necesitas monitorear más ciudades, contacta con soporte: <a href="mailto:soporte@hargos.es" className="font-semibold underline hover:opacity-80">soporte@hargos.es</a></span>
                </div>
              )}
            </div>

            {/* Cities list - Una por línea */}
            <div className={`max-h-96 overflow-y-auto rounded-lg border transition-colors duration-300 ${
              isDarkMode ? 'border-gray-700 bg-gray-900/50' : 'border-gray-300 bg-gray-50'
            }`} style={{
              scrollbarWidth: 'thin',
              scrollbarColor: isDarkMode ? 'rgb(59, 130, 246) rgb(31, 41, 55)' : 'rgb(59, 130, 246) rgb(243, 244, 246)'
            }}>
              {filteredCities.length === 0 ? (
                <div className="p-8 text-center">
                  <Globe className={`w-12 h-12 mx-auto mb-3 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`} />
                  <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>No se encontraron ciudades</p>
                </div>
              ) : (
                <div className="p-2 space-y-1">
                  {filteredCities.map(city => (
                    <label
                      key={city.id}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all duration-200 border ${
                        selectedCities.includes(city.id)
                          ? (isDarkMode ? 'bg-blue-900/30 border-blue-700' : 'bg-blue-50 border-blue-200')
                          : (isDarkMode ? 'hover:bg-gray-800 border-transparent' : 'hover:bg-gray-100 border-transparent')
                      }`}
                      style={{ display: 'flex', width: '100%' }}
                    >
                      <input
                        type="checkbox"
                        checked={selectedCities.includes(city.id)}
                        onChange={() => toggleCity(city.id)}
                        className="w-5 h-5 rounded border-gray-600 text-blue-600 focus:ring-2 focus:ring-blue-500 cursor-pointer flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className={`font-semibold text-base mt-1 ${
                          selectedCities.includes(city.id)
                            ? (isDarkMode ? 'text-white' : 'text-gray-900')
                            : (isDarkMode ? 'text-gray-300' : 'text-gray-700')
                        }`}>
                          {city.name}
                        </p>
                        <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                          ID: {city.id}
                        </p>
                      </div>
                      {selectedCities.includes(city.id) && (
                        <Check className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                      )}
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`flex-1 py-4 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                  isDarkMode
                    ? 'bg-gray-700 text-white hover:bg-gray-600'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                <ArrowLeft className="w-5 h-5" />
                Atrás
              </button>
              <button
                type="submit"
                disabled={loading || selectedCities.length === 0}
                className="flex-[2] py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-semibold text-lg transition-all duration-200 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Configurando...
                  </>
                ) : (
                  <>
                    Finalizar Configuración
                    <Check className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Modal de límite de ciudades */}
      <LimitModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        isDarkMode={isDarkMode}
      />

      {/* Modal de selección de contratos */}
      <ContractSelectorModal
        isOpen={showContractSelector}
        onClose={() => setShowContractSelector(false)}
        contracts={availableContracts}
        onSelect={handleContractSelected}
        isDarkMode={isDarkMode}
        loading={contractLoading}
      />
    </div>
  );
};

export default OnboardingPage;
