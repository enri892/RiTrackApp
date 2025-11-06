import { useState } from 'react';
import { X, MapPin, Settings } from 'lucide-react';
import { useDarkMode } from '../../../../context/DarkModeContext';
import CitiesConfiguration from '../CitiesConfiguration/CitiesConfiguration';

/**
 * ConfigurationModal - Modal de configuración con menú lateral
 * Sigue la paleta de colores de HargosWeb (azul, no morado)
 */
const ConfigurationModal = ({ isOpen, onClose }) => {
  const { isDarkMode } = useDarkMode();
  const [activeSection, setActiveSection] = useState('cities');

  if (!isOpen) return null;

  const menuItems = [
    { id: 'cities', label: 'Configurar Ciudades', icon: MapPin }
    // Aquí puedes agregar más secciones en el futuro
    // { id: 'general', label: 'General', icon: Settings }
  ];

  return (
    <div className="fixed inset-0 flex items-center justify-center" style={{ zIndex: 9999 }}>
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className={`relative w-[90vw] max-w-6xl h-[85vh] rounded-2xl shadow-2xl overflow-hidden transition-colors duration-300 ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between px-6 py-4 border-b transition-colors duration-300 ${
          isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl transition-colors duration-300 ${
              isDarkMode ? 'bg-blue-600' : 'bg-blue-100'
            }`}>
              <Settings className={`w-6 h-6 ${isDarkMode ? 'text-white' : 'text-blue-600'}`} />
            </div>
            <h2 className={`text-2xl font-bold transition-colors duration-300 ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              Configuración
            </h2>
          </div>

          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition-all duration-200 ${
              isDarkMode
                ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
            }`}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Main Content - Flex Layout */}
        <div className="flex h-[calc(100%-73px)]">
          {/* Left Menu */}
          <div className={`w-64 border-r overflow-y-auto transition-colors duration-300 ${
            isDarkMode ? 'border-gray-700 bg-gray-900/50' : 'border-gray-200 bg-gray-50'
          }`}>
            <nav className="p-4 space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-left ${
                      isActive
                        ? isDarkMode
                          ? 'bg-blue-600 text-white shadow-lg'
                          : 'bg-blue-50 text-blue-600 border border-blue-200'
                        : isDarkMode
                          ? 'text-gray-300 hover:bg-gray-800 hover:text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${
                      isActive
                        ? isDarkMode ? 'text-white' : 'text-blue-600'
                        : isDarkMode ? 'text-gray-400' : 'text-gray-500'
                    }`} />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Content Area */}
          <div className="flex-1 overflow-y-auto">
            {activeSection === 'cities' && <CitiesConfiguration onClose={onClose} />}
            {/* Aquí puedes agregar más secciones en el futuro */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfigurationModal;
