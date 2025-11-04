import { useState, useEffect } from 'react';
import { getApiConfig } from '../../../config/companies';
import { DEFAULT_PAGE_SIZE } from '../../../utils/constants';

const useRidersFilter = (company) => {
    // Estados principales
    const [riders, setRiders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Estados de paginación
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [pageSize] = useState(DEFAULT_PAGE_SIZE);

    // NUEVO: Estado para saber si estamos en modo filtrado o no
    const [isFiltered, setIsFiltered] = useState(false);
    const [lastAppliedFilters, setLastAppliedFilters] = useState(null);
    const [exportModalState, setExportModalState] = useState({
        isOpen: false,
        loading: false,
        progress: { currentPage: 0, totalPages: 0, downloadedRiders: 0, estimatedTotal: 0 },
        message: '',
        type: null,
        totalRiders: 0
    });
    
    // Obtener URLs para la empresa actual
    const urls = getApiConfig(company);
    const URL = `${urls.base}/riders/search`;
    
    // Estado del formulario
    const [formData, setFormData] = useState(() => {
        const saved = localStorage.getItem("formData");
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

    const [idrider, setIdRider] = useState("");

    // ✅ NUEVA FUNCIÓN: Agregar filtro automático según compañía
    const getCompanyCityFilter = () => {
        const companyLower = company?.toLowerCase();
        
        if (companyLower === 'lapalma') {
            // Para lapalma, solo riders con cityId 914
            return '914';
        } else if (companyLower === 'entregalia') {
            // Para entregalia, todos EXCEPTO 914
            // Nota: Necesitarías una lista de cityIds válidos de entregalia
            // Por ahora, devolvemos null y filtraremos en el backend si es posible
            return null; // Manejaremos esto diferente
        }
        return null;
    };

    // Guardar formData en localStorage
    useEffect(() => {
        localStorage.setItem("formData", JSON.stringify(formData));
    }, [formData]);

    // Cargar datos iniciales
    useEffect(() => {
        console.log("Hook montado, cargando datos iniciales...");
        loadInitialData();
    }, [company]); // ✅ Recargar cuando cambie la compañía

    // Función para actualizar estado de paginación
    const updatePaginationState = (data) => {
        if (data.content && Array.isArray(data.content)) {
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
    };

    // ✅ MODIFICADA: Función para cargar datos iniciales con filtro de compañía
    const loadInitialData = async (page = 0) => {
        setLoading(true);
        setError(null);
        setIsFiltered(false);

        try {
            const queryParams = new URLSearchParams();
            queryParams.append("page", page);
            queryParams.append("size", pageSize);

            // ✅ Aplicar filtro automático de compañía
            const cityCityFilter = getCompanyCityFilter();
            if (cityCityFilter) {
                queryParams.append("cityId", cityCityFilter);
            }

            const response = await fetch(`${URL}?${queryParams}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            // ✅ Si es entregalia, filtrar manualmente los de cityId 914
            if (company?.toLowerCase() === 'entregalia' && data.content) {
                data.content = data.content.filter(rider => rider.cityId !== 914);
                // Recalcular totalElements aproximado
                data.totalElements = data.totalElements - Math.floor(data.totalElements * 0.1); // Estimación
            }
            
            const success = updatePaginationState(data);
            if (success) {
                console.log(`${data.content.length} riders cargados de ${data.totalElements} totales`);
            }
        } catch (error) {
            console.error("Error cargando datos:", error);
            setError("Error al cargar los datos. Verifica que el servidor esté funcionando.");
            updatePaginationState({ content: [] });
        } finally {
            setLoading(false);
        }
    };

    // ✅ MODIFICADA: Función principal de filtrado con filtro de compañía
    const filter = async (id, page = 0) => {
        setLoading(true);
        setError(null);

        let queryParams = new URLSearchParams();
        queryParams.append("page", page);
        queryParams.append("size", pageSize);

        // ✅ SIEMPRE aplicar filtro de compañía
        const companyCityFilter = getCompanyCityFilter();
        if (companyCityFilter) {
            queryParams.append("cityId", companyCityFilter);
        }

        let hasActiveFilters = false;

        if (id) {
            if (idrider === "") {
                setIsFiltered(false);
                loadInitialData(0);
                return;
            } else if (idrider !== "") {
                if (!/^\d+$/.test(idrider)) {
                    setError("El ID del rider debe ser un número válido");
                    setLoading(false);
                    updatePaginationState({ content: [] });
                    return;
                }
                queryParams.append("riderId", idrider);
                hasActiveFilters = true;
                setLastAppliedFilters({ riderId: idrider });
                setIdRider("");
            }
        } else if (id === undefined) {
            const fieldMapping = {
                employeeId: "riderId",
                name: "name",
                phone: "phone",
                email: "email",
                status: "status",
                cityId: "cityId",
                hasActiveDelivery: "hasActiveDelivery",
                vehicleName: "vehicleName",
                contractType: "contractType"
            };

            const appliedFilters = {};

            for (const [formField, apiParam] of Object.entries(fieldMapping)) {
                const value = formData[formField];
                if (value && value.toString().trim() !== "") {
                    hasActiveFilters = true;
                    if (formField === "hasActiveDelivery") {
                        if (value === "active") {
                            queryParams.append(apiParam, "true");
                            appliedFilters[formField] = "true";
                        } else if (value === "desactive") {
                            queryParams.append(apiParam, "false");
                            appliedFilters[formField] = "false";
                        }
                    } else if (formField === "cityId") {
                        const cityIdValue = value.toString().trim();
                        if (cityIdValue) {
                            queryParams.append(apiParam, cityIdValue);
                            appliedFilters[formField] = cityIdValue;
                        }
                    } else {
                        queryParams.append(apiParam, value.toString().trim());
                        appliedFilters[formField] = value.toString().trim();
                    }
                }
            }

            if (hasActiveFilters) {
                setLastAppliedFilters(appliedFilters);
            }
        }

        setIsFiltered(hasActiveFilters);

        const url = `${URL}?${queryParams.toString()}`;
        console.log("URL de búsqueda:", url);

        try {
            const response = await fetch(url, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                }
            });

            if (!response.ok) {
                if (response.status === 400) {
                    throw new Error(`ID de rider inválido. Por favor, introduce solo números`);
                } else if (response.status === 404) {
                    throw new Error(`No se encontró el rider con ese ID`);
                } else {
                    throw new Error(`Error en el servidor (código ${response.status})`);
                }
            }

            const data = await response.json();

            // ✅ Si es entregalia, filtrar manualmente
            if (company?.toLowerCase() === 'entregalia' && data.content) {
                data.content = data.content.filter(rider => rider.cityId !== 914);
            }

            const success = updatePaginationState(data);
            if (success) {
                console.log(`${data.content.length} riders encontrados de ${data.totalElements} totales`);
                setError(null);
            }
        } catch (error) {
            console.error("Error en búsqueda:", error);
            setError(`Error en la búsqueda: ${error.message}`);
            updatePaginationState({ content: [] });
        } finally {
            setLoading(false);
        }
    };

    // ✅ MODIFICADA: Export con filtro de compañía
    const exportToCSV = async () => {
        console.log("🔄 Iniciando exportación completa...");

        setExportModalState({
            isOpen: true,
            loading: true,
            progress: { currentPage: 0, totalPages: 0, downloadedRiders: 0, estimatedTotal: 0 },
            message: '',
            type: null,
            totalRiders: 0
        });

        try {
            let allRiders = [];
            let queryParams = new URLSearchParams();
            queryParams.append("size", "1000");

            // ✅ Aplicar filtro de compañía al export
            const companyCityFilter = getCompanyCityFilter();
            if (companyCityFilter) {
                queryParams.append("cityId", companyCityFilter);
            }

            if (isFiltered && lastAppliedFilters) {
                for (const [key, value] of Object.entries(lastAppliedFilters)) {
                    if (key === "employeeId") {
                        queryParams.append("riderId", value);
                    } else {
                        queryParams.append(key, value);
                    }
                }
            }

            let currentPage = 0;
            let hasMorePages = true;
            let totalPages = 1;

            while (hasMorePages) {
                queryParams.set("page", currentPage);
                const url = `${URL}?${queryParams.toString()}`;

                setExportModalState(prev => ({
                    ...prev,
                    progress: {
                        currentPage: currentPage + 1,
                        totalPages,
                        downloadedRiders: allRiders.length,
                        estimatedTotal: prev.progress.estimatedTotal
                    }
                }));

                const response = await fetch(url, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    }
                });

                if (!response.ok) {
                    throw new Error(`Error: ${response.status}`);
                }

                const data = await response.json();
                
                if (data.content && Array.isArray(data.content)) {
                    // ✅ Filtrar entregalia si es necesario
                    let pageRiders = data.content;
                    if (company?.toLowerCase() === 'entregalia') {
                        pageRiders = pageRiders.filter(rider => rider.cityId !== 914);
                    }
                    
                    allRiders = [...allRiders, ...pageRiders];
                    totalPages = data.totalPages;
                    hasMorePages = currentPage < data.totalPages - 1;
                    currentPage++;

                    setExportModalState(prev => ({
                        ...prev,
                        progress: {
                            ...prev.progress,
                            estimatedTotal: data.totalElements || allRiders.length
                        }
                    }));
                } else {
                    hasMorePages = false;
                }
            }

            if (allRiders.length === 0) {
                throw new Error("No hay riders para exportar");
            }

            // Crear CSV...
            const now = new Date();
            const downloadTime = now.toLocaleString('es-ES', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });

            const headers = [
                "ID Rider", "Nombre", "Email", "Teléfono", "Estado",
                "Tipo de Contrato", "Entregas Completadas",
                "Turno Iniciado", "Ciudad ID", "Dia de Descarga", "Hora de Descarga"
            ];

            const rows = allRiders.map(rider => [
                rider.riderId || '',
                `"${(rider.name || '').replace(/"/g, '""')}"`,
                rider.email || '',
                rider.phone || '',
                rider.status || '',
                rider.contractType || '',
                rider.deliveredOrders || 0,
                rider.activeShiftStartedAt || '',
                rider.cityId || '',
                downloadTime
            ]);

            const csvContent = [
                headers.join(","),
                ...rows.map(row => row.join(","))
            ].join("\n");

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement("a");

            const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
            const filename = isFiltered
                ? `riders_filtrados_COMPLETO_${timestamp}.csv`
                : `riders_TODOS_${timestamp}.csv`;

            link.href = window.URL.createObjectURL(blob);
            link.setAttribute("download", filename);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            setExportModalState({
                isOpen: true,
                loading: false,
                progress: { currentPage: 0, totalPages: 0, downloadedRiders: 0, estimatedTotal: 0 },
                message: `Archivo ${filename} descargado correctamente`,
                type: 'success',
                totalRiders: allRiders.length
            });

        } catch (error) {
            console.error("❌ Error en exportación:", error);

            setExportModalState({
                isOpen: true,
                loading: false,
                progress: { currentPage: 0, totalPages: 0, downloadedRiders: 0, estimatedTotal: 0 },
                message: error.message,
                type: 'error',
                totalRiders: 0
            });
        }
    };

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

    const clearFilters = () => {
        console.log("🗑️ Limpiando filtros y volviendo a vista general");
        setFormData({
            employeeId: "",
            name: "",
            phone: "",
            status: "",
            cityId: "",
            hasActiveDelivery: "",
            vehicleName: "",
            contractType: ""
        });
        setIdRider("");
        setError(null);
        setLastAppliedFilters(null);
    };

    const goToPage = (page) => {
        if (page >= 0 && page < totalPages && page !== currentPage) {
            if (isFiltered && lastAppliedFilters) {
                console.log("📄 Navegando en modo FILTRADO a página", page);

                let queryParams = new URLSearchParams();
                queryParams.append("page", page);
                queryParams.append("size", pageSize);

                // ✅ Aplicar filtro de compañía
                const companyCityFilter = getCompanyCityFilter();
                if (companyCityFilter) {
                    queryParams.append("cityId", companyCityFilter);
                }

                for (const [key, value] of Object.entries(lastAppliedFilters)) {
                    if (key === "employeeId") {
                        queryParams.append("riderId", value);
                    } else {
                        queryParams.append(key, value);
                    }
                }

                executeFilteredSearch(queryParams);
            } else {
                console.log("📄 Navegando en modo GENERAL a página", page);
                loadInitialData(page);
            }
        }
    };

    const executeFilteredSearch = async (queryParams) => {
        setLoading(true);
        setError(null);

        const url = `${URL}?${queryParams.toString()}`;
        console.log("URL de búsqueda filtrada:", url);

        try {
            const response = await fetch(url, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                }
            });

            if (!response.ok) {
                throw new Error(`Error en el servidor (código ${response.status})`);
            }

            const data = await response.json();
            
            // ✅ Filtrar entregalia si es necesario
            if (company?.toLowerCase() === 'entregalia' && data.content) {
                data.content = data.content.filter(rider => rider.cityId !== 914);
            }
            
            updatePaginationState(data);

        } catch (error) {
            console.error("Error en búsqueda filtrada:", error);
            setError(`Error en la búsqueda: ${error.message}`);
            updatePaginationState({ content: [] });
        } finally {
            setLoading(false);
        }
    };

    const updateSingleRider = (riderId, updatedData) => {
        console.log('Actualizando rider:', riderId, updatedData);

        setRiders(prevRiders => {
            return prevRiders.map(rider => {
                if (rider.riderId == riderId || rider.employeeId == riderId) {
                    console.log('Encontrado rider para actualizar:', rider);

                    const updated = {
                        ...rider,
                        riderId: rider.riderId || rider.employeeId,
                        employeeId: rider.employeeId || rider.riderId,
                        name: updatedData.name || rider.name,
                        phone: updatedData.phone || updatedData.phone_number || rider.phone,
                        email: updatedData.email || rider.email,
                        status: updatedData.status || rider.status,
                        contractType: updatedData.contractType || rider.contractType,
                        deliveredOrders: updatedData.deliveries?.completedDeliveriesCount || rider.deliveredOrders || 0,
                        activeShiftStartedAt: updatedData.activeShiftStartedAt || rider.activeShiftStartedAt
                    };

                    console.log('Rider actualizado:', updated);
                    return updated;
                }
                return rider;
            });
        });
    };

    useEffect(() => {
        const handleRiderUpdate = async (event) => {
            const { riderId } = event.detail;
            console.log('Actualizando rider en grid:', riderId);

            try {
                const response = await fetch(`${urls.base}/riders/${riderId}/details?t=${Date.now()}`);
                if (response.ok) {
                    const data = await response.json();
                    updateSingleRider(riderId, data);
                }
            } catch (error) {
                console.error('Error actualizando rider en grid:', error);
            }
        };

        window.addEventListener('updateRiderInGrid', handleRiderUpdate);
        return () => window.removeEventListener('updateRiderInGrid', handleRiderUpdate);
    }, [urls.base]);

    return {
        riders,
        loading,
        error,
        currentPage,
        totalPages,
        totalElements,
        pageSize,
        formData,
        idrider,
        setIdRider,
        setFormData,
        loadInitialData,
        filter,
        clearFilters,
        goToPage,
        exportToCSV,
        exportModalState,
        closeExportModal,
        isFiltered,
        lastAppliedFilters,
        updateSingleRider
    };
};

export default useRidersFilter;