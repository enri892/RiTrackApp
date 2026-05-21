import React from 'react';

/**
 * Formulario para búsqueda de métricas de rider específico
 */
export const SpecificRiderForm = ({
  formData,
  onInputChange,
  onSubmit,
  onReset,
  loading
}) => {
  return (
    <form onSubmit={onSubmit} className="metrics-form">
      <div className="form-group">
        <label>ID del Rider *</label>
        <input
          type="number"
          name="riderId"
          value={formData.riderId}
          onChange={onInputChange}
          placeholder="Ej: 4123708"
          required
        />
      </div>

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
