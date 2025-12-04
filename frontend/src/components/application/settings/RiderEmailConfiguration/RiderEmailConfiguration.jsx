/**
 * Rider Email Configuration Component
 * Seccion dentro del modal de configuracion para editar emailDomain, emailBase y nameBase
 * Solo visible para TENANT_ADMIN
 *
 * @version 1.2.0
 * @since 2025-12-04
 */

import { useState, useEffect } from 'react';
import { Mail, User, Save, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { getTenantSettings, updateTenantSettings } from '../../../../services/tenantService';

const RiderEmailConfiguration = () => {
  const [settings, setSettings] = useState({
    emailDomain: '',
    emailBase: '',
    nameBase: ''
  });
  const [originalSettings, setOriginalSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  /**
   * Cargar configuracion actual
   */
  const loadSettings = async () => {
    try {
      setLoading(true);
      setError(null);
      setValidationErrors({});

      const data = await getTenantSettings();
      const currentSettings = {
        emailDomain: data.emailDomain || '',
        emailBase: data.emailBase || '',
        nameBase: data.nameBase || ''
      };
      setSettings(currentSettings);
      setOriginalSettings(currentSettings);
    } catch (err) {
      console.error('Error cargando configuracion:', err);
      setError(err.message || 'Error cargando configuracion');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Guardar configuracion
   */
  const handleSave = async () => {
    // Validar campos vacios
    const errors = {};
    if (!settings.emailDomain.trim()) {
      errors.emailDomain = 'Este campo es obligatorio';
    }
    if (!settings.emailBase.trim()) {
      errors.emailBase = 'Este campo es obligatorio';
    }
    if (!settings.nameBase.trim()) {
      errors.nameBase = 'Este campo es obligatorio';
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      setValidationErrors({});

      // Solo enviar los campos que han cambiado
      const updates = {};
      if (settings.emailDomain.trim() !== originalSettings.emailDomain) {
        updates.emailDomain = settings.emailDomain.trim();
      }
      if (settings.emailBase.trim() !== originalSettings.emailBase) {
        updates.emailBase = settings.emailBase.trim();
      }
      if (settings.nameBase.trim() !== originalSettings.nameBase) {
        updates.nameBase = settings.nameBase.trim();
      }

      if (Object.keys(updates).length === 0) {
        setError('No hay cambios para guardar');
        setSaving(false);
        return;
      }

      await updateTenantSettings(updates);

      const trimmedSettings = {
        emailDomain: settings.emailDomain.trim(),
        emailBase: settings.emailBase.trim(),
        nameBase: settings.nameBase.trim()
      };
      setSettings(trimmedSettings);
      setOriginalSettings(trimmedSettings);
      setSuccess('Configuracion guardada correctamente');

      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error guardando configuracion:', err);
      setError(err.message || 'Error guardando configuracion');
    } finally {
      setSaving(false);
    }
  };

  /**
   * Verificar si hay cambios sin guardar
   */
  const hasChanges = () => {
    return (
      settings.emailDomain.trim() !== originalSettings.emailDomain ||
      settings.emailBase.trim() !== originalSettings.emailBase ||
      settings.nameBase.trim() !== originalSettings.nameBase
    );
  };

  /**
   * Generar preview del email
   */
  const getEmailPreview = () => {
    const domain = settings.emailDomain.trim() || '???';
    const base = settings.emailBase.trim() || '???';
    return `${base}+10001@${domain}`;
  };

  /**
   * Generar preview del nombre
   */
  const getNamePreview = () => {
    const name = settings.nameBase.trim() || '???';
    return `${name} 10001`;
  };

  /**
   * Limpiar error de validacion al escribir
   */
  const handleInputChange = (field, value) => {
    setSettings({ ...settings, [field]: value });
    if (validationErrors[field]) {
      setValidationErrors({ ...validationErrors, [field]: null });
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <div style={{ padding: '24px', color: '#e0e0e0' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                background: 'rgba(59, 130, 246, 0.2)'
              }}
            >
              <Mail style={{ width: '20px', height: '20px', color: '#3b82f6' }} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', color: '#ffffff' }}>
                Configuracion de Riders
              </h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#888888' }}>
                Configura el email y nombre base para la creacion de riders
              </p>
            </div>
          </div>

          <button
            onClick={loadSettings}
            disabled={loading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              background: '#333333',
              border: '1px solid #444444',
              borderRadius: '6px',
              color: '#e0e0e0',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '13px',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => !loading && (e.currentTarget.style.background = '#444444')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#333333')}
          >
            <RefreshCw style={{ width: '14px', height: '14px' }} className={loading ? 'animate-spin' : ''} />
            Actualizar
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{
          padding: '48px',
          textAlign: 'center',
          background: '#0f0f0f',
          borderRadius: '8px',
          border: '1px solid #333333'
        }}>
          <RefreshCw style={{ width: '32px', height: '32px', color: '#3b82f6', margin: '0 auto 16px' }} className="animate-spin" />
          <p style={{ color: '#888888', margin: 0 }}>Cargando configuracion...</p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div style={{
          marginBottom: '16px',
          padding: '16px',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <AlertCircle style={{ width: '20px', height: '20px', color: '#ef4444', flexShrink: 0 }} />
          <p style={{ margin: 0, color: '#ef4444', fontSize: '14px' }}>{error}</p>
        </div>
      )}

      {/* Success */}
      {success && (
        <div style={{
          marginBottom: '16px',
          padding: '16px',
          background: 'rgba(34, 197, 94, 0.1)',
          border: '1px solid rgba(34, 197, 94, 0.3)',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <CheckCircle style={{ width: '20px', height: '20px', color: '#22c55e', flexShrink: 0 }} />
          <p style={{ margin: 0, color: '#22c55e', fontSize: '14px' }}>{success}</p>
        </div>
      )}

      {/* Form */}
      {!loading && (
        <div style={{
          background: '#0f0f0f',
          border: '1px solid #333333',
          borderRadius: '8px',
          padding: '24px'
        }}>
          {/* Email Domain - el dominio despues del @ (gmail.com) */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#ffffff'
            }}>
              Dominio de Email
            </label>
            <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#888888' }}>
              Dominio del correo despues del @ (ej: "gmail.com")
            </p>
            <input
              type="text"
              value={settings.emailDomain}
              onChange={(e) => handleInputChange('emailDomain', e.target.value)}
              placeholder="Ej: gmail.com, outlook.com, miempresa.com"
              className={`!bg-[#1a1a1a] !border !rounded-md !text-white !text-sm !outline-none !w-full !h-[46px] !px-4 !py-3 ${validationErrors.emailDomain ? '!border-red-500' : '!border-[#333]'}`}
            />
            {validationErrors.emailDomain && (
              <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#ef4444' }}>
                {validationErrors.emailDomain}
              </p>
            )}
          </div>

          {/* Email Base - el prefijo antes del + (riders) */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#ffffff'
            }}>
              Prefijo de Email
            </label>
            <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#888888' }}>
              Prefijo del email antes del + (ej: "riders" genera riders+10001@dominio.com)
            </p>
            <input
              type="text"
              value={settings.emailBase}
              onChange={(e) => handleInputChange('emailBase', e.target.value)}
              placeholder="Ej: riders, delivery, empresa"
              className={`!bg-[#1a1a1a] !border !rounded-md !text-white !text-sm !outline-none !w-full !h-[46px] !px-4 !py-3 ${validationErrors.emailBase ? '!border-red-500' : '!border-[#333]'}`}
            />
            {validationErrors.emailBase && (
              <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#ef4444' }}>
                {validationErrors.emailBase}
              </p>
            )}
          </div>

          {/* Name Base */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#ffffff'
            }}>
              Nombre Base
            </label>
            <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#888888' }}>
              Prefijo para los nombres de riders (se anadira un numero automaticamente)
            </p>
            <input
              type="text"
              value={settings.nameBase}
              onChange={(e) => handleInputChange('nameBase', e.target.value)}
              placeholder="Ej: NombreEmpresa"
              className={`!bg-[#1a1a1a] !border !rounded-md !text-white !text-sm !outline-none !w-full !h-[46px] !px-4 !py-3 ${validationErrors.nameBase ? '!border-red-500' : '!border-[#333]'}`}
            />
            {validationErrors.nameBase && (
              <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#ef4444' }}>
                {validationErrors.nameBase}
              </p>
            )}
          </div>

          {/* Preview */}
          <div style={{
            padding: '16px',
            background: 'rgba(59, 130, 246, 0.1)',
            border: '1px solid rgba(59, 130, 246, 0.2)',
            borderRadius: '6px',
            marginBottom: '24px'
          }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: '600', color: '#60a5fa' }}>
              Vista Previa
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail style={{ width: '14px', height: '14px', color: '#3b82f6' }} />
                <span style={{ fontSize: '13px', color: '#888888' }}>Email:</span>
                <span style={{ fontSize: '13px', color: '#ffffff', fontFamily: 'monospace' }}>
                  {getEmailPreview()}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <User style={{ width: '14px', height: '14px', color: '#3b82f6' }} />
                <span style={{ fontSize: '13px', color: '#888888' }}>Nombre:</span>
                <span style={{ fontSize: '13px', color: '#ffffff', fontFamily: 'monospace' }}>
                  {getNamePreview()}
                </span>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={handleSave}
              disabled={saving || !hasChanges()}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                background: hasChanges() ? '#3b82f6' : '#333333',
                border: 'none',
                borderRadius: '6px',
                color: hasChanges() ? '#ffffff' : '#666666',
                cursor: saving || !hasChanges() ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => hasChanges() && !saving && (e.currentTarget.style.background = '#2563eb')}
              onMouseLeave={(e) => hasChanges() && (e.currentTarget.style.background = '#3b82f6')}
            >
              {saving ? (
                <>
                  <RefreshCw style={{ width: '16px', height: '16px' }} className="animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save style={{ width: '16px', height: '16px' }} />
                  Guardar Cambios
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div style={{
        marginTop: '16px',
        padding: '12px',
        background: 'rgba(59, 130, 246, 0.1)',
        border: '1px solid rgba(59, 130, 246, 0.2)',
        borderRadius: '6px',
        display: 'flex',
        gap: '12px'
      }}>
        <AlertCircle style={{ width: '16px', height: '16px', color: '#3b82f6', flexShrink: 0, marginTop: '2px' }} />
        <div style={{ fontSize: '12px' }}>
          <p style={{ margin: '0 0 6px 0', fontWeight: '600', color: '#60a5fa' }}>
            Informacion
          </p>
          <ul style={{ margin: 0, paddingLeft: '16px', color: '#93c5fd', lineHeight: '1.6' }}>
            <li>Esta configuracion se usa al crear nuevos riders automaticamente</li>
            <li>El numero (ej: 10001) se genera automaticamente para cada rider</li>
            <li>Los cambios solo afectan a riders creados despues de guardar</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default RiderEmailConfiguration;
