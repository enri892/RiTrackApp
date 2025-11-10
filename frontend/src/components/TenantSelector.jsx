import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getJWT, saveAuthData } from '../utils/auth';
import { extractTenantsFromJWT } from '../utils/tenantUtils';

/**
 * TenantSelector Component
 *
 * Muestra una interfaz para que usuarios con acceso a múltiples tenants
 * puedan elegir con cuál desean trabajar.
 *
 * Se muestra cuando:
 * - El usuario tiene acceso a múltiples tenants de RiTrack
 * - No hay un tenantId seleccionado en localStorage
 */
const TenantSelector = () => {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadTenants();
  }, []);

  const loadTenants = () => {
    const jwt = getJWT();
    if (!jwt) {
      console.error('[TenantSelector] No JWT found');
      setLoading(false);
      return;
    }

    const availableTenants = extractTenantsFromJWT(jwt);

    setTenants(availableTenants);
    setLoading(false);
  };

  const handleSelectTenant = (tenant) => {
    const jwt = getJWT();

    // Guardar tenantId seleccionado en localStorage
    saveAuthData(jwt, tenant.tenantId);

    // Redirigir al dashboard
    navigate('/');
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(145deg, #1a1a1a 0%, #0f0f0f 100%)',
      }}>
        <div style={{
          backgroundColor: '#2a2a2a',
          borderRadius: '1rem',
          padding: '2rem',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        }}>
          <p style={{ color: '#888', fontSize: '14px', fontWeight: '500' }}>Cargando organizaciones...</p>
        </div>
      </div>
    );
  }

  if (tenants.length === 0) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(145deg, #1a1a1a 0%, #0f0f0f 100%)',
      }}>
        <div style={{
          backgroundColor: '#2a2a2a',
          borderRadius: '1rem',
          padding: '2.5rem',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          maxWidth: '500px',
          textAlign: 'center',
        }}>
          <h1 style={{ fontSize: '1.5rem', color: '#e0e0e0', marginBottom: '1rem' }}>
            Sin Acceso a RiTrack
          </h1>
          <p style={{ color: '#999', marginBottom: '2rem' }}>
            No tienes acceso a ninguna organización en RiTrack.
            Por favor, contacta con tu administrador.
          </p>
          <button
            onClick={() => window.location.href = 'http://localhost:3000/dashboard/applications'}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: '600',
            }}
          >
            Volver a HargosWeb
          </button>
        </div>
      </div>
    );
  }

  // Si solo hay un tenant, redirigir automáticamente
  if (tenants.length === 1) {
    handleSelectTenant(tenants[0]);
    return null;
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: 'linear-gradient(145deg, #1a1a1a 0%, #0f0f0f 100%)',
      padding: '2rem',
    }}>
      <div style={{
        backgroundColor: '#2a2a2a',
        borderRadius: '1rem',
        boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        maxWidth: '600px',
        width: '100%',
        padding: '2.5rem',
      }}>
        <h1 style={{
          fontSize: '2rem',
          fontWeight: 'bold',
          marginBottom: '0.5rem',
          color: '#e0e0e0',
        }}>
          🏢 Selecciona tu Organización
        </h1>
        <p style={{ color: '#999', marginBottom: '2rem' }}>
          Tienes acceso a múltiples organizaciones. Selecciona una para continuar.
        </p>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}>
          {tenants.map((tenant) => (
            <button
              key={tenant.tenantId}
              onClick={() => handleSelectTenant(tenant)}
              style={{
                padding: '1.5rem',
                backgroundColor: '#1f1f1f',
                border: '2px solid #404040',
                borderRadius: '0.75rem',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#252525';
                e.currentTarget.style.borderColor = '#3b82f6';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#1f1f1f';
                e.currentTarget.style.borderColor = '#404040';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <div>
                  <div style={{
                    fontSize: '1.25rem',
                    fontWeight: '600',
                    color: '#e0e0e0',
                    marginBottom: '0.25rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}>
                    {tenant.orgShortName}
                  </div>
                  <div style={{
                    fontSize: '0.875rem',
                    color: '#999',
                  }}>
                    {tenant.tenantName}
                  </div>
                </div>
                <div style={{
                  padding: '0.4rem 0.8rem',
                  backgroundColor: tenant.role === 'TENANT_ADMIN' ? '#d1fae5' : '#e0e7ff',
                  color: tenant.role === 'TENANT_ADMIN' ? '#065f46' : '#3730a3',
                  borderRadius: '0.375rem',
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  textTransform: 'uppercase',
                }}>
                  {tenant.role === 'TENANT_ADMIN' ? 'Admin' : tenant.role}
                </div>
              </div>
            </button>
          ))}
        </div>

        <div style={{
          marginTop: '2rem',
          paddingTop: '1.5rem',
          borderTop: '1px solid #404040',
        }}>
          <button
            onClick={() => window.location.href = 'http://localhost:3000/dashboard/applications'}
            style={{
              width: '100%',
              padding: '0.75rem',
              backgroundColor: 'transparent',
              color: '#3b82f6',
              border: '2px solid #3b82f6',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: '600',
            }}
          >
            ← Volver a HargosWeb
          </button>
        </div>
      </div>
    </div>
  );
};

export default TenantSelector;
