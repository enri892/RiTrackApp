import React, { useState, useEffect } from 'react';
import './RiderCreateModal.css';
import SuccessModal from '../../success/SuccessModal';
import { VEHICLE_TYPES, VALIDATION_RULES } from '../../../../utils/constants';
import { ridersApi } from '../../../../services/api';
import { getTenantSettings, getRiderLimitInfo } from '../../../../services/tenantService';
import { ALL_GLOVO_CITIES_RAW } from '../../../../utils/glovoCities';

function RiderCreateModal({ isOpen, onClose }) {
    const [loading, setLoading] = useState(false);
    const [loadingSettings, setLoadingSettings] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [activeTab, setActiveTab] = useState('basic');
    const [successModalData, setSuccessModalData] = useState(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    // Estados para configuración dinámica del tenant
    const [tenantSettings, setTenantSettings] = useState(null);
    const [availableCities, setAvailableCities] = useState([]);
    const [allStartingPoints, setAllStartingPoints] = useState([]);

    // ✅ NUEVO: Estado para límite de riders
    const [riderLimitInfo, setRiderLimitInfo] = useState(null);
    const [isBlocked, setIsBlocked] = useState(false);
    // Estado completo del formulario
    const [formData, setFormData] = useState({
        // Datos básicos - nombre ahora es opcional
        name: '',
        email: '',
        password: '',
        phone: '',
        // Datos opcionales
        bankData: '',
        cityId: '',

        // Contrato
        contract: {
            jobTitle: 'RIDER',
            cityId: '',
            vehicleType: ''
        },

        // Arrays
        vehicleTypeIds: [],
        startingPointIds: [],

        // Fields adicionales
        fields: {
            glovo_id: '',
            dni: '',
            birth_date: '',
            address_city: '',
            address_postcode: '',
            address_street: '',
            operational_phone_number: '',
            iban: '',
            social_security_number: '',
            hasbox: 'FALSE',
            material_received: 'FALSE',
            mcc: 'FALSE',
            irpf: '0',
            religion: '0'
        }
    });

    // Cargar configuración del tenant dinámicamente
    useEffect(() => {
        const loadTenantConfiguration = async () => {
            if (!isOpen) return;

            setLoadingSettings(true);
            setError('');

            try {
                // Obtener configuración del tenant desde el backend
                const settings = await getTenantSettings();
                setTenantSettings(settings);

                // Filtrar ciudades disponibles basándose en las ciudades activas del tenant
                const cities = settings.activeCityIds
                    .map(cityId => ALL_GLOVO_CITIES_RAW[cityId])
                    .filter(Boolean);
                setAvailableCities(cities);

                // Obtener starting points de todas las ciudades activas
                // Nota: Los starting points se obtendrán dinámicamente desde Glovo API
                // Por ahora usamos una lista vacía hasta implementar el endpoint
                setAllStartingPoints([]);

                // ✅ NUEVO: Verificar límite de riders
                const limitInfo = await getRiderLimitInfo();
                setRiderLimitInfo(limitInfo);

                // Bloquear si el warning ha expirado
                if (limitInfo.warning && limitInfo.warning.isExpired) {
                    setIsBlocked(true);
                    setError(`No puedes crear más riders. Has excedido el límite de tu plan (${limitInfo.warning.excessCount} riders de más) y el período de gracia ha expirado. Por favor, actualiza tu plan en HargosWeb.`);
                } else if (limitInfo.warning && !limitInfo.warning.isExpired) {
                    // Mostrar advertencia pero permitir creación
                    const daysRemaining = Math.ceil((new Date(limitInfo.warning.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
                    setError(`ADVERTENCIA: Has excedido tu límite de riders en ${limitInfo.warning.excessCount}. Tienes ${daysRemaining} días restantes de período de gracia. Actualiza tu plan pronto.`);
                } else {
                    setIsBlocked(false);
                }

            } catch (err) {
                setError('Error al cargar la configuración del tenant. Por favor, intente nuevamente.');
            } finally {
                setLoadingSettings(false);
            }
        };

        loadTenantConfiguration();
    }, [isOpen]);

// Manejar cambios en el formulario
const handleChange = (field, value) => {

    // Validar campos de teléfono: solo números y + al inicio
    if (field === 'phone' || field === 'fields.operational_phone_number') {
        // Permitir solo números y + al inicio
        value = value.replace(/[^0-9+]/g, '');
        // Permitir + solo al inicio
        if (value.indexOf('+') > 0) {
            value = value.replace(/\+/g, '');
        }
        // Solo un + permitido
        const plusCount = (value.match(/\+/g) || []).length;
        if (plusCount > 1) {
            value = '+' + value.replace(/\+/g, '');
        }
    }

    // Ciudad: solo actualizar el cityId, sin relación con starting points
    if (field === "contract.cityId") {
        setFormData(prev => ({
            ...prev,
            contract: {
                ...prev.contract,
                cityId: value
            }
        }));
        return;
    }
    
    if (field.includes('.')) {
        const parts = field.split('.');
        if (parts[0] === 'contract') {
            setFormData(prev => ({
                ...prev,
                contract: {
                    ...prev.contract,
                    [parts[1]]: value
                }
            }));
        } else if (parts[0] === 'fields') {
            setFormData(prev => ({
                ...prev,
                fields: {
                    ...prev.fields,
                    [parts[1]]: value
                }
            }));
        }
    } else {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    }
};

    // Manejar selección de tipos de vehículo
    const handleVehicleTypeChange = (vehicleId) => {
        setFormData(prev => ({
            ...prev,
            vehicleTypeIds: prev.vehicleTypeIds.includes(vehicleId)
                ? prev.vehicleTypeIds.filter(id => id !== vehicleId)
                : [...prev.vehicleTypeIds, vehicleId]
        }));
    };

    // Cerrar modal de éxito
    const handleCloseSuccessModal = () => {
        setShowSuccessModal(false);
        setSuccessModalData(null);
        onClose();
        resetForm();
    };

    // Enviar el formulario
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess(false);

        try {
            // VALIDACIÓN OPCIONAL DEL NOMBRE - solo si se proporciona
            if (formData.name.trim()) {
                const nameParts = formData.name.trim().split(' ');
                if (nameParts.length < 2) {
                    throw new Error('Si especifica un nombre, debe incluir nombre y apellido (ej: Juan García)');
                }
            }

            // Validación de la contraseña ANTES de enviar
            if (formData.password.length < 10) {
                throw new Error('La contraseña debe tener al menos 10 caracteres');
            }
            if (!VALIDATION_RULES.password.regex.test(formData.password)) {
                throw new Error(VALIDATION_RULES.password.message);
            }

            // Validación del teléfono principal si se proporciona
            if (formData.phone && formData.phone.trim()) {
                const phoneToValidate = formData.phone.startsWith('+') ? formData.phone : `+34${formData.phone}`;
                if (!/^\+?[0-9]{9,15}$/.test(phoneToValidate)) {
                    throw new Error('El teléfono principal debe tener entre 9 y 15 dígitos');
                }
            }

            // Validación del teléfono operativo si se proporciona
            if (formData.fields.operational_phone_number && formData.fields.operational_phone_number.trim()) {
                const operationalPhoneToValidate = formData.fields.operational_phone_number.startsWith('+')
                    ? formData.fields.operational_phone_number
                    : `+34${formData.fields.operational_phone_number}`;
                if (!/^\+?[0-9]{9,15}$/.test(operationalPhoneToValidate)) {
                    throw new Error('El teléfono operativo debe tener entre 9 y 15 dígitos');
                }
            }

            // Construir el payload según el formato esperado por RiderCreateDto
            const payload = {
                // Campos básicos - nombre y email se generan automáticamente en el backend
                // NO enviar name ni email para que el backend los genere
                password: formData.password,

                // Teléfono principal (phone_number en el backend)
                ...(formData.phone && formData.phone.trim() && {
                    phone: formData.phone.startsWith('+') ? formData.phone : `+34${formData.phone}`
                }),

                // Campos opcionales
                ...(formData.bankData && formData.bankData.trim() && { bankData: formData.bankData }),
                ...(formData.cityId && { cityId: parseInt(formData.cityId) }),

                // Contrato (requerido)
                contract: {
                    // startAt y contractId se generan automáticamente en el backend
                    jobTitle: formData.contract.jobTitle || "RIDER",
                    cityId: parseInt(formData.contract.cityId),
                    ...(formData.contract.vehicleType && formData.contract.vehicleType.trim() && {
                        vehicleType: formData.contract.vehicleType
                    })
                },

                // Arrays opcionales
                ...(formData.vehicleTypeIds.length > 0 && {
                    vehicleTypeIds: formData.vehicleTypeIds
                }),
                ...(formData.startingPointIds.length > 0 && {
                    startingPointIds: formData.startingPointIds
                }),

                // Fields personalizados como objeto plano (el backend los procesa)
                ...(Object.keys(formData.fields).some(key => formData.fields[key]) && {
                    fields: Object.entries(formData.fields)
                        .filter(([_, value]) => value && value.trim && value.trim() !== '')
                        .reduce((acc, [key, value]) => {
                            acc[key] = value;
                            return acc;
                        }, {})
                })
            };

            // Usar el servicio de API en lugar de fetch directo
            const response = await ridersApi.create(payload);

            // El servicio de API ya maneja errores y lanza excepciones
            // Si llegamos aquí, el rider fue creado exitosamente
            // La respuesta tiene estructura: { data: { id, name, email, ... }, message: "..." }
            const riderData = response.data;

            setSuccess(true);

            // Notificar éxito con modal
            if (riderData && riderData.id) {
                const createdName = riderData.name || 'Nombre generado automáticamente';

                // El nombre y email SIEMPRE se generan automáticamente ahora
                const wasAutoGenerated = true;
                const wasEmailGenerated = true;

                // Preparar datos para el modal de éxito
                setSuccessModalData({
                    id: riderData.id,
                    name: createdName,
                    email: riderData.email,
                    phone: riderData.phone || riderData.phone_number || 'No especificado',
                    wasAutoGenerated: wasAutoGenerated
                });
                setShowSuccessModal(true);

                // Emitir evento
                window.dispatchEvent(new CustomEvent('riderCreated', {
                    detail: {
                        rider: riderData,
                        wasNameGenerated: wasAutoGenerated,
                        wasEmailGenerated: wasEmailGenerated
                    }
                }));
            }

        } catch (err) {
            // ✅ NUEVO: Manejo especial para error 403 (límite de riders excedido)
            if (err.status === 403 || err.message.toLowerCase().includes('límite') || err.message.toLowerCase().includes('limit')) {
                setError('❌ Límite de riders alcanzado. No puedes crear más riders con tu plan actual. Por favor, actualiza tu suscripción en HargosWeb para aumentar el límite.');
            } else {
                setError(err.message);
            }
        } finally {
            setLoading(false);
        }
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            name: '',
            email: '',
            password: '',
            phone: '',
            bankData: '',
            cityId: '',
            contract: {
                jobTitle: 'RIDER',
                cityId: '',
                vehicleType: ''
            },
            vehicleTypeIds: [],
            startingPointIds: [],
            fields: {
                glovo_id: '',
                dni: '',
                birth_date: '',
                address_city: '',
                address_postcode: '',
                address_street: '',
                operational_phone_number: '',
                iban: '',
                social_security_number: '',
                hasbox: 'FALSE',
                material_received: 'FALSE',
                mcc: 'FALSE',
                irpf: '0',
                religion: '0'
            }
        });
        setError('');
        setSuccess(false);
        setActiveTab('basic');
    };

    if (!isOpen) return null;

    return (
        <>
            <div className="modal-overlay" onClick={onClose} />

            <div className="modal-container create-rider-modal">
                <div className="modal-header">
                    <h2>Crear Nuevo Rider</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>

                <form onSubmit={handleSubmit} className="modal-body create-rider-form">
                    {/* Mensajes */}
                    {error && (
                        <div className="alert alert-error">
                            ❌ {error}
                        </div>
                    )}
                    {success && !showSuccessModal && (
                        <div className="alert alert-success">
                            ✅ Rider creado exitosamente
                        </div>
                    )}

                    {/* Advertencia cuando quedan pocos riders disponibles (2% o menos) */}
                    {riderLimitInfo && riderLimitInfo.limit && (() => {
                        const remaining = riderLimitInfo.limit - riderLimitInfo.currentCount;
                        const remainingPercentage = (remaining / riderLimitInfo.limit) * 100;
                        if (remaining > 0 && remainingPercentage <= 2) {
                            return (
                                <div className="alert alert-warning" style={{
                                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                                    borderLeft: '4px solid #f59e0b',
                                    padding: '12px 16px',
                                    marginBottom: '16px',
                                    borderRadius: '4px',
                                    color: '#f59e0b',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px'
                                }}>
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                                        <path d="M12 2L1 21H23L12 2Z" fill="#f59e0b" fillOpacity="0.2" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M12 9V13" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round"/>
                                        <circle cx="12" cy="17" r="1" fill="#f59e0b"/>
                                    </svg>
                                    <span>
                                        <strong>Advertencia:</strong> Te quedan solo <strong>{remaining}</strong> {remaining === 1 ? 'rider disponible' : 'riders disponibles'} antes de alcanzar el límite de tu plan ({riderLimitInfo.currentCount}/{riderLimitInfo.limit}).
                                    </span>
                                </div>
                            );
                        }
                        return null;
                    })()}

                    {/* Tabs */}
                    <div className="tabs-navigation">
                        <button
                            type="button"
                            className={activeTab === 'basic' ? 'active' : ''}
                            onClick={() => setActiveTab('basic')}
                        >
                            Datos Básicos
                        </button>
                        <button
                            type="button"
                            className={activeTab === 'contract' ? 'active' : ''}
                            onClick={() => setActiveTab('contract')}
                        >
                            Contrato
                        </button>
                        <button
                            type="button"
                            className={activeTab === 'personal' ? 'active' : ''}
                            onClick={() => setActiveTab('personal')}
                        >
                            Info Personal
                        </button>
                        <button
                            type="button"
                            className={activeTab === 'vehicles' ? 'active' : ''}
                            onClick={() => setActiveTab('vehicles')}
                        >
                            Vehículos
                        </button>
                    </div>

                    {/* Tab: Datos Básicos */}
                    {activeTab === 'basic' && (
                        <div className="form-section">
                            <h3>Información Básica</h3>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Nombre Completo <span style={{ color: '#888', fontSize: '12px' }}>(se genera automáticamente)</span></label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => handleChange('name', e.target.value)}
                                        placeholder="Se generará automáticamente al crear"
                                        disabled
                                        style={{
                                            backgroundColor: '#1a1a1a',
                                            cursor: 'not-allowed',
                                            opacity: 0.6
                                        }}
                                    />
                                    <small>El nombre se genera automáticamente por el sistema</small>
                                </div>
                                <div className="form-group">
                                    <label>Email <span style={{ color: '#888', fontSize: '12px' }}>(se genera automáticamente)</span></label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => handleChange('email', e.target.value)}
                                        placeholder="Se generará automáticamente al crear"
                                        disabled
                                        style={{
                                            backgroundColor: '#1a1a1a',
                                            cursor: 'not-allowed',
                                            opacity: 0.6
                                        }}
                                    />
                                    <small>El email se genera automáticamente por el sistema</small>
                                </div>
                                <div className="form-group">
                                    <label>Contraseña *</label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            value={formData.password}
                                            onChange={(e) => handleChange('password', e.target.value)}
                                            placeholder="Mínimo 10 caracteres"
                                            required
                                            style={{ paddingRight: '40px' }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            style={{
                                                position: 'absolute',
                                                right: '10px',
                                                top: '50%',
                                                transform: 'translateY(-50%)',
                                                background: 'transparent',
                                                border: 'none',
                                                cursor: 'pointer',
                                                color: '#888',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                padding: '4px'
                                            }}
                                            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                        >
                                            {showPassword ? (
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                                                    <line x1="1" y1="1" x2="23" y2="23"/>
                                                </svg>
                                            ) : (
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                                    <circle cx="12" cy="12" r="3"/>
                                                </svg>
                                            )}
                                        </button>
                                    </div>
                                    <small>Debe incluir: mayúscula, minúscula, número y símbolo especial</small>
                                </div>
                                <div className="form-group">
                                    <label>Teléfono Principal <span style={{ color: '#888', fontSize: '12px' }}>(opcional)</span></label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => handleChange('phone', e.target.value)}
                                        placeholder="+34612345678"
                                    />
                                    <small>9-15 dígitos (se añadirá +34 si no incluye prefijo)</small>
                                </div>
                                <div className="form-group">
                                    <label>Teléfono Operativo <span style={{ color: '#888', fontSize: '12px' }}>(opcional)</span></label>
                                    <input
                                        type="tel"
                                        value={formData.fields.operational_phone_number}
                                        onChange={(e) => handleChange('fields.operational_phone_number', e.target.value)}
                                        placeholder="+34612345678"
                                    />
                                    <small>Por defecto igual al principal si no se especifica</small>
                                </div>
                                <div className="form-group">
                                    <label>IBAN / Datos Bancarios</label>
                                    <input
                                        type="text"
                                        value={formData.bankData}
                                        onChange={(e) => handleChange('bankData', e.target.value)}
                                        placeholder="ES1234567890123456789012"
                                    />
                                </div>

                            </div>
                        </div>
                    )}

                    {/* Tab: Contrato */}
{activeTab === 'contract' && (
    <div className="form-section">
        <h3>Información del Contrato</h3>
        <div className="form-grid">
            <div className="form-group">
                <label>Ciudad del Contrato <span style={{ color: '#ff4444' }}>*</span></label>
                <select
                    value={formData.contract.cityId}
                    onChange={(e) => handleChange('contract.cityId', e.target.value)}
                    required
                    disabled={loadingSettings}
                >
                    <option value="">
                        {loadingSettings ? 'Cargando ciudades...' : 'Seleccionar ciudad...'}
                    </option>
                    {availableCities.map(city => (
                        <option key={city.id} value={city.id}>
                            {city.name} (ID: {city.id})
                        </option>
                    ))}
                </select>
                {!loadingSettings && availableCities.length === 0 && (
                    <small style={{ color: '#ff6b6b' }}>
                        No hay ciudades configuradas para este tenant. Configure las ciudades en ajustes.
                    </small>
                )}
            </div>

            <div className="form-group">
                <label>Puesto / Job Title</label>
                <input
                    type="text"
                    value={formData.contract.jobTitle}
                    onChange={(e) => handleChange('contract.jobTitle', e.target.value)}
                    placeholder="RIDER"
                />
            </div>
        </div>
    </div>
)}
                    {/* Tab: Info Personal */}
                    {activeTab === 'personal' && (
                        <div className="form-section">
                            <h3>Información Personal</h3>
                            <div className="form-grid">

                                <div className="form-group">
                                    <label>Fecha de Nacimiento</label>
                                    <input
                                        type="date"
                                        value={formData.fields.birth_date}
                                        onChange={(e) => handleChange('fields.birth_date', e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Número Seguridad Social</label>
                                    <input
                                        type="text"
                                        value={formData.fields.social_security_number}
                                        onChange={(e) => handleChange('fields.social_security_number', e.target.value)}
                                        placeholder="281234567890"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>IBAN (en fields)</label>
                                    <input
                                        type="text"
                                        value={formData.fields.iban}
                                        onChange={(e) => handleChange('fields.iban', e.target.value)}
                                        placeholder="ES1234567890123456789012"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tab: Vehículos */}
                    {activeTab === 'vehicles' && (
                        <div className="form-section">
                            <h3>Vehículos</h3>

                            {loadingSettings ? (
                                <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                                    Cargando vehículos disponibles...
                                </div>
                            ) : (
                                <div className="form-group">
                                    <label>Tipos de Vehículo Permitidos</label>
                                    {VEHICLE_TYPES && VEHICLE_TYPES.length > 0 ? (
                                        <div className="checkbox-group">
                                            {VEHICLE_TYPES.map(vehicle => (
                                                <label key={vehicle.id} className="checkbox-label"
                                                    style={{ display: 'flex', alignItems: 'center', fontSize: 17 }}
                                                >
                                                    <input
                                                        style={{ marginRight: 5 }}
                                                        type="checkbox"
                                                        checked={formData.vehicleTypeIds.includes(vehicle.id)}
                                                        onChange={() => handleVehicleTypeChange(vehicle.id)}
                                                    />
                                                    {vehicle.name}
                                                </label>
                                            ))}
                                        </div>
                                    ) : (
                                        <p style={{ color: '#ff6b6b' }}>
                                            No hay tipos de vehículo configurados para este tenant.
                                        </p>
                                    )}
                                    <small>Seleccione los tipos de vehículo que el rider podrá usar</small>
                                </div>
                            )}
                        </div>
                    )}
                    {/* Botones */}
                    <div className="form-actions">
                        <button type="button" onClick={resetForm} className="btn btn-reset" disabled={isBlocked}>
                             Limpiar
                        </button>
                        <button type="button" onClick={onClose} className="btn btn-secondary">
                            Cancelar
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading || isBlocked}>
                            {loading ? 'Creando...' : isBlocked ? '🔒 Bloqueado - Actualiza tu Plan' : 'Crear Rider'}
                        </button>
                    </div>

                    {/* ✅ NUEVO: Mensaje de ayuda si está bloqueado */}
                    {isBlocked && (
                        <div style={{
                            marginTop: '15px',
                            padding: '12px',
                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: '8px',
                            textAlign: 'center'
                        }}>
                            <p style={{ margin: 0, color: '#ef4444', fontSize: '14px' }}>
                                Para crear más riders, actualiza tu plan en{' '}
                                <a
                                    href="https://hargos.es/products"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ color: '#ef4444', fontWeight: 'bold', textDecoration: 'underline' }}
                                >
                                    HargosWeb
                                </a>
                            </p>
                        </div>
                    )}
                </form>
            </div>

            {/* Modal de Éxito */}
            <SuccessModal
                isOpen={showSuccessModal}
                onClose={handleCloseSuccessModal}
                riderData={successModalData}
            />
        </>
    );
}

export default RiderCreateModal;