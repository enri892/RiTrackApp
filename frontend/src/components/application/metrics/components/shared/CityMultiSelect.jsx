import React, { useEffect, useRef } from 'react';

/**
 * Selector múltiple de ciudades con dropdown
 */
export const CityMultiSelect = ({
  cities = [],
  selectedCities = [],
  onToggleCity,
  onToggleAll,
  isOpen,
  onOpen,
  onClose,
  onToggle
}) => {
  const containerRef = useRef(null);

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isOpen &&
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  const allSelected = selectedCities.length === cities.length && cities.length > 0;

  return (
    <div className="form-group">
      <label>Filtrar por Ciudad (opcional)</label>
      <div className="custom-select-container" ref={containerRef}>
        {/* Botón trigger */}
        <button
          type="button"
          className="custom-select-trigger"
          onClick={onToggle}
        >
          <span className="select-text">
            {selectedCities.length === 0
              ? 'Todas las ciudades'
              : `${selectedCities.length} ciudad${
                  selectedCities.length > 1 ? 'es' : ''
                } seleccionada${selectedCities.length > 1 ? 's' : ''}`}
          </span>
          <span className="select-arrow">{isOpen ? '▲' : '▼'}</span>
        </button>

        {/* Dropdown */}
        {isOpen && (
          <div className="custom-select-dropdown">
            {/* Header con "seleccionar todas" */}
            <div className="select-dropdown-header">
              <div className="checkbox-option select-all" onClick={onToggleAll}>
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={onToggleAll}
                  onClick={(e) => e.stopPropagation()}
                />
                <span className="checkbox-label">
                  <span className="checkbox-mark"></span>
                  {allSelected ? 'DESELECCIONAR TODAS' : 'SELECCIONAR TODAS'}
                </span>
              </div>
            </div>

            {/* Lista de ciudades */}
            <div className="select-dropdown-options">
              {cities.map((city) => (
                <div
                  key={city.id}
                  className="checkbox-option"
                  onClick={() => onToggleCity(city.code)}
                >
                  <input
                    type="checkbox"
                    checked={selectedCities.includes(city.code)}
                    readOnly
                  />
                  <span className="checkbox-label">
                    <span className="checkbox-mark"></span>
                    <span className="city-name-text">{city.name}</span>
                    <span className="city-code-badge">{city.code}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <small
        style={{
          color: '#888',
          fontSize: '12px',
          marginTop: '5px',
          display: 'block',
        }}
      >
        {selectedCities.length > 0
          ? `Filtrando por: ${selectedCities.join(', ')}`
          : 'Haz clic para seleccionar ciudades'}
      </small>
    </div>
  );
};
