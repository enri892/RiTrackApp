/**
 * User City Management Component
 * Sección dentro del modal de configuración para asignar ciudades a usuarios
 * Solo visible para TENANT_ADMIN
 *
 * @version 2.1.0
 * @since 2025-11-19
 */

import { useState, useEffect } from 'react';
import { Users, MapPin, PlusCircle, Trash2, Edit, RefreshCw, AlertCircle } from 'lucide-react';
import { getAllUsersWithCities, removeAllCitiesFromUser } from '../../../../services/userCityService';
import UserCityAssignmentModal from '../../../UserCityAssignmentModal';

const UserCityManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmDeleteModal, setConfirmDeleteModal] = useState({ isOpen: false, userId: null, userEmail: null });

  /**
   * Cargar usuarios con ciudades asignadas
   */
  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const usersData = await getAllUsersWithCities();
      setUsers(usersData || []);
    } catch (err) {
      console.error('❌ Error cargando usuarios:', err);
      setError(err.message || 'Error cargando usuarios');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /**
   * Refresh
   */
  const handleRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  /**
   * Abrir modal de asignación
   */
  const handleAssignCities = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  /**
   * Después de asignar con éxito
   */
  const handleAssignmentSuccess = () => {
    setIsModalOpen(false);
    setSelectedUser(null);
    loadUsers();
  };

  /**
   * Abrir modal de confirmación para eliminar todas las ciudades
   */
  const handleRemoveAllCities = (userId, userEmail) => {
    setConfirmDeleteModal({ isOpen: true, userId, userEmail });
  };

  /**
   * Confirmar y ejecutar eliminación de todas las ciudades
   */
  const confirmRemoveAllCities = async () => {
    const { userId } = confirmDeleteModal;

    try {
      await removeAllCitiesFromUser(userId);
      setConfirmDeleteModal({ isOpen: false, userId: null, userEmail: null });
      loadUsers();
    } catch (err) {
      console.error('❌ Error eliminando ciudades:', err);
      alert('Error eliminando ciudades: ' + err.message);
    }
  };

  // Cargar al montar
  useEffect(() => {
    loadUsers();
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
              <Users style={{ width: '20px', height: '20px', color: '#3b82f6' }} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', color: '#ffffff' }}>
                Asignar Ciudades a Usuarios
              </h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#888888' }}>
                Configura qué ciudades puede ver cada usuario
              </p>
            </div>
          </div>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              background: '#333333',
              border: '1px solid #444444',
              borderRadius: '6px',
              color: '#e0e0e0',
              cursor: refreshing ? 'not-allowed' : 'pointer',
              fontSize: '13px',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => !refreshing && (e.currentTarget.style.background = '#444444')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#333333')}
          >
            <RefreshCw style={{ width: '14px', height: '14px' }} className={refreshing ? 'animate-spin' : ''} />
            Actualizar
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && !refreshing && (
        <div style={{
          padding: '48px',
          textAlign: 'center',
          background: '#0f0f0f',
          borderRadius: '8px',
          border: '1px solid #333333'
        }}>
          <RefreshCw style={{ width: '32px', height: '32px', color: '#3b82f6', margin: '0 auto 16px' }} className="animate-spin" />
          <p style={{ color: '#888888', margin: 0 }}>Cargando usuarios...</p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div style={{
          padding: '16px',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'start',
          gap: '12px'
        }}>
          <AlertCircle style={{ width: '20px', height: '20px', color: '#ef4444', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <h4 style={{ margin: '0 0 4px 0', color: '#ef4444', fontSize: '14px', fontWeight: '600' }}>
              Error al cargar usuarios
            </h4>
            <p style={{ margin: 0, color: '#e0e0e0', fontSize: '13px' }}>{error}</p>
            <button
              onClick={handleRefresh}
              style={{
                marginTop: '12px',
                padding: '6px 12px',
                background: '#333333',
                border: '1px solid #444444',
                borderRadius: '4px',
                color: '#e0e0e0',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              Reintentar
            </button>
          </div>
        </div>
      )}

      {/* Tabla de usuarios */}
      {!loading && !error && (
        <>
          <div style={{
            background: '#0f0f0f',
            border: '1px solid #333333',
            borderRadius: '8px',
            overflow: 'hidden'
          }}>
            {/* Table Header */}
            <div style={{
              padding: '12px 16px',
              background: '#1a1a1a',
              borderBottom: '1px solid #333333',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <MapPin style={{ width: '16px', height: '16px', color: '#3b82f6' }} />
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff' }}>
                Usuarios con Asignaciones ({users.length})
              </span>
            </div>

            {/* Table Body */}
            {users.length === 0 ? (
              <div style={{ padding: '48px', textAlign: 'center' }}>
                <Users style={{ width: '48px', height: '48px', color: '#444444', margin: '0 auto 16px' }} />
                <p style={{ margin: 0, fontSize: '13px', color: '#888888' }}>
                  No hay usuarios con asignaciones de ciudades
                </p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #333333' }}>
                      <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#888888', textTransform: 'uppercase' }}>
                        Usuario ID
                      </th>
                      <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#888888', textTransform: 'uppercase' }}>
                        Email
                      </th>
                      <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#888888', textTransform: 'uppercase' }}>
                        Ciudades
                      </th>
                      <th style={{ padding: '12px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: '#888888', textTransform: 'uppercase' }}>
                        Cantidad
                      </th>
                      <th style={{ padding: '12px', textAlign: 'right', fontSize: '12px', fontWeight: '600', color: '#888888', textTransform: 'uppercase' }}>
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.userId} style={{ borderBottom: '1px solid #2a2a2a' }}>
                        <td style={{ padding: '12px', fontFamily: 'monospace', fontSize: '13px', color: '#e0e0e0' }}>
                          {user.userId}
                        </td>
                        <td style={{ padding: '12px', fontSize: '13px', color: '#e0e0e0' }}>
                          {user.userEmail || <span style={{ color: '#666666', fontStyle: 'italic' }}>No disponible</span>}
                        </td>
                        <td style={{ padding: '12px' }}>
                          {user.assignedCityIds && user.assignedCityIds.length > 0 ? (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                              {user.assignedCityIds.slice(0, 5).map((cityId) => (
                                <span
                                  key={cityId}
                                  style={{
                                    display: 'inline-block',
                                    padding: '4px 8px',
                                    background: 'rgba(59, 130, 246, 0.2)',
                                    border: '1px solid rgba(59, 130, 246, 0.3)',
                                    borderRadius: '4px',
                                    fontSize: '12px',
                                    color: '#60a5fa',
                                    fontWeight: '500'
                                  }}
                                >
                                  {cityId}
                                </span>
                              ))}
                              {user.assignedCityIds.length > 5 && (
                                <span style={{ fontSize: '12px', color: '#888888', alignSelf: 'center' }}>
                                  +{user.assignedCityIds.length - 5} más
                                </span>
                              )}
                            </div>
                          ) : (
                            <span style={{ fontSize: '12px', color: '#666666', fontStyle: 'italic' }}>
                              Sin restricciones (ve todas)
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '12px', textAlign: 'center' }}>
                          <span style={{
                            fontSize: '14px',
                            fontWeight: '600',
                            color: user.assignedCityIds && user.assignedCityIds.length > 0 ? '#3b82f6' : '#666666'
                          }}>
                            {user.assignedCityIds?.length || 0}
                          </span>
                        </td>
                        <td style={{ padding: '12px' }}>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                            <button
                              onClick={() => handleAssignCities(user)}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '6px 12px',
                                background: '#333333',
                                border: '1px solid #444444',
                                borderRadius: '4px',
                                color: '#e0e0e0',
                                cursor: 'pointer',
                                fontSize: '12px',
                                fontWeight: '500',
                                transition: 'all 0.2s'
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.background = '#444444'}
                              onMouseLeave={(e) => e.currentTarget.style.background = '#333333'}
                            >
                              {user.assignedCityIds && user.assignedCityIds.length > 0 ? (
                                <>
                                  <Edit style={{ width: '14px', height: '14px' }} />
                                  Modificar
                                </>
                              ) : (
                                <>
                                  <PlusCircle style={{ width: '14px', height: '14px' }} />
                                  Asignar
                                </>
                              )}
                            </button>
                            {user.assignedCityIds && user.assignedCityIds.length > 0 && (
                              <button
                                onClick={() => handleRemoveAllCities(user.userId, user.userEmail)}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  padding: '6px 12px',
                                  background: 'transparent',
                                  border: '1px solid #444444',
                                  borderRadius: '4px',
                                  color: '#ef4444',
                                  cursor: 'pointer',
                                  fontSize: '12px',
                                  fontWeight: '500',
                                  transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                                  e.currentTarget.style.borderColor = '#ef4444';
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.background = 'transparent';
                                  e.currentTarget.style.borderColor = '#444444';
                                }}
                              >
                                <Trash2 style={{ width: '14px', height: '14px' }} />
                                Quitar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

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
                ¿Cómo funciona?
              </p>
              <ul style={{ margin: 0, paddingLeft: '16px', color: '#93c5fd', lineHeight: '1.6' }}>
                <li>Si un usuario tiene ciudades asignadas, solo verá riders de esas ciudades</li>
                <li>Si no tiene ciudades asignadas, puede ver todas las ciudades del tenant</li>
                <li>Los cambios se aplican inmediatamente en búsquedas y filtros</li>
              </ul>
            </div>
          </div>
        </>
      )}

      {/* Modal de Asignación */}
      {isModalOpen && selectedUser && (
        <UserCityAssignmentModal
          user={selectedUser}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedUser(null);
          }}
          onSuccess={handleAssignmentSuccess}
        />
      )}

      {/* Modal de Confirmación para Eliminar Todas las Ciudades */}
      {confirmDeleteModal.isOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10001,
            padding: '20px'
          }}
          onClick={() => setConfirmDeleteModal({ isOpen: false, userId: null, userEmail: null })}
        >
          <div
            style={{
              background: '#1a1a1a',
              borderRadius: '12px',
              maxWidth: '480px',
              width: '100%',
              border: '1px solid #333333',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                padding: '20px 24px',
                borderBottom: '1px solid #333333',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  background: 'rgba(239, 68, 68, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <AlertCircle style={{ width: '20px', height: '20px', color: '#ef4444' }} />
              </div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: '#ffffff' }}>
                Eliminar Todas las Ciudades
              </h3>
            </div>

            {/* Body */}
            <div style={{ padding: '24px' }}>
              <p style={{ margin: '0 0 16px 0', fontSize: '14px', color: '#e0e0e0', lineHeight: '1.6' }}>
                ¿Deseas eliminar todas las ciudades asignadas al usuario{' '}
                <strong style={{ color: '#60a5fa' }}>{confirmDeleteModal.userEmail}</strong>?
              </p>
              <div
                style={{
                  padding: '12px',
                  background: 'rgba(59, 130, 246, 0.1)',
                  border: '1px solid rgba(59, 130, 246, 0.2)',
                  borderRadius: '6px',
                  fontSize: '13px',
                  color: '#93c5fd',
                  lineHeight: '1.5'
                }}
              >
                <strong style={{ color: '#60a5fa' }}>Nota:</strong> El usuario podrá ver todas las ciudades del tenant
                después de esta acción.
              </div>
            </div>

            {/* Footer */}
            <div
              style={{
                padding: '16px 24px',
                borderTop: '1px solid #333333',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '12px'
              }}
            >
              <button
                onClick={() => setConfirmDeleteModal({ isOpen: false, userId: null, userEmail: null })}
                style={{
                  padding: '8px 16px',
                  background: '#333333',
                  border: '1px solid #444444',
                  borderRadius: '6px',
                  color: '#e0e0e0',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#444444')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '#333333')}
              >
                Cancelar
              </button>
              <button
                onClick={confirmRemoveAllCities}
                style={{
                  padding: '8px 16px',
                  background: '#ef4444',
                  border: '1px solid #dc2626',
                  borderRadius: '6px',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#dc2626')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '#ef4444')}
              >
                Eliminar Ciudades
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserCityManagement;
