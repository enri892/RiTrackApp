/**
 * useRidersFilter Hook
 * Dynamic multi-tenant hook for rider filtering and management
 * NO HARDCODED COMPANIES - Fully dynamic based on JWT tenant context
 */

import { useState, useEffect, useCallback } from 'react';
import { ridersApi, ApiError } from '../../../../../services/api';
import { DEFAULT_PAGE_SIZE } from '../../../../../utils/constants';
import { getTenantId } from '../../../../../utils/auth';

const useRidersFilter = () => {
  // Main states
  const [riders, setRiders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [pageSize] = useState(DEFAULT_PAGE_SIZE);

  // Filter states
  const [isFiltered, setIsFiltered] = useState(false);
  const [lastAppliedFilters, setLastAppliedFilters] = useState(null);

  // Export modal state
  const [exportModalState, setExportModalState] = useState({
    isOpen: false,
    loading: false,
    progress: { currentPage: 0, totalPages: 0, downloadedRiders: 0, estimatedTotal: 0 },
    message: '',
    type: null,
    totalRiders: 0
  });

  // Get current tenant ID
  const currentTenantId = getTenantId();

  // Form data state (persisted in localStorage per tenant)
  const [formData, setFormData] = useState(() => {
    const savedTenantId = localStorage.getItem('ritrack_filter_tenantId');

    // Si el tenant cambió, no cargar los filtros guardados
    if (savedTenantId !== currentTenantId?.toString()) {
      localStorage.removeItem('ritrack_filter_formData');
      localStorage.removeItem('ritrack_filter_idrider');
      localStorage.setItem('ritrack_filter_tenantId', currentTenantId?.toString() || '');
      return {
        employeeId: '',
        name: '',
        phone: '',
        email: '',
        cityId: '',
        contractType: '',
        status: '',
        hasActiveDelivery: ''
      };
    }

    const saved = localStorage.getItem('ritrack_filter_formData');
    return saved ? JSON.parse(saved) : {
      employeeId: '',
      name: '',
      phone: '',
      email: '',
      cityId: '',
      contractType: '',
      status: '',
      hasActiveDelivery: ''
    };
  });

  // ID rider state (persisted in localStorage per tenant)
  const [idrider, setIdRider] = useState(() => {
    const savedTenantId = localStorage.getItem('ritrack_filter_tenantId');

    // Si el tenant cambió, no cargar el ID guardado
    if (savedTenantId !== currentTenantId?.toString()) {
      return '';
    }

    const saved = localStorage.getItem('ritrack_filter_idrider');
    return saved || '';
  });

  // Save formData to localStorage
  useEffect(() => {
    localStorage.setItem('ritrack_filter_formData', JSON.stringify(formData));
  }, [formData]);

  // Save idrider to localStorage
  useEffect(() => {
    localStorage.setItem('ritrack_filter_idrider', idrider);
  }, [idrider]);

  // Load initial data on mount
  useEffect(() => {
    loadInitialData();
  }, []);

  /**
   * Update pagination state from API response
   */
  const updatePaginationState = useCallback((data) => {
    if (data && data.content && Array.isArray(data.content)) {
      setRiders(data.content);
      setCurrentPage(data.page);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
      return true;
    } else {
      setRiders([]);
      setCurrentPage(0);
      setTotalPages(0);
      setTotalElements(0);
      return false;
    }
  }, []);

  /**
   * Load initial data (unfiltered, just paginated)
   */
  const loadInitialData = async (page = 0) => {
    setLoading(true);
    setError(null);
    setIsFiltered(false);

    try {
      const data = await ridersApi.search({
        page,
        size: pageSize
      });

      const success = updatePaginationState(data);
      if (success) {
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setError('Sesión expirada. Por favor, vuelve a iniciar sesión.');
        } else if (err.status === 403) {
          setError('No tienes permisos para acceder a esta información.');
        } else {
          setError(err.message);
        }
      } else {
        setError('Error al cargar los datos. Verifica que el servidor esté funcionando.');
      }

      updatePaginationState({ content: [] });
    } finally {
      setLoading(false);
    }
  };

  /**
   * Main filter function
   * @param {string} id - If provided, searches by rider ID
   * @param {number} page - Page number
   */
  const filter = async (id, page = 0) => {
    setLoading(true);
    setError(null);

    try {
      let filters = {
        page,
        size: pageSize
      };

      let hasActiveFilters = false;

      // If searching by rider ID
      if (id) {
        if (idrider === '') {
          setIsFiltered(false);
          await loadInitialData(0);
          return;
        }

        if (!/^\d+$/.test(idrider)) {
          setError('El ID del rider debe ser un número válido');
          setLoading(false);
          updatePaginationState({ content: [] });
          return;
        }

        filters.riderId = parseInt(idrider);
        hasActiveFilters = true;
        setLastAppliedFilters({ riderId: idrider });
        setIdRider('');
      }
      // If searching by form filters
      else if (id === undefined) {
        const fieldMapping = {
          employeeId: 'riderId',
          name: 'name',
          phone: 'phone',
          email: 'email',
          status: 'status',
          cityId: 'cityId',
          hasActiveDelivery: 'hasActiveDelivery',
          contractType: 'contractType'
        };

        const appliedFilters = {};

        for (const [formField, apiParam] of Object.entries(fieldMapping)) {
          const value = formData[formField];

          if (value && value.toString().trim() !== '') {
            hasActiveFilters = true;

            // Handle boolean fields
            if (formField === 'hasActiveDelivery') {
              if (value === 'active') {
                filters[apiParam] = true;
                appliedFilters[formField] = 'true';
              } else if (value === 'desactive') {
                filters[apiParam] = false;
                appliedFilters[formField] = 'false';
              }
            }
            // Handle numeric fields
            else if (formField === 'employeeId' || formField === 'cityId') {
              filters[apiParam] = parseInt(value);
              appliedFilters[formField] = value.toString().trim();
            }
            // Handle string fields
            else {
              filters[apiParam] = value.toString().trim();
              appliedFilters[formField] = value.toString().trim();
            }
          }
        }

        if (hasActiveFilters) {
          setLastAppliedFilters(appliedFilters);
        }
      }

      setIsFiltered(hasActiveFilters);


      const data = await ridersApi.search(filters);

      const success = updatePaginationState(data);

      if (success) {
        if (data.content.length === 0) {
          setError('No se encontraron riders con los criterios especificados');
        } else {
        }
      }

    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 400) {
          setError('Parámetros de búsqueda inválidos');
        } else if (err.status === 404) {
          setError('No se encontraron riders');
        } else {
          setError(err.message);
        }
      } else {
        setError('Error al realizar la búsqueda');
      }

      updatePaginationState({ content: [] });
    } finally {
      setLoading(false);
    }
  };

  /**
   * Change page (handles both filtered and unfiltered states)
   */
  const changePage = (newPage) => {
    if (newPage < 0 || newPage >= totalPages) {
      return;
    }

    if (isFiltered && lastAppliedFilters) {
      filter(undefined, newPage);
    } else {
      loadInitialData(newPage);
    }
  };

  /**
   * Reset filters and reload initial data
   */
  const resetFilters = () => {
    setFormData({
      employeeId: '',
      name: '',
      phone: '',
      email: '',
      cityId: '',
      contractType: '',
      status: '',
      hasActiveDelivery: ''
    });
    setIdRider('');
    setIsFiltered(false);
    setLastAppliedFilters(null);
    setError(null);
    loadInitialData(0);
  };

  /**
   * Export riders to CSV
   */
  const exportToCSV = async () => {
    setExportModalState(prev => ({
      ...prev,
      isOpen: true,
      loading: true,
      message: 'Preparando exportación...',
      type: 'info'
    }));

    try {
      // Calculate total pages needed
      const estimatedTotal = totalElements; // Siempre usar totalElements del estado

      // ⚠️ WORKAROUND: El backend ignora el parámetro size y siempre devuelve 10 items
      // Usar el pageSize real del backend (10) en lugar del deseado (100)
      const actualPageSize = pageSize; // pageSize del estado (DEFAULT_PAGE_SIZE = 10)
      const totalPagesToFetch = Math.ceil(estimatedTotal / actualPageSize);

      let allRiders = [];

      // Fetch all pages
      for (let page = 0; page < totalPagesToFetch; page++) {
        setExportModalState(prev => ({
          ...prev,
          progress: {
            currentPage: page + 1,
            totalPages: totalPagesToFetch,
            downloadedRiders: allRiders.length,
            estimatedTotal
          },
          message: `Descargando página ${page + 1} de ${totalPagesToFetch}...`
        }));

        // ✅ FIX: Construir filtros correctamente con mapeo de campos
        let filters = { page, size: actualPageSize };

        if (isFiltered && lastAppliedFilters) {
          // Mapear campos del formulario a campos de la API
          const fieldMapping = {
            employeeId: 'riderId',
            name: 'name',
            phone: 'phone',
            email: 'email',
            status: 'status',
            cityId: 'cityId',
            hasActiveDelivery: 'hasActiveDelivery',
            contractType: 'contractType',
            riderId: 'riderId' // Si viene directamente de la búsqueda rápida
          };

          for (const [formField, apiParam] of Object.entries(fieldMapping)) {
            const value = lastAppliedFilters[formField];

            if (value !== undefined && value !== null && value.toString().trim() !== '') {
              // Handle boolean fields
              if (formField === 'hasActiveDelivery') {
                filters[apiParam] = value === 'true' || value === true;
              }
              // Handle numeric fields
              else if (formField === 'employeeId' || formField === 'cityId' || formField === 'riderId') {
                filters[apiParam] = parseInt(value);
              }
              // Handle string fields
              else {
                filters[apiParam] = value.toString().trim();
              }
            }
          }
        }

        const data = await ridersApi.search(filters);

        if (data && data.content) {
          allRiders = [...allRiders, ...data.content];
        }

        // If we got fewer items than expected, we've reached the end
        if (!data.content || data.content.length < actualPageSize) {
          break;
        }
      }

      // Convert to CSV
      if (allRiders.length === 0) {
        setExportModalState(prev => ({
          ...prev,
          loading: false,
          message: 'No hay datos para exportar',
          type: 'warning'
        }));
        return;
      }

      const headers = [
        'ID Rider',
        'Nombre',
        'Teléfono',
        'Email',
        'Estado',
        'Tipo de Contrato',
        'Entregas Completadas',
        'Turno Activo',
        'Ciudad'
      ];

      const csvContent = [
        headers.join(','),
        ...allRiders.map(rider => [
          rider.riderId || '',
          `"${rider.name || ''}"`,
          rider.phone || '',
          rider.email || '',
          rider.status || '',
          rider.contractType || '',
          rider.deliveredOrders || 0,
          rider.activeShiftStartedAt ? 'Sí' : 'No',
          rider.cityId || ''
        ].join(','))
      ].join('\n');

      // Download CSV
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);

      const tenantId = getTenantId();
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `riders_tenant${tenantId}_${timestamp}.csv`;

      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setExportModalState(prev => ({
        ...prev,
        loading: false,
        message: `Exportación completada: ${allRiders.length} riders descargados`,
        type: 'success',
        totalRiders: allRiders.length
      }));


    } catch (err) {
      setExportModalState(prev => ({
        ...prev,
        loading: false,
        message: err instanceof ApiError ? err.message : 'Error al exportar los datos',
        type: 'error'
      }));
    }
  };

  /**
   * Close export modal
   */
  const closeExportModal = () => {
    setExportModalState({
      isOpen: false,
      loading: false,
      progress: { currentPage: 0, totalPages: 0, downloadedRiders: 0, estimatedTotal: 0 },
      message: '',
      type: null,
      totalRiders: 0
    });
  };

  /**
   * Update a single rider in the list (after edit)
   */
  const updateSingleRider = async (riderId) => {
    try {
      const updatedRider = await ridersApi.getDetails(riderId);

      setRiders(prevRiders =>
        prevRiders.map(rider =>
          rider.riderId === riderId ? { ...rider, ...updatedRider } : rider
        )
      );

    } catch (err) {
      // Silently fail - the list will be refreshed on next page load
    }
  };

  /**
   * Refresh current page
   */
  const refresh = () => {
    if (isFiltered) {
      filter(undefined, currentPage);
    } else {
      loadInitialData(currentPage);
    }
  };

  /**
   * Limpiar filtros del localStorage (para logout)
   */
  const clearFiltersStorage = () => {
    localStorage.removeItem('ritrack_filter_formData');
    localStorage.removeItem('ritrack_filter_idrider');
    localStorage.removeItem('ritrack_filter_tenantId');
  };

  return {
    // Data
    riders,
    loading,
    error,

    // Pagination
    currentPage,
    totalPages,
    totalElements,
    pageSize,

    // Filter state
    isFiltered,
    lastAppliedFilters,
    formData,
    setFormData,
    idrider,
    setIdRider,

    // Export state
    exportModalState,

    // Actions
    filter,
    changePage,
    resetFilters,
    exportToCSV,
    closeExportModal,
    updateSingleRider,
    refresh,
    loadInitialData,
    clearFiltersStorage
  };
};

export default useRidersFilter;
