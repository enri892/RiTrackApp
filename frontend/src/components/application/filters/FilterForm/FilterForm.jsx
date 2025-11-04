import React, { useState, useEffect } from 'react';
import { getCities } from '../../../../config/companies';
import { RIDER_STATUS, CONTRACT_TYPES } from '../../../../utils/constants';

function FilterForm({ formData, onFormChange, onSearch, onClearFilters, company }) {
    const CITIES = getCities(company);
    const [cityName, setCityName] = useState('');

    // Sincronizar el nombre de la ciudad con el ID del formData
    useEffect(() => {
        if (formData.cityId) {
            const city = CITIES.find(c => c.id === formData.cityId);
            setCityName(city ? city.name : '');
        } else {
            setCityName('');
        }
    }, [formData.cityId, CITIES]);

    const inputStyle = {
        color: '#e0e0e0',
        border: '1px solid #404040',
        padding: '10px 12px',
        borderRadius: '6px',
        width: '100%'
    };

    const labelStyle = {
        color: '#a0a0a0',
        fontSize: '12px',
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    };

    // Manejar el cambio en el input de ciudad
    const handleCityChange = (e) => {
        const value = e.target.value;
        setCityName(value);

        // Buscar si el nombre coincide con alguna ciudad
        const city = CITIES.find(c =>
            c.name.toLowerCase() === value.toLowerCase()
        );

        // Enviar el ID si encuentra coincidencia, o vacío si no
        onFormChange({
            target: {
                name: 'cityId',
                value: city ? city.id : ''
            }
        });
    };

    // Función para manejar el submit del formulario
    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("🔍 Submit del formulario con datos:", formData);
        onSearch();
    };

    // Función para manejar el botón de búsqueda
    const handleSearchClick = (e) => {
        e.preventDefault();
        console.log("🔍 Click en botón buscar con datos:", formData);
        onSearch();
    };

    // Función para manejar el botón de limpiar
    const handleClearClick = (e) => {
        e.preventDefault();
        console.log("🗑️ Click en botón limpiar");
        setCityName('');
        onClearFilters();
    };

    // Crear el placeholder dinámico para ciudades
    const getCityPlaceholder = () => {
        if (CITIES.length === 0) return "No hay ciudades disponibles";

        const cityNames = CITIES.map(city => city.name).slice(0, 3);
        const displayNames = cityNames.length > 3
            ? `${cityNames.join(', ')}...`
            : cityNames.join(', ');

        return `Ej: ${displayNames}`;
    };

    return (
        <div style={{
            padding: '20px',
            backgroundColor: '#2d2d2d',
            borderBottom: '1px solid #404040'
        }}>
            <form id="riderForm" style={{
                color: '#e0e0e0',
                backgroundColor: '#1a1a1a',
                padding: '20px',
                borderRadius: '8px',
                border: '1px solid #404040'
            }} onSubmit={handleSubmit}>

                {/* Header con información de empresa */}
                <div style={{
                    marginBottom: '20px',
                    paddingBottom: '15px',
                    borderBottom: '1px solid #404040'
                }}>
                    <h3 style={{
                        margin: 0,
                        color: '#3b82f6',
                        fontSize: '16px',
                        fontWeight: '600'
                    }}>
                        Filtros para {company?.toUpperCase() || 'EMPRESA'}
                    </h3>
                    <p style={{
                        margin: '5px 0 0 0',
                        color: '#888888',
                        fontSize: '12px'
                    }}>
                        {CITIES.length} ciudades disponibles
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <p style={{ margin: 0 }}>
                        <label htmlFor="employeeId" style={labelStyle}>ID del Rider:</label>
                        <input
                            type="text"
                            id="employeeId"
                            name="employeeId"
                            value={formData.employeeId || ""}
                            onChange={onFormChange}
                            placeholder="Ej: 1234"
                            style={inputStyle}
                        />
                    </p>

                    <p style={{ margin: 0 }}>
                        <label htmlFor="name" style={labelStyle}>Nombre:</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name || ""}
                            onChange={onFormChange}
                            placeholder="Ej: Juan"
                            style={inputStyle}
                        />
                    </p>

                    <p style={{ margin: 0 }}>
                        <label htmlFor="phone" style={labelStyle}>Teléfono:</label>
                        <input
                            type="text"
                            id="phone"
                            name="phone"
                            value={formData.phone || ""}
                            onChange={onFormChange}
                            placeholder="Ej: 678123456"
                            style={inputStyle}
                        />
                    </p>
                    <p style={{ margin: 0 }}>
                        <label htmlFor="email" style={labelStyle}>Email:</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email || ""}
                            onChange={onFormChange}
                            placeholder="Ej: usuario@gmail.com"
                            style={inputStyle}
                        />
                    </p>
                    <p style={{ margin: 0 }}>
                        <label htmlFor="city" style={labelStyle}>
                            Ciudad ({company?.toUpperCase()}):
                        </label>
                        <input
                            type="text"
                            id="city"
                            name="city"
                            value={cityName}
                            onChange={handleCityChange}
                            placeholder={getCityPlaceholder()}
                            style={inputStyle}
                            list="cityOptions"
                        />
                        {/* Datalist para autocompletado */}
                        <datalist id="cityOptions">
                            {CITIES.map(city => (
                                <option key={city.id} value={city.name} />
                            ))}
                        </datalist>
                    </p>

                    <p style={{ margin: 0 }}>
                        <label htmlFor="contractType" style={labelStyle}>Tipo Contrato:</label>
                        <select
                            id="contractType"
                            name="contractType"
                            onChange={onFormChange}
                            value={formData.contractType || ""}
                            style={{
                                ...inputStyle,
                                cursor: 'pointer'
                            }}
                        >
                            <option value="">Todos</option>
                            <option value="FULL_TIME">Tiempo Completo</option>
                            <option value="PART_TIME">Tiempo Parcial</option>
                        </select>
                    </p>

                    <p style={{ margin: 0 }}>
                        <label htmlFor="status" style={labelStyle}>Estado:</label>
                        <select id="status" name="status" onChange={onFormChange} value={formData.status || ""}>
                            <option value="">Todos</option>
                            {Object.values(RIDER_STATUS).map(status => (
                                <option key={status.value} value={status.value}>
                                    {status.label}
                                </option>
                            ))}
                        </select>
                    </p>

                    <p style={{ margin: 0 }}>
                        <label htmlFor="hasActiveDelivery" style={labelStyle}>Delivery:</label>
                        <select
                            id="hasActiveDelivery"
                            name="hasActiveDelivery"
                            onChange={onFormChange}
                            value={formData.hasActiveDelivery || ""}
                            style={{
                                ...inputStyle,
                                cursor: 'pointer'
                            }}
                        >
                            <option value="">Todos</option>
                            <option value="active">Con entrega activa</option>
                            <option value="desactive">Sin entrega activa</option>
                        </select>
                    </p>

                    {/* Espacio vacío para mantener el grid 2x2 */}
                    <p></p>
                </div>

                {/* Información adicional sobre ciudades disponibles */}
                {CITIES.length > 0 && (
                    <div style={{
                        marginTop: '15px',
                        padding: '10px',
                        backgroundColor: '#252525',
                        borderRadius: '6px',
                        fontSize: '11px',
                        color: '#888888'
                    }}>
                        <strong style={{ color: '#a0a0a0' }}>Ciudades disponibles:</strong>{' '}
                        {CITIES.map(city => city.name).join(', ')}
                    </div>
                )}

                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                    <button
                        type="button"
                        onClick={handleSearchClick}
                        style={{
                            flex: 1,
                            padding: '12px 20px',
                            backgroundColor: '#007bff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '600',
                            transition: 'all 0.3s'
                        }}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#0056b3'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#007bff'}
                    >
                        Buscar
                    </button>
                    <button
                        type="button"
                        onClick={handleClearClick}
                        style={{
                            padding: '12px 20px',
                            backgroundColor: '#6c757d',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '600',
                            transition: 'all 0.3s'
                        }}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#5a6268'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#6c757d'}
                    >
                        Limpiar
                    </button>
                </div>
            </form>
        </div>
    );
}

export default FilterForm;