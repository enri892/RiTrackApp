import React from 'react';
import { CityMultiSelect } from '../shared/CityMultiSelect';

/**
 * Formulario para búsqueda de métricas totales
 */
export const TotalRidersForm = ({
  mode,
  formData,
  onInputChange,
  onSubmit,
  onReset,
  loading,
  // City filter props
  cities,
  selectedCities,
  onToggleCity,
  onToggleAllCities,
  isCityDropdownOpen,
  onToggleCityDropdown,
  onCloseCityDropdown
}) => {
  return (
    <form onSubmit={onSubmit} className="metrics-form">
      {mode === 'daily' ? (
        <div className="form-row">
          <div className="form-group">
            <label>Fecha Inicio *</label>
            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={onInputChange}
              max={new Date().toISOString().split('T')[0]}
              required
            />
          </div>
          <div className="form-group">
            <label>Fecha Fin *</label>
            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={onInputChange}
              max={new Date().toISOString().split('T')[0]}
              min={formData.startDate}
              required
            />
          </div>
        </div>
      ) : (
        <div className="form-group">
          <label>Selecciona Semana *</label>
          <input
            type="week"
            name="week"
            value={formData.week}
            onChange={onInputChange}
            max={new Date().toISOString().split('T')[0]}
            required
          />
        </div>
      )}

      {/* Selector de ciudades */}
      <CityMultiSelect
        cities={cities}
        selectedCities={selectedCities}
        onToggleCity={onToggleCity}
        onToggleAll={onToggleAllCities}
        isOpen={isCityDropdownOpen}
        onToggle={onToggleCityDropdown}
        onClose={onCloseCityDropdown}
      />

      {/* Mensaje de advertencia sobre filtro de ciudades */}
      <div style={{
        marginTop: '10px',
        padding: '8px 12px',
        backgroundColor: '#f8f9fa',
        border: '1px solid #dee2e6',
        borderRadius: '4px',
        fontSize: '12px',
        color: '#6c757d',
        lineHeight: '1.5'
      }}>
        <strong>Nota:</strong> El filtro por ciudad puede fallar ocasionalmente. Si esto le sucede, por favor póngase en contacto con nosotros en{' '}
        <a href="mailto:hargos@hargos.es" style={{ color: '#0066cc', textDecoration: 'none' }}>
          hargos@hargos.es
        </a>
        {' '}enviando, si es posible, la ciudad que falla y su abreviatura que aparece en las métricas.
      </div>

      <div className="form-actions">
        <button
          type="button"
          onClick={onReset}
          className="btn-secondary"
        >
          Limpiar
        </button>
        <button
          type="submit"
          className="btn-primary"
          disabled={loading}
        >
          {loading ? 'Buscando...' : 'Buscar'}
        </button>
      </div>
    </form>
  );
};
