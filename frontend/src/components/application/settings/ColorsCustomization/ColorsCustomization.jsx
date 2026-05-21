import { useState } from 'react';
import { RefreshCw, Palette, Save, X } from 'lucide-react';
import { useCustomColors, STATUS_LABELS } from '../../../../hooks/useCustomColors';
import './ColorsCustomization.css';

/**
 * ColorsCustomization - Componente para personalizar colores de estados de riders
 * Permite a cada tenant personalizar los colores según sus preferencias
 */
const ColorsCustomization = () => {
  const {
    tempColors,
    updateColor,
    resetColor,
    DEFAULT_COLORS,
    tempMapConfig,
    updateMapConfig,
    resetMapConfigItem,
    DEFAULT_MAP_CONFIG,
    saveColors,
    cancelChanges,
    resetColors,
    hasUnsavedChanges
  } = useCustomColors();
  // Estado de secciones expandidas con persistencia en localStorage
  const [expandedSections, setExpandedSections] = useState(() => {
    const saved = localStorage.getItem('colorsCustomization_expandedSections');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (error) {
        return {
          riderStatus: false,
          mapColors: false
        };
      }
    }
    return {
      riderStatus: false,
      mapColors: false
    };
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => {
      const newState = {
        ...prev,
        [section]: !prev[section]
      };
      // Guardar en localStorage
      localStorage.setItem('colorsCustomization_expandedSections', JSON.stringify(newState));
      return newState;
    });
  };

  // Agrupar estados por categorías
  const statusCategories = {
    'Estados Activos': ['working', 'available', 'ready', 'starting'],
    'Estados de Pausa': ['break', 'ending'],
    'Estados Inactivos': ['not_working', 'temp_not_working', 'late'],
    'Otros': ['default']
  };

  return (
    <div className="colors-customization-container">
      {/* Header */}
      <div className="colors-header">
        <div className="colors-title-section">
          <Palette className="colors-icon" />
          <div>
            <h3 className="colors-title">Personalización de Colores</h3>
            <p className="colors-subtitle">
              Personaliza los colores de los estados de riders según tus preferencias
            </p>
          </div>
        </div>

        <div className="header-actions">
          <button
            className="reset-all-button"
            onClick={resetColors}
            title="Restaurar todos los colores por defecto"
          >
            <RefreshCw className="w-4 h-4" />
            Restaurar Todos
          </button>
        </div>
      </div>

      {/* Barra de acciones flotante cuando hay cambios sin guardar */}
      {hasUnsavedChanges && (
        <div className="unsaved-changes-bar">
          <div className="unsaved-message">
            <span>Tienes cambios sin guardar</span>
          </div>
          <div className="action-buttons">
            <button
              className="cancel-button"
              onClick={cancelChanges}
              title="Descartar cambios"
            >
              <X className="w-4 h-4" />
              Cancelar
            </button>
            <button
              className="save-button"
              onClick={saveColors}
              title="Guardar y aplicar cambios"
            >
              <Save className="w-4 h-4" />
              Guardar Cambios
            </button>
          </div>
        </div>
      )}

      {/* Estados de Riders */}
      <div className="color-section">
        <button
          className="section-header"
          onClick={() => toggleSection('riderStatus')}
        >
          <h4 className="section-title">Estados de Riders</h4>
          <span className={`arrow ${expandedSections.riderStatus ? 'expanded' : ''}`}>▼</span>
        </button>

        {expandedSections.riderStatus && (
          <div className="section-content">
            {Object.entries(statusCategories).map(([category, statuses]) => (
              <div key={category} className="category-group">
                <h5 className="category-title">{category}</h5>
                <div className="color-items-grid">
                  {statuses.map(status => (
                    <div key={status} className="color-item">
                      <div className="color-item-header">
                        <label className="color-label">{STATUS_LABELS[status]}</label>
                        <button
                          className="reset-button"
                          onClick={() => resetColor(status)}
                          title="Restaurar color por defecto"
                        >
                          <RefreshCw className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="color-picker-group">
                        {/* Input de color */}
                        <input
                          type="color"
                          value={tempColors[status]}
                          onChange={(e) => updateColor(status, e.target.value)}
                          className="color-input"
                        />

                        {/* Texto del color */}
                        <input
                          type="text"
                          value={tempColors[status]}
                          onChange={(e) => updateColor(status, e.target.value)}
                          className="color-text-input"
                          placeholder="#000000"
                          pattern="^#[0-9A-Fa-f]{6}$"
                        />
                      </div>

                      {/* Indicador si está modificado */}
                      {tempColors[status] !== DEFAULT_COLORS[status] && (
                        <span className="modified-badge">Personalizado</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Colores del Mapa */}
      <div className="color-section">
        <button
          className="section-header"
          onClick={() => toggleSection('mapColors')}
        >
          <h4 className="section-title">Colores del Mapa</h4>
          <span className={`arrow ${expandedSections.mapColors ? 'expanded' : ''}`}>▼</span>
        </button>

        {expandedSections.mapColors && (
          <div className="section-content">
            {/* Configuración de Polígonos/Sombreados */}
            <div className="category-group">
              <h5 className="category-title">Sombreado de Zonas</h5>
              <div className="color-items-grid">
                {/* Color del sombreado */}
                <div className="color-item">
                  <div className="color-item-header">
                    <label className="color-label">Color del Sombreado</label>
                    <button
                      className="reset-button"
                      onClick={() => resetMapConfigItem('polygonColor')}
                      title="Restaurar valor por defecto"
                    >
                      <RefreshCw className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="color-picker-group">
                    <input
                      type="color"
                      value={tempMapConfig.polygonColor}
                      onChange={(e) => updateMapConfig('polygonColor', e.target.value)}
                      className="color-input"
                    />
                    <input
                      type="text"
                      value={tempMapConfig.polygonColor}
                      onChange={(e) => updateMapConfig('polygonColor', e.target.value)}
                      className="color-text-input"
                      placeholder="#3b82f6"
                      pattern="^#[0-9A-Fa-f]{6}$"
                    />
                  </div>

                  {tempMapConfig.polygonColor !== DEFAULT_MAP_CONFIG.polygonColor && (
                    <span className="modified-badge">Personalizado</span>
                  )}
                </div>

                {/* Intensidad del sombreado */}
                <div className="color-item">
                  <div className="color-item-header">
                    <label className="color-label">Intensidad del Sombreado</label>
                    <button
                      className="reset-button"
                      onClick={() => resetMapConfigItem('polygonOpacity')}
                      title="Restaurar valor por defecto"
                    >
                      <RefreshCw className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="slider-group">
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={tempMapConfig.polygonOpacity}
                      onChange={(e) => updateMapConfig('polygonOpacity', parseFloat(e.target.value))}
                      className="slider-input"
                    />
                    <span className="slider-value">{Math.round(tempMapConfig.polygonOpacity * 100)}%</span>
                  </div>

                  {tempMapConfig.polygonOpacity !== DEFAULT_MAP_CONFIG.polygonOpacity && (
                    <span className="modified-badge">Personalizado</span>
                  )}
                </div>
              </div>
            </div>

            {/* Configuración de Rutas de Reparto */}
            <div className="category-group">
              <h5 className="category-title">Líneas de Reparto</h5>
              <div className="color-items-grid">
                {/* Color de líneas */}
                <div className="color-item">
                  <div className="color-item-header">
                    <label className="color-label">Color de Líneas</label>
                    <button
                      className="reset-button"
                      onClick={() => resetMapConfigItem('routeColor')}
                      title="Restaurar valor por defecto"
                    >
                      <RefreshCw className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="color-picker-group">
                    <input
                      type="color"
                      value={tempMapConfig.routeColor}
                      onChange={(e) => updateMapConfig('routeColor', e.target.value)}
                      className="color-input"
                    />
                    <input
                      type="text"
                      value={tempMapConfig.routeColor}
                      onChange={(e) => updateMapConfig('routeColor', e.target.value)}
                      className="color-text-input"
                      placeholder="#3b82f6"
                      pattern="^#[0-9A-Fa-f]{6}$"
                    />
                  </div>

                  {tempMapConfig.routeColor !== DEFAULT_MAP_CONFIG.routeColor && (
                    <span className="modified-badge">Personalizado</span>
                  )}
                </div>

                {/* Grosor de líneas */}
                <div className="color-item">
                  <div className="color-item-header">
                    <label className="color-label">Grosor de Líneas</label>
                    <button
                      className="reset-button"
                      onClick={() => resetMapConfigItem('routeWeight')}
                      title="Restaurar valor por defecto"
                    >
                      <RefreshCw className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="slider-group">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="1"
                      value={tempMapConfig.routeWeight}
                      onChange={(e) => updateMapConfig('routeWeight', parseInt(e.target.value))}
                      className="slider-input"
                    />
                    <span className="slider-value">{tempMapConfig.routeWeight}px</span>
                  </div>

                  {tempMapConfig.routeWeight !== DEFAULT_MAP_CONFIG.routeWeight && (
                    <span className="modified-badge">Personalizado</span>
                  )}
                </div>

                {/* Opacidad de líneas */}
                <div className="color-item">
                  <div className="color-item-header">
                    <label className="color-label">Opacidad de Líneas</label>
                    <button
                      className="reset-button"
                      onClick={() => resetMapConfigItem('routeOpacity')}
                      title="Restaurar valor por defecto"
                    >
                      <RefreshCw className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="slider-group">
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={tempMapConfig.routeOpacity}
                      onChange={(e) => updateMapConfig('routeOpacity', parseFloat(e.target.value))}
                      className="slider-input"
                    />
                    <span className="slider-value">{Math.round(tempMapConfig.routeOpacity * 100)}%</span>
                  </div>

                  {tempMapConfig.routeOpacity !== DEFAULT_MAP_CONFIG.routeOpacity && (
                    <span className="modified-badge">Personalizado</span>
                  )}
                </div>

                {/* Tipo de línea */}
                <div className="color-item">
                  <div className="color-item-header">
                    <label className="color-label">Tipo de Línea</label>
                    <button
                      className="reset-button"
                      onClick={() => resetMapConfigItem('routeDashArray')}
                      title="Restaurar valor por defecto"
                    >
                      <RefreshCw className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="select-group">
                    <select
                      value={tempMapConfig.routeDashArray}
                      onChange={(e) => updateMapConfig('routeDashArray', e.target.value)}
                      className="select-input"
                    >
                      <option value="">Línea Continua</option>
                      <option value="10, 5">Línea Discontinua (Normal)</option>
                      <option value="20, 10">Línea Discontinua (Larga)</option>
                      <option value="5, 5">Línea Discontinua (Corta)</option>
                      <option value="1, 5">Línea Punteada</option>
                      <option value="10, 5, 2, 5">Línea Punto-Raya</option>
                    </select>
                  </div>

                  {tempMapConfig.routeDashArray !== DEFAULT_MAP_CONFIG.routeDashArray && (
                    <span className="modified-badge">Personalizado</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Info footer */}
      <div className="colors-footer">
        <p className="footer-text">
          <strong>Nota:</strong> Los colores se aplican en tiempo real al hacer clic en "Guardar Cambios".
        </p>
      </div>
    </div>
  );
};

export default ColorsCustomization;
