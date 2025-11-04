import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getJWT, getTenantId, clearAuthData } from '../utils/auth';
import { handleApiError } from '../utils/errorHandler';
import { cacheActiveCities } from '../services/tenantService';

/**
 * OnboardingPage - Configuración inicial del tenant
 *
 * Permite al usuario configurar:
 * - Credenciales de Glovo (archivo .pem, clientId, keyId)
 * - Configuración de riders (emailDomain, nameBase, etc.)
 * - Ciudades activas para monitorear
 *
 * NOTA: Ya NO usa orgName de la URL, el tenant se identifica por tenantId en localStorage
 */
const OnboardingPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Credenciales, 2: Ciudades
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [validationResult, setValidationResult] = useState(null);

  // Form data
  const [pemFile, setPemFile] = useState(null);
  const [clientId, setClientId] = useState('');
  const [keyId, setKeyId] = useState('');
  const [emailDomain, setEmailDomain] = useState('');
  const [emailBase, setEmailBase] = useState('gmail.com');
  const [nameBase, setNameBase] = useState('');
  const [selectedCities, setSelectedCities] = useState([]);

  // Validar acceso en el montaje del componente
  useEffect(() => {
    validateAccess();
  }, []);

  const validateAccess = () => {
    const jwt = getJWT();
    const tenantId = getTenantId();

    if (!jwt || !tenantId) {
      console.error('[OnboardingPage] No JWT or tenantId found');
      clearAuthData();
      window.location.href = 'http://localhost:3000/dashboard/applications';
      return;
    }

    console.log('[OnboardingPage] Tenant ID:', tenantId);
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

      const response = await fetch('http://localhost:8080/api/v1/tenant/onboarding/validate-credentials', {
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

        // ===== 🔍 MOSTRAR TODAS LAS CIUDADES EN CONSOLA (PARA DESARROLLO) =====
        console.log('');
        console.log('='.repeat(80));
        console.log('🏙️  TODAS LAS CIUDADES DISPONIBLES EN GLOVO');
        console.log('='.repeat(80));
        console.log('');
        console.log('📊 Total de ciudades:', result.totalCities);
        console.log('');
        console.log('📋 Lista completa de ciudades:');
        console.log('');

        // Imprimir cada ciudad con formato bonito
        result.cities.forEach((city, index) => {
          console.log(`${index + 1}. ${city.name} (${city.country_code})`);
          console.log(`   - ID: ${city.id}`);
          console.log(`   - Código: ${city.code || 'N/A'}`);
          console.log('');
        });

        console.log('='.repeat(80));
        console.log('📦 ARRAY PARA COPIAR (formato JSON):');
        console.log('='.repeat(80));
        console.log(JSON.stringify(result.cities, null, 2));
        console.log('='.repeat(80));
        console.log('');

        // Formato más compacto para copiar fácilmente
        console.log('📦 FORMATO COMPACTO (una línea por ciudad):');
        console.log('='.repeat(80));
        result.cities.forEach(city => {
          console.log(`{ id: ${city.id}, name: "${city.name}", code: "${city.code || 'N/A'}", country: "${city.country_code}" }`);
        });
        console.log('='.repeat(80));
        console.log('');

        setStep(2);
      } else {
        throw new Error('Credenciales inválidas');
      }
    } catch (err) {
      console.error('[Onboarding] Error validando credenciales:', err);
      const errorMessage = await handleApiError(err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleConfigure = async (e) => {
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

      // Agregar ciudades seleccionadas
      selectedCities.forEach(cityId => {
        formData.append('activeCityIds', cityId);
      });

      // Agregar IDs detectados de la validación
      if (validationResult?.companyId) {
        formData.append('companyId', validationResult.companyId);
      }
      if (validationResult?.suggestedContractId) {
        formData.append('contractId', validationResult.suggestedContractId);
      }

      const response = await fetch('http://localhost:8080/api/v1/tenant/onboarding/configure', {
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

      if (result.configured) {
        console.log('[Onboarding] Tenant configurado exitosamente');

        // Guardar ciudades activas en cache para uso dinámico
        if (selectedCities && selectedCities.length > 0) {
          cacheActiveCities(selectedCities);
          console.log('[Onboarding] Ciudades activas guardadas:', selectedCities);
        }

        // Redirigir al dashboard
        navigate('/');
      } else {
        throw new Error('Error en la configuración');
      }
    } catch (err) {
      console.error('[Onboarding] Error configurando tenant:', err);
      const errorMessage = await handleApiError(err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const toggleCity = (cityId) => {
    setSelectedCities(prev =>
      prev.includes(cityId)
        ? prev.filter(id => id !== cityId)
        : [...prev, cityId]
    );
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '1rem',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        maxWidth: '600px',
        width: '100%',
        padding: '2.5rem',
      }}>
        <h1 style={{
          fontSize: '2rem',
          fontWeight: 'bold',
          marginBottom: '1.5rem',
          color: '#333',
        }}>
          🏍️ Configuración Inicial de RiTrack
        </h1>
        <p style={{ color: '#666', marginBottom: '2rem' }}>
          {step === 1
            ? 'Configura tus credenciales de Glovo para empezar'
            : 'Selecciona las ciudades que deseas monitorear'}
        </p>

        {/* Progress indicator */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
          <div style={{
            flex: 1,
            height: '4px',
            backgroundColor: step >= 1 ? '#667eea' : '#e0e0e0',
            borderRadius: '2px',
          }} />
          <div style={{
            flex: 1,
            height: '4px',
            backgroundColor: step >= 2 ? '#667eea' : '#e0e0e0',
            borderRadius: '2px',
          }} />
        </div>

        {error && (
          <div style={{
            backgroundColor: '#fee',
            border: '1px solid #fcc',
            padding: '1rem',
            borderRadius: '0.5rem',
            marginBottom: '1.5rem',
            color: '#c33',
          }}>
            {error}
          </div>
        )}

        {/* Step 1: Credenciales */}
        {step === 1 && (
          <form onSubmit={handleValidateCredentials}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#333' }}>
                Archivo .pem (Clave Privada) *
              </label>
              <input
                type="file"
                accept=".pem"
                onChange={handleFileChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #e0e0e0',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                }}
              />
              {pemFile && (
                <p style={{ color: '#667eea', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                  ✓ {pemFile.name}
                </p>
              )}
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#333' }}>
                Client ID de Glovo *
              </label>
              <input
                type="text"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="ej: arendel-client-id"
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #e0e0e0',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                }}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#333' }}>
                Key ID de Glovo *
              </label>
              <input
                type="text"
                value={keyId}
                onChange={(e) => setKeyId(e.target.value)}
                placeholder="ej: key-12345"
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #e0e0e0',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                }}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#333' }}>
                Dominio de Email *
              </label>
              <input
                type="text"
                value={emailDomain}
                onChange={(e) => setEmailDomain(e.target.value)}
                placeholder="ej: arendeltech"
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #e0e0e0',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                }}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#333' }}>
                Base de Email *
              </label>
              <input
                type="text"
                value={emailBase}
                onChange={(e) => setEmailBase(e.target.value)}
                placeholder="ej: gmail.com"
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #e0e0e0',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                }}
              />
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#333' }}>
                Prefijo de Nombres de Riders *
              </label>
              <input
                type="text"
                value={nameBase}
                onChange={(e) => setNameBase(e.target.value)}
                placeholder="ej: Arendel"
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #e0e0e0',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !pemFile}
              style={{
                width: '100%',
                padding: '1rem',
                backgroundColor: loading || !pemFile ? '#ccc' : '#667eea',
                color: 'white',
                border: 'none',
                borderRadius: '0.5rem',
                fontSize: '1.125rem',
                fontWeight: '600',
                cursor: loading || !pemFile ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Validando...' : 'Validar Credenciales →'}
            </button>
          </form>
        )}

        {/* Step 2: Ciudades */}
        {step === 2 && validationResult && (
          <form onSubmit={handleConfigure}>
            <div style={{
              backgroundColor: '#f0f7ff',
              padding: '1rem',
              borderRadius: '0.5rem',
              marginBottom: '1.5rem',
            }}>
              <p style={{ color: '#333', fontWeight: '600', marginBottom: '0.5rem' }}>
                ✓ Credenciales válidas
              </p>
              <p style={{ color: '#666', fontSize: '0.875rem' }}>
                Company ID: {validationResult.companyId}
              </p>
              <p style={{ color: '#666', fontSize: '0.875rem' }}>
                {validationResult.totalCities} ciudades disponibles
              </p>
            </div>

            <h3 style={{ fontWeight: '600', marginBottom: '1rem', color: '#333' }}>
              Selecciona las ciudades a monitorear:
            </h3>

            <div style={{
              maxHeight: '300px',
              overflowY: 'auto',
              border: '2px solid #e0e0e0',
              borderRadius: '0.5rem',
              padding: '1rem',
              marginBottom: '2rem',
            }}>
              {validationResult.cities.map(city => (
                <label
                  key={city.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0.75rem',
                    cursor: 'pointer',
                    borderRadius: '0.25rem',
                    marginBottom: '0.5rem',
                    backgroundColor: selectedCities.includes(city.id) ? '#f0f7ff' : 'transparent',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedCities.includes(city.id)}
                    onChange={() => toggleCity(city.id)}
                    style={{ marginRight: '0.75rem' }}
                  />
                  <span style={{ fontWeight: selectedCities.includes(city.id) ? '600' : '400', color: '#333' }}>
                    {city.name} ({city.country_code})
                  </span>
                </label>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                type="button"
                onClick={() => setStep(1)}
                style={{
                  flex: 1,
                  padding: '1rem',
                  backgroundColor: '#e0e0e0',
                  color: '#333',
                  border: 'none',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                ← Atrás
              </button>
              <button
                type="submit"
                disabled={loading || selectedCities.length === 0}
                style={{
                  flex: 2,
                  padding: '1rem',
                  backgroundColor: loading || selectedCities.length === 0 ? '#ccc' : '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: loading || selectedCities.length === 0 ? 'not-allowed' : 'pointer',
                }}
              >
                {loading ? 'Configurando...' : 'Finalizar Configuración ✓'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default OnboardingPage;
