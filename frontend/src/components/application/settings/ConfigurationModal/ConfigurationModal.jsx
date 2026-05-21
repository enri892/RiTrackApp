import { useState } from 'react';
import { X, MapPin, Settings, Palette, Shield, Users, Mail } from 'lucide-react';
import CitiesConfiguration from '../CitiesConfiguration/CitiesConfiguration';
import ColorsCustomization from '../ColorsCustomization/ColorsCustomization';
import ServicesConfiguration from '../ServicesConfiguration/ServicesConfiguration';
import UserCityManagement from '../UserCityManagement/UserCityManagement';
import RiderEmailConfiguration from '../RiderEmailConfiguration/RiderEmailConfiguration';
import { hasRole, getCurrentUser } from '../../../../utils/auth';

/**
 * ConfigurationModal - Modal de configuración con menú lateral (desktop) / tabs (móvil)
 * Utiliza la paleta de colores negro mate y gris de la aplicación
 * Responsive: En móvil el menú lateral se convierte en tabs horizontales
 */
const ConfigurationModal = ({ isOpen, onClose }) => {
  const [activeSection, setActiveSection] = useState('colors');

  if (!isOpen) return null;

  // Verificar si es TENANT_ADMIN
  const isTenantAdmin = hasRole('TENANT_ADMIN');
  const currentUser = getCurrentUser();

  // Menu items - Asignar Ciudades y Config Riders solo visible para TENANT_ADMIN
  const menuItems = [
    { id: 'colors', label: 'Personalización de Colores', icon: Palette },
    { id: 'cities', label: 'Configurar Ciudades', icon: MapPin },
    { id: 'services', label: 'Servicios', icon: Shield },
    ...(isTenantAdmin ? [
      { id: 'user-cities', label: 'Asignar Ciudades a Usuarios', icon: Users },
      { id: 'rider-config', label: 'Configuración de Riders', icon: Mail }
    ] : [])
  ];

  return (
    <div className="fixed inset-0 flex items-center justify-center p-0 sm:p-4" style={{ zIndex: 9999 }}>
      {/* Overlay */}
      <div
        className="absolute inset-0 backdrop-blur-sm transition-opacity duration-300"
        style={{ background: 'rgba(0, 0, 0, 0.75)' }}
        onClick={onClose}
      />

      {/* Modal Container */}
      <div
        className="relative w-full h-full sm:w-[95vw] sm:max-w-6xl sm:h-[90vh] overflow-hidden transition-colors duration-300"
        style={{
          background: '#1a1a1a',
          borderRadius: window.innerWidth < 640 ? '0' : '8px',
          border: '1px solid #333333',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)'
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 transition-colors duration-300"
          style={{
            background: '#1a1a1a',
            borderBottom: '1px solid #333333'
          }}
        >
          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl transition-colors duration-300"
              style={{ background: '#3b82f6' }}
            >
              <Settings className="w-5 h-5 sm:w-6 sm:h-6" style={{ color: '#ffffff' }} />
            </div>
            <div>
              <h2
                className="text-lg sm:text-2xl font-bold transition-colors duration-300"
                style={{ color: '#ffffff' }}
              >
                Configuración
              </h2>
              <p style={{ fontSize: '12px', color: '#888', margin: 0 }}>
                {isTenantAdmin ? 'Administrador' : 'Usuario'}: {currentUser?.email || 'N/A'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 sm:p-2 rounded-lg transition-all duration-200"
            style={{
              color: '#888888',
              background: 'transparent'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#333333';
              e.currentTarget.style.color = '#ffffff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = '#888888';
            }}
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Mobile Tabs - Solo visible en móvil */}
        <div
          className="block sm:hidden overflow-x-auto"
          style={{
            background: '#0f0f0f',
            borderBottom: '1px solid #333333'
          }}
        >
          <nav className="flex px-2 py-2 gap-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all duration-200 whitespace-nowrap text-sm"
                  style={{
                    background: isActive ? '#444444' : 'transparent',
                    color: isActive ? '#ffffff' : '#888888',
                    border: 'none',
                    cursor: 'pointer',
                    minWidth: 'fit-content'
                  }}
                >
                  <Icon
                    className="w-4 h-4"
                    style={{ color: isActive ? '#ffffff' : '#888888' }}
                  />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Main Content - Flex Layout */}
        <div className="flex h-[calc(100%-110px)] sm:h-[calc(100%-73px)]">
          {/* Left Menu - Solo visible en desktop */}
          <div
            className="hidden sm:block w-64 overflow-y-auto transition-colors duration-300"
            style={{
              borderRight: '1px solid #333333',
              background: '#0f0f0f'
            }}
          >
            <nav className="p-4 space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-left"
                    style={{
                      background: isActive ? '#444444' : 'transparent',
                      color: isActive ? '#ffffff' : '#888888',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.background = '#333333';
                        e.currentTarget.style.color = '#ffffff';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = '#888888';
                      }
                    }}
                  >
                    <Icon
                      className="w-5 h-5"
                      style={{ color: isActive ? '#ffffff' : '#888888' }}
                    />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Content Area */}
          <div className="flex-1 overflow-y-auto">
            {activeSection === 'cities' && <CitiesConfiguration onClose={onClose} />}
            {activeSection === 'services' && <ServicesConfiguration onClose={onClose} />}
            {activeSection === 'colors' && <ColorsCustomization />}
            {activeSection === 'user-cities' && isTenantAdmin && <UserCityManagement />}
            {activeSection === 'rider-config' && isTenantAdmin && <RiderEmailConfiguration />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfigurationModal;
