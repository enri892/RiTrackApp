/**
 * User City Management Page
 * TENANT_ADMIN page to manage user-city assignments for granular access control
 *
 * Features:
 * - View all users with their assigned cities
 * - Assign/modify cities for each user
 * - Remove city assignments
 * - Real-time updates
 *
 * @version 2.1.0
 * @since 2025-11-19
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, MapPin, PlusCircle, Trash2, Edit, RefreshCw, AlertCircle, Home } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { getAllUsersWithCities, removeAllCitiesFromUser } from '../services/userCityService';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import UserCityAssignmentModal from '../components/UserCityAssignmentModal';

/**
 * Main User-City Management Page Component
 */
const UserCityManagementPage = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useDarkMode();

  // State
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  /**
   * Load all users with their city assignments
   */
  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const usersData = await getAllUsersWithCities();

      setUsers(usersData || []);
      console.log(`✅ Loaded ${usersData.length} users with city assignments`);
    } catch (err) {
      console.error('❌ Error loading users:', err);
      setError(err.message || 'Error cargando usuarios');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /**
   * Refresh user list
   */
  const handleRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  /**
   * Open assignment modal for a user
   */
  const handleAssignCities = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  /**
   * Handle successful assignment
   */
  const handleAssignmentSuccess = () => {
    setIsModalOpen(false);
    setSelectedUser(null);
    loadUsers(); // Refresh list
  };

  /**
   * Remove all cities from a user (allow access to all cities)
   */
  const handleRemoveAllCities = async (userId) => {
    if (!confirm('¿Deseas eliminar todas las ciudades asignadas? El usuario podrá ver todas las ciudades del tenant.')) {
      return;
    }

    try {
      await removeAllCitiesFromUser(userId);
      loadUsers(); // Refresh list
    } catch (err) {
      console.error('❌ Error removing cities:', err);
      alert('Error eliminando ciudades: ' + err.message);
    }
  };

  /**
   * Navigate back to home
   */
  const handleGoHome = () => {
    navigate('/');
  };

  // Load users on mount
  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDarkMode ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      {/* Header */}
      <div className={`border-b transition-colors duration-300 ${
        isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}>
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            {/* Title */}
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-blue-500/20">
                <Users className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Gestión de Usuarios y Ciudades
                </h1>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Configura qué ciudades puede ver cada usuario
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button
                onClick={handleRefresh}
                variant="outline"
                disabled={refreshing}
                className="gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                Actualizar
              </Button>
              <Button
                onClick={handleGoHome}
                variant="outline"
                className="gap-2"
              >
                <Home className="w-4 h-4" />
                Volver
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Loading State */}
        {loading && !refreshing && (
          <Card className="p-12">
            <div className="flex flex-col items-center gap-4">
              <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
              <p className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>
                Cargando usuarios...
              </p>
            </div>
          </Card>
        )}

        {/* Error State */}
        {error && !loading && (
          <Card className="p-6 border-red-500/50 bg-red-500/10">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-500 mb-1">Error al cargar usuarios</h3>
                <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {error}
                </p>
                <Button
                  onClick={handleRefresh}
                  variant="outline"
                  size="sm"
                  className="mt-3"
                >
                  Reintentar
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Users Table */}
        {!loading && !error && (
          <Card>
            {/* Table Header */}
            <div className={`p-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-500" />
                  <h2 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Usuarios con Asignaciones ({users.length})
                  </h2>
                </div>
              </div>
            </div>

            {/* Table Content */}
            {users.length === 0 ? (
              <div className="p-12 text-center">
                <Users className={`w-12 h-12 mx-auto mb-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`} />
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  No hay usuarios con asignaciones de ciudades
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Usuario ID</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Ciudades Asignadas</TableHead>
                      <TableHead>Cantidad</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.userId}>
                        <TableCell className="font-mono text-sm">
                          {user.userId}
                        </TableCell>
                        <TableCell>
                          {user.userEmail || <span className="text-gray-400 italic">No disponible</span>}
                        </TableCell>
                        <TableCell>
                          {user.assignedCityIds && user.assignedCityIds.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {user.assignedCityIds.slice(0, 5).map((cityId) => (
                                <span
                                  key={cityId}
                                  className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                                    isDarkMode
                                      ? 'bg-blue-900/30 text-blue-300 border border-blue-700/50'
                                      : 'bg-blue-50 text-blue-700 border border-blue-200'
                                  }`}
                                >
                                  {cityId}
                                </span>
                              ))}
                              {user.assignedCityIds.length > 5 && (
                                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                  +{user.assignedCityIds.length - 5} más
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className={`text-sm italic ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                              Sin restricciones (ve todas)
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className={`font-semibold ${
                            user.assignedCityIds && user.assignedCityIds.length > 0
                              ? 'text-blue-500'
                              : isDarkMode ? 'text-gray-500' : 'text-gray-400'
                          }`}>
                            {user.assignedCityIds?.length || 0}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              onClick={() => handleAssignCities(user)}
                              variant="outline"
                              size="sm"
                              className="gap-2"
                            >
                              {user.assignedCityIds && user.assignedCityIds.length > 0 ? (
                                <>
                                  <Edit className="w-4 h-4" />
                                  Modificar
                                </>
                              ) : (
                                <>
                                  <PlusCircle className="w-4 h-4" />
                                  Asignar
                                </>
                              )}
                            </Button>
                            {user.assignedCityIds && user.assignedCityIds.length > 0 && (
                              <Button
                                onClick={() => handleRemoveAllCities(user.userId)}
                                variant="outline"
                                size="sm"
                                className="gap-2 text-red-500 hover:text-red-600 hover:border-red-500"
                              >
                                <Trash2 className="w-4 h-4" />
                                Quitar Todas
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
        )}

        {/* Info Card */}
        <Card className={`mt-6 p-4 ${
          isDarkMode
            ? 'bg-blue-900/20 border-blue-700/50'
            : 'bg-blue-50 border-blue-200'
        }`}>
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className={`font-medium mb-1 ${isDarkMode ? 'text-blue-300' : 'text-blue-700'}`}>
                ¿Cómo funciona el control de acceso por ciudad?
              </p>
              <ul className={`space-y-1 text-xs ${isDarkMode ? 'text-blue-200/80' : 'text-blue-600/90'}`}>
                <li>• Si un usuario tiene ciudades asignadas, solo verá riders de esas ciudades</li>
                <li>• Si un usuario no tiene ciudades asignadas, puede ver todas las ciudades del tenant</li>
                <li>• Puedes asignar múltiples ciudades a cada usuario</li>
                <li>• Los cambios se aplican inmediatamente en todas las búsquedas</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>

      {/* Assignment Modal */}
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
    </div>
  );
};

export default UserCityManagementPage;
