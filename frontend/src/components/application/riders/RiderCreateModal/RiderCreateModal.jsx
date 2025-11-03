import React, { useState } from 'react';
import './RiderCreateModal.css';
import SuccessModal from '../../success/SuccessModal';
import { getCities, getApiConfig, getStartingPointIds } from '../../../../config/companies';
import { VEHICLE_TYPES, VALIDATION_RULES, getAllRelatedCityIds } from '../../../../utils/constants';
function RiderCreateModal({ isOpen, onClose, company }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [activeTab, setActiveTab] = useState('basic');
    const [successModalData, setSuccessModalData] = useState(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    // Estado completo del formulario
    const [formData, setFormData] = useState({
        // Datos básicos - nombre ahora es opcional
        name: '',
        email: '',
        password: '',
        // Datos opcionales
        bankData: '',
        cityId: '',

        // Contrato
        contract: {
            contractId: '',
            jobTitle: 'RIDER',
            cityId: '',
            vehicleType: '',
            timeZone: 'Europe/Madrid'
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
    const allStartingPoints = getStartingPointIds(company);
    const cities = getCities(company);
    const vehicleTypes = VEHICLE_TYPES;
    const urls = getApiConfig(company);

// Manejar cambios en el formulario
const handleChange = (field, value) => {
    console.log(field, value);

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

    if (field === "contract.cityId") {
        // Cuando se selecciona una ciudad, seleccionar TODOS los starting points de esa ciudad
        // Usar el mapeo de IDs para soportar zone_id y city_id de Glovo
        const relatedCityIds = getAllRelatedCityIds(parseInt(value));

        const cityStartingPoints = allStartingPoints
            .filter(sp => relatedCityIds.includes(sp.city_id))
            .map(sp => sp.id);

        // Actualizar el formulario con la nueva ciudad Y todos sus starting points
        setFormData(prev => ({
            ...prev,
            contract: {
                ...prev.contract,
                cityId: value
            },
            startingPointIds: cityStartingPoints // Seleccionar todos automáticamente
        }));

        return; // Importante: return para no ejecutar el código de abajo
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
            // Validación del teléfono
            const OperationalPhoneToValidate = formData.fields.operational_phone_number.startsWith('+') ? formData.fields.operational_phone_number : `+34${formData.phone.operational_phone_number}`;
            if (!/^\+?[0-9]{9,15}$/.test(OperationalPhoneToValidate)) {
                throw new Error('El teléfono debe tener entre 9 y 15 dígitos');
            }

            // Reemplaza tu sección de construcción del payload con esto:

            // Construir el payload
            const payload = {
                // Campos básicos - nombre y email ahora son opcionales
                ...(formData.name.trim() && { name: formData.name.trim() }),
                ...(formData.email.trim() && { email: formData.email.trim() }),
                password: formData.password,
                // Campos opcionales
                ...(formData.bankData && { bankData: formData.bankData }),
                cityId: parseInt(formData.cityId) || parseInt(formData.contract.cityId) || 902,

                // Contrato - con spread condicional para contractId
                contract: {
                    ...(formData.contract.contractId && {
                        contractId: parseInt(formData.contract.contractId)
                    }),
                    jobTitle: formData.contract.jobTitle || "RIDER",
                    cityId: parseInt(formData.contract.cityId) || 902,
                    vehicleType: formData.contract.vehicleType || "MOTORBIKE",
                    timeZone: formData.contract.timeZone || "Europe/Madrid"
                },

                // Arrays
                vehicleTypeIds: formData.vehicleTypeIds.length > 0
                    ? formData.vehicleTypeIds
                    : [5, 1, 3, 2],

                ...(formData.startingPointIds.length > 0 && {
                    startingPointIds: formData.startingPointIds
                }),
                // Fields - también con spread condicional
                fields: {
                    material_received: formData.fields.material_received || "FALSE",
                    hasbox: formData.fields.hasbox || "FALSE",
                    mcc: formData.fields.mcc || "FALSE",
                    irpf: formData.fields.irpf || "0",
                    religion: formData.fields.religion || "0",
                    operational_phone_number: formData.fields.operational_phone_number,
                    ...(formData.fields.glovo_id && { glovo_id: formData.fields.glovo_id }),
                    ...(formData.fields.dni && { dni: formData.fields.dni }),
                    ...(formData.fields.birth_date && { birth_date: formData.fields.birth_date }),
                    ...(formData.fields.social_security_number && { social_security_number: formData.fields.social_security_number }),
                    ...(formData.fields.iban || formData.bankData ? {
                        iban: formData.fields.iban || formData.bankData
                    } : {})
                }
            };

            const response = await fetch(`${urls.base}/riders/create`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                let errorMessage = 'Error al crear rider';

                // Revisar si hay errores de validación específicos
                if (data.validation_errors) {
                    const validationMessages = Object.entries(data.validation_errors)
                        .map(([field, message]) => {
                            // Traducir nombres de campos al español
                            const fieldNames = {
                                'password': 'Contraseña',
                                'phone': 'Teléfono',
                                'email': 'Email',
                                'name': 'Nombre',
                                'bankData': 'Datos bancarios'
                            };
                            const fieldName = fieldNames[field] || field;
                            return `${fieldName}: ${message}`;
                        })
                        .join(', ');
                    errorMessage = validationMessages;
                }
                // Parsear diferentes tipos de errores del backend
                else if (data.details) {
                    // Errores específicos de la API de Glovo
                    if (data.details.includes('Weak password')) {
                        errorMessage = 'Contraseña débil: debe tener al menos 10 caracteres con mayúscula, minúscula, número y símbolo especial';
                    } else if (data.details.includes('First and last name required')) {
                        errorMessage = 'El nombre debe incluir nombre y apellido';
                    } else if (formData.email && data.details.includes('email or phone number may already be in use')) {
                        errorMessage = 'El email o teléfono ya está en uso. Verifique los datos o deje el email vacío para generar uno automático';
                    } else if (formData.email && data.details.includes('email') && data.details.includes('already be in use')) {
                        errorMessage = 'El email ' + formData.email + ' ya está en uso. Déjelo vacío para generar uno automático o use otro email';
                    } else if (data.details.includes('phone') && data.details.includes('already be in use')) {
                        errorMessage = 'El teléfono ' + formData.phone + ' ya está en uso por otro rider';
                    }
                } else if (data.message && data.message !== 'Por favor revise los datos e intente nuevamente') {
                    errorMessage = data.message;
                }

                throw new Error(errorMessage);
            }

            console.log('✅ Rider creado exitosamente:', data);
            setSuccess(true);

            // Notificar éxito con modal
            if (data.data && data.data.id) {
                const createdName = data.data.name || 'Nombre generado automáticamente';
                const wasAutoGenerated = !formData.name.trim();
                const wasEmailGenerated = !formData.email.trim();

                // Preparar datos para el modal de éxito
                setSuccessModalData({
                    id: data.data.id,
                    name: createdName,
                    email: data.data.email,
                    wasAutoGenerated: wasAutoGenerated
                });
                setShowSuccessModal(true);

                // Emitir evento
                window.dispatchEvent(new CustomEvent('riderCreated', {
                    detail: {
                        rider: data.data,
                        wasNameGenerated: wasAutoGenerated,
                        wasEmailGenerated: wasEmailGenerated
                    }
                }));
            }

        } catch (err) {
            console.error('❌ Error:', err);
            setError(err.message);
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
            bankData: '',
            cityId: '',
            contract: {
                contractId: '',
                jobTitle: 'RIDER',
                cityId: '',
                vehicleType: '',
                timeZone: 'Europe/Madrid'
            },
            vehicleTypeIds: [],
            startingPointIds: [],
            fields: {
                birth_date: '',
                operational_phone_number: '',
                iban: '',
                social_security_number: '',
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
                            Vehículos y Puntos de Inicio
                        </button>
                    </div>

                    {/* Tab: Datos Básicos */}
                    {activeTab === 'basic' && (
                        <div className="form-section">
                            <h3>Información Básica</h3>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Nombre Completo *<span style={{ color: '#888', fontSize: '12px' }}>(opcional)</span></label>
                                    <input
                                        disabled
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => handleChange('name', e.target.value)}
                                        placeholder="Dejar vacío para generar automáticamente"
                                        style={{
                                            opacity: 0.5,
                                        }}
                                    />
                                    <small>Se generará como "Arendel [número]" si no se especifica. Si proporciona nombre, debe incluir apellidos.</small>
                                </div>
                                <div className="form-group">
                                    <label>Email *<span style={{ color: '#888', fontSize: '12px' }}>(opcional)</span></label>
                                    <input
                                        disabled
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => handleChange('email', e.target.value)}
                                        placeholder="Dejar vacío para generar automáticamente"
                                        style={{
                                            opacity: 0.5,
                                        }}
                                    />
                                    <small>Se generará como arendeltech+[número]@gmail.com si no se especifica</small>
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
                                                color: '#888'
                                            }}
                                        >
                                            {showPassword ? '👁️' : '👁️‍🗨️'}
                                        </button>
                                    </div>
                                    <small>Debe incluir: mayúscula, minúscula, número y símbolo especial</small>
                                </div>
                                <div className="form-group">
                                    <label>Teléfono Operativo *</label>
                                    <input
                                        type="tel"
                                        value={formData.fields.operational_phone_number}
                                        onChange={(e) => handleChange('fields.operational_phone_number', e.target.value)}
                                        placeholder="+34612345678"
                                    />
                                    <small>Por defecto igual al principal</small>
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
                >
                    <option value="">Seleccionar ciudad...</option>
                    {cities.map(city => (
                        <option key={city.id} value={city.id}>
                            {city.name} (ID: {city.id})
                        </option>
                    ))}
                </select>
            </div>
            
            <div className="form-group">
                <label>ID del Contrato</label>
                <input
                    disabled
                    type="number"
                    value={formData.contract.contractId}
                    onChange={(e) => handleChange('contract.contractId', e.target.value)}
                    placeholder={company === 'arendel' ? "344 (por defecto)" : "378 (por defecto)"}
                />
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
            
            <div className="form-group">
                <label>Zona Horaria</label>
                <select
                    value={formData.contract.timeZone}
                    onChange={(e) => handleChange('contract.timeZone', e.target.value)}
                >
                    <option value="Europe/Madrid">Madrid</option>
                    <option value="Europe/London">Londres</option>
                    <option value="Europe/Paris">París</option>
                </select>
            </div>

            {/* PUNTOS DE INICIO - OCUPA TODO EL ANCHO Y ALTO NECESARIO */}
<div className="form-group" style={{ gridColumn: '1 / -1' }}>
    {!formData.contract.cityId ? (
        <p className='selection-city-before'>
            Seleccione una ciudad de contrato para escoger sus puntos de inicio.
        </p>
    ) : (
        <>
            <label style={{ 
                fontSize: '15px', 
                fontWeight: '600', 
                color: '#cccccc',
                marginBottom: '10px',
                display: 'block'
            }}>
                Puntos de Inicio
            </label>
            
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                gap: '8px',
                padding: '15px',
                backgroundColor: '#0f0f0f',
                border: '1px solid #333333',
                borderRadius: '6px',
                minHeight: '120px'
                /* Sin maxHeight ni overflow */
            }}>
                {(() => {
                    // Usar mapeo de IDs para soportar zone_id y city_id de Glovo
                    const relatedCityIds = getAllRelatedCityIds(parseInt(formData.contract.cityId));
                    return getStartingPointIds(company)
                        .filter(sp => relatedCityIds.includes(sp.city_id))
                        .map(sp => (
                        <label
                            key={sp.id}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '8px 12px',
                                backgroundColor: formData.startingPointIds.includes(sp.id) 
                                    ? '#262626' : '#0f0f0f',
                                borderRadius: '4px',
                                border: formData.startingPointIds.includes(sp.id)
                                    ? '1px solid #555555' : '1px solid #333333',
                                color: formData.startingPointIds.includes(sp.id) 
                                    ? '#ffffff' : '#cccccc',
                                height: 'fit-content'
                            }}
                            onMouseEnter={(e) => {
                                if (!formData.startingPointIds.includes(sp.id)) {
                                    e.currentTarget.style.backgroundColor = '#1a1a1a';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!formData.startingPointIds.includes(sp.id)) {
                                    e.currentTarget.style.backgroundColor = '#0f0f0f';
                                }
                            }}
                        >
                            <input
                                disabled
                                type="checkbox"
                                value={sp.id}
                                checked={formData.startingPointIds.includes(sp.id)}
                                onChange={(e) => {
                                    const id = parseInt(e.target.value);
                                    if (e.target.checked) {
                                        handleChange('startingPointIds', [...formData.startingPointIds, id]);
                                    } else {
                                        handleChange('startingPointIds', formData.startingPointIds.filter(i => i !== id));
                                    }
                                }}
                                style={{
                                    marginRight: '8px',
                                    width: '16px',
                                    height: '16px',
                                    accentColor: '#666666'
                                }}
                            />
                            <span style={{
                                fontSize: '13px',
                                fontWeight: formData.startingPointIds.includes(sp.id) ? '500' : '400',
                                whiteSpace: 'nowrap'
                            }}>
                                {sp.name}
                            </span>
                        </label>
                    ));
                })()}
            </div>
            
            <small style={{ 
                display: 'block',
                marginTop: '8px',
                color: formData.startingPointIds.length === 0 ? '#ff6b6b' : '#51cf66'
            }}>
                {formData.startingPointIds.length === 0 
                    ? 'Seleccione al menos un punto de inicio para que el rider pueda trabajar'
                    : ` ${formData.startingPointIds.length} punto(s) seleccionado(s)`
                }
            </small>
        </>
    )}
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
                                <div className="form-group">
                                    <label>Teléfono <span style={{ color: '#ff4444' }}>*</span></label>
                                    <input
                                        disabled
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => handleChange('phone', e.target.value)}
                                        placeholder="+34678123456"
                                        required
                                    />
                                    <small>9-15 dígitos (se añadirá +34 si no incluye prefijo)</small>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tab: Vehículos */}
                    {activeTab === 'vehicles' && (
                        <div className="form-section">
                            <h3>Vehículos</h3>

                            <div className="form-group">
                                <label>Tipos de Vehículo Permitidos</label>
                                <div className="checkbox-group">
                                    {vehicleTypes.map(vehicle => (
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
                                <small>Por defecto: [5, 1, 3, 2] - Electric Bicycle, Bicycle, Motorbike, Car</small>
                            </div>
                        </div>
                    )}
                    {/* Botones */}
                    <div className="form-actions">
                        <button type="button" onClick={resetForm} className="btn btn-reset">
                             Limpiar
                        </button>
                        <button type="button" onClick={onClose} className="btn btn-secondary">
                            Cancelar
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Creando...' : 'Crear Rider'}
                        </button>
                    </div>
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