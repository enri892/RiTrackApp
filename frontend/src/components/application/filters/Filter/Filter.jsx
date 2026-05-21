import React, { useRef, useState } from "react";
import { gsap } from "gsap";
import "./Filter.css";
import "../../layout/SearchBar/SearchBar.css";
import FilterForm from "../FilterForm";
import ExportModal from "../../export/ExportModal";
import StatusMessages from "../../status/StatusMessages";
import Pagination from "../../pagination/Pagination";
import RidersGrid from "../../riders/RidersGrid";
import RiderDetailModal from "../../riders/RiderDetailModal";
import SlidingMenu from "../../layout/SlidingMenu";
import RiderCreateModal from "../../riders/RiderCreateModal";
import RiderLimitBanner from "../../riders/RiderLimitBanner/RiderLimitBanner";
import RiderLimitExceededModal from "../../../common/RiderLimitExceededModal";
import { Metrics } from "../../metrics";
import ImportMetricsModal from "../../metrics/Import";
import ConfigurationModal from "../../settings/ConfigurationModal/ConfigurationModal";
import HelpModal from "../../layout/HelpModal/HelpModal";
import useRidersFilter from "./hooks/useRidersFilter";
import { ridersApi, API_URL } from "../../../../services/api";
import { getJWT, getTenantId } from "../../../../utils/auth";
import { extractTenantsFromJWT } from "../../../../utils/tenantUtils";
import { getActiveCityIds, getRiderLimitInfo } from "../../../../services/tenantService";
import { getTenantActiveCities } from "../../../../utils/glovoCities";
import { HARGOS_AUTH_ROUTES } from "../../../../config/urls";

/**
 * Filter Component - Main rider filtering and management interface
 * FULLY DYNAMIC - No hardcoded company dependencies
 */
function Filter() {
  // Get current tenant information from JWT
  const [currentTenant, setCurrentTenant] = React.useState(null);

  // ✅ MULTI-TENANT: Ciudades activas del tenant
  const [tenantCities, setTenantCities] = React.useState([]);

  React.useEffect(() => {
    const jwt = getJWT();
    const tenantId = getTenantId();
    if (jwt && tenantId) {
      const tenants = extractTenantsFromJWT(jwt);
      const tenant = tenants.find(t => t.tenantId === parseInt(tenantId));
      setCurrentTenant(tenant);

      // ✅ Cargar ciudades activas del tenant
      loadTenantCities();
    }
  }, []);

  // ✅ Función para cargar ciudades activas del tenant
  const loadTenantCities = async () => {
    try {
      const activeCityIds = await getActiveCityIds();
      if (activeCityIds && activeCityIds.length > 0) {
        const cities = getTenantActiveCities(activeCityIds);
        setTenantCities(cities);
      }
    } catch (error) {
      setTenantCities([]);
    }
  };

  // ✅ NUEVO: Función para cargar el límite de riders desde HargosAuth
  const loadRiderLimit = async () => {
    try {
      const limitInfo = await getRiderLimitInfo();

      setRiderLimit(limitInfo.limit);
      setCurrentRiderCount(limitInfo.currentCount);
      setRiderLimitWarning(limitInfo.warning);

      // Si hay un warning activo (excede el límite), verificar si debemos mostrar el modal
      if (limitInfo.warning && !limitInfo.warning.isResolved && !limitInfo.withinLimit) {

        // Verificar si ya se mostró el modal para este warning
        const lastShownWarningId = localStorage.getItem('lastShownWarningId');
        const currentWarningId = `${limitInfo.currentCount}-${limitInfo.limit}-${limitInfo.warning.expiresAt}`;

        // Solo mostrar el modal si:
        // 1. Es un warning nuevo (diferente al último mostrado)
        // 2. O si el warning ha expirado (es crítico)
        if (lastShownWarningId !== currentWarningId || limitInfo.warning.isExpired) {

          // Guardar que ya mostramos este warning
          localStorage.setItem('lastShownWarningId', currentWarningId);

          // Disparar evento personalizado para que el modal se abra
          // Usar un pequeño delay para que se muestre después de que el componente esté montado
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent('riderLimitExceeded', {
              detail: {
                currentCount: limitInfo.currentCount,
                limit: limitInfo.limit,
                excessCount: limitInfo.warning.excessCount,
                message: limitInfo.warning.isExpired
                  ? 'El período de gracia ha expirado. No puedes crear más riders.'
                  : `Has excedido el límite de riders. Tienes un período de gracia activo.`,
                warning: limitInfo.warning
              }
            }));
          }, 500);
        } else {
        }
      } else {
      }
    } catch (error) {
      console.error('❌ [Filter] Error cargando límite de riders:', error);
      // Si falla, no mostrar el banner (limit queda en null)
      setRiderLimit(null);
      setCurrentRiderCount(0);
      setRiderLimitWarning(null);
    }
  };

  // ✅ NUEVO: Effect para cargar límite de riders al montar el componente
  React.useEffect(() => {
    loadRiderLimit();
  }, []);

  // ✅ NUEVO: Escuchar evento de rider creado para actualizar el contador
  React.useEffect(() => {
    const handleRiderCreated = () => {
      // Recargar límite de riders cuando se crea uno nuevo
      loadRiderLimit();
    };

    window.addEventListener('riderCreated', handleRiderCreated);
    return () => {
      window.removeEventListener('riderCreated', handleRiderCreated);
    };
  }, []);

  // Use the custom hook for all rider data logic
  const {
    // States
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
    isFiltered,

    // Functions
    exportModalState,
    closeExportModal,
    loadInitialData,
    filter,
    resetFilters,
    changePage,
    setFormData,
    exportToCSV,
    updateSingleRider,
    refresh,
  } = useRidersFilter();

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [showMetricsModal, setShowMetricsModal] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [shouldSearchFromMap, setShouldSearchFromMap] = useState(false);

  // ✅ NUEVO: Estados para límite de riders
  const [riderLimit, setRiderLimit] = useState(null);
  const [currentRiderCount, setCurrentRiderCount] = useState(0);
  const [riderLimitWarning, setRiderLimitWarning] = useState(null);

  // ✅ Effect para escuchar eventos del mapa
  React.useEffect(() => {
    const handleRiderSelected = (event) => {
      const riderId = event.detail.riderId;
      // Actualizar el campo de búsqueda y marcar que debe buscar
      setIdRider(riderId.toString());
      setShouldSearchFromMap(true);
    };
    // Escuchar el evento personalizado
    window.addEventListener("riderSelectedFromMap", handleRiderSelected);
    // Limpiar el listener al desmontar
    return () => {
      window.removeEventListener("riderSelectedFromMap", handleRiderSelected);
    };
  }, [setIdRider]);

  // ✅ Effect separado para ejecutar la búsqueda cuando el ID cambie desde el mapa
  React.useEffect(() => {
    if (shouldSearchFromMap && idrider) {
      filter(true);
      setShouldSearchFromMap(false); // Reset flag
    }
  }, [idrider, shouldSearchFromMap, filter]);

  // ✅ Estados y refs para UI (solo lo visual)
  const [formVisible, setFormVisible] = React.useState(false);
  const [selectedRiderId, setSelectedRiderId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false); // ✅ NUEVO: Estado del menú
  const [createModalOpen, setCreateModalOpen] = useState(false); // ✅ NUEVO: Estado del modal crear
  const formRef = useRef(null);

  // Refresh single rider after update
  const refreshSingleRider = async (riderId) => {
    try {
      await updateSingleRider(riderId);
    } catch (error) {
    }
  };

  // Listen for refresh rider events
  React.useEffect(() => {
    const handleRefreshRider = (event) => {
      const riderId = event.detail.riderId;
      refreshSingleRider(riderId);
    };

    window.addEventListener("refreshRiderInGrid", handleRefreshRider);
    return () => {
      window.removeEventListener("refreshRiderInGrid", handleRefreshRider);
    };
  }, [updateSingleRider]);
  // ✅ Función para manejar cambios en el formulario
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // ✅ Función para mostrar/ocultar formulario
  const toggleForm = () => {

    if (formVisible) {
      // Ocultar formulario
      const form = formRef.current;
      if (form) {
        gsap.to(form, {
          height: 0,
          opacity: 0,
          duration: 0.4,
          ease: "power2.inOut",
          onComplete: () => {
            setFormVisible(false);
          },
        });
      } else {
        setFormVisible(false);
      }
    } else {
      // Mostrar formulario
      setFormVisible(true);

      // Esperar a que el DOM se actualice
      setTimeout(() => {
        const form = formRef.current;
        if (form) {
          gsap.fromTo(
            form,
            { height: 0, opacity: 0 },
            {
              height: "auto",
              opacity: 1,
              duration: 0.4,
              ease: "power2.inOut",
              onComplete: () => {
              },
            }
          );
        }
      }, 10);
    }
  };

  // ✅ NUEVO: Función para manejar el menú
  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  // ✅ NUEVO: Función para manejar acciones del menú
  const handleMenuAction = async (action) => {

    switch (action) {
      case "create-rider":
        setCreateModalOpen(true);
        break;
      case "export-all":
        exportToCSV();
        break;
      case "import-data":
        setImportModalOpen(true);
        break;
      case "refresh-data":
        loadInitialData();
        break;
      case "settings":
        setShowConfigModal(true);
        break;
      case "metrics":
        setShowMetricsModal(true);
        break;
      case "help":
        setShowHelpModal(true);
        break;
      case "logout":
        await handleLogout();
        break;
      default:
    }
  };

  const handleLogout = async () => {
    try {

      const response = await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // Importante para enviar cookies
      });

      if (response.ok) {
        const result = await response.json();

        // Limpiar cualquier estado local si es necesario
        localStorage.removeItem("formData");

        // Redirigir al login
        window.location.href = "/app-management";
      } else {
        // Incluso si falla, redirigir al login por seguridad
        window.location.href = "/app-management";
      }
    } catch (error) {
      // En caso de error, redirigir al login de todas formas
      window.location.href = "/app-management";
    }
  };

  // ✅ Funciones de manejo de eventos
  const handleQuickSearch = () => {
    filter(true);
  };

  const handleAdvancedSearch = () => {
    filter(undefined, 0);
  };

  const handleRetry = () => {
    loadInitialData();
  };

  const handlePageChange = (page) => {
    changePage(page);
  };

  const handleClearFilters = () => {
    resetFilters();
  };

  // Función para abrir el modal con detalles del rider
  const handleRiderClick = (riderId) => {
    setSelectedRiderId(riderId);
    setModalOpen(true);
  };

  // Función para cerrar el modal
  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedRiderId(null);
  };

  return (
    <div className="filter-main-container">
      {/* ✅ HEADER: RiTrack + Nombre de la Empresa */}
      <div className="ritrack-filter-header filter-header">
        <div className="filter-header-logo">
          RiTrack
        </div>
        {currentTenant && (
          <div className="filter-header-tenant">
            {currentTenant.orgShortName}
          </div>
        )}
      </div>

      {/* 🔑 SEARCH BAR COMPLETAMENTE FIJO */}
      <div className="filter-searchbar-container">
        {/* ✅ Barra de búsqueda rápida */}
        <div id="optionHorizontal">
          <div className="buscadorDiv">
            <div className="buscador">
              {/* ✅ BOTÓN DEL MENÚ - ACTUALIZADO */}
              <button onClick={toggleMenu} title="Abrir menú de opciones">
                <svg
                  width="48"
                  height="44"
                  viewBox="0 0 48 44"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <g clipPath="url(#clip0_482_21)">
                    <path
                      d="M15 28V26H33V28H15ZM15 23V21H33V23H15ZM15 18V16H33V18H15Z"
                      fill="#49454F"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_482_21">
                      <rect
                        x="4"
                        y="2"
                        width="40"
                        height="40"
                        rx="20"
                        fill="white"
                      />
                    </clipPath>
                  </defs>
                </svg>
              </button>
              <input
                type="text"
                placeholder="ID Rider"
                name="employeeIdOnly"
                value={idrider}
                onChange={(e) => setIdRider(e.target.value)}
                className="filter-search-input"
              />
              <button onClick={handleQuickSearch}>
                <svg
                  width="48"
                  height="44"
                  viewBox="0 0 48 44"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <g clipPath="url(#clip0_482_28)">
                    <path
                      d="M31.6 31L25.3 24.7C24.8 25.1 24.225 25.4167 23.575 25.65C22.925 25.8833 22.2333 26 21.5 26C19.6833 26 18.1458 25.3708 16.8875 24.1125C15.6292 22.8542 15 21.3167 15 19.5C15 17.6833 15.6292 16.1458 16.8875 14.8875C18.1458 13.6292 19.6833 13 21.5 13C23.3167 13 24.8542 13.6292 26.1125 14.8875C27.3708 16.1458 28 17.6833 28 19.5C28 20.2333 27.8833 20.925 27.65 21.575C27.4167 22.225 27.1 22.8 26.7 23.3L33 29.6L31.6 31ZM21.5 24C22.75 24 23.8125 23.5625 24.6875 22.6875C25.5625 21.8125 26 20.75 26 19.5C26 18.25 25.5625 17.1875 24.6875 16.3125C23.8125 15.4375 22.75 15 21.5 15C20.25 15 19.1875 15.4375 18.3125 16.3125C17.4375 17.1875 17 18.25 17 19.5C17 20.75 17.4375 21.8125 18.3125 22.6875C19.1875 23.5625 20.25 24 21.5 24Z"
                      fill="black"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_482_28">
                      <rect
                        x="4"
                        y="2"
                        width="40"
                        height="40"
                        rx="20"
                        fill="white"
                      />
                    </clipPath>
                  </defs>
                </svg>
              </button>
            </div>
          </div>

          <div>
            <button type="button" onClick={toggleForm}>
              <svg
                className={formVisible ? "filter-toggle-icon-hidden" : "filter-toggle-icon-visible"}
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
              >
                <path
                  d="M9.33992 7.99998H22.6733L15.9933 16.4L9.33992 7.99998ZM5.67325 7.47998C8.36658 10.9333 13.3399 17.3333 13.3399 17.3333V25.3333C13.3399 26.0666 13.9399 26.6666 14.6733 26.6666H17.3399C18.0733 26.6666 18.6733 26.0666 18.6733 25.3333V17.3333C18.6733 17.3333 23.6333 10.9333 26.3266 7.47998C27.0066 6.59998 26.3799 5.33331 25.2733 5.33331H6.72659C5.61992 5.33331 4.99325 6.59998 5.67325 7.47998Z"
                  fill="#000133"
                />
              </svg>
              <svg
                className={formVisible ? "filter-toggle-icon-visible" : "filter-toggle-icon-hidden"}
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M23.5467 7.05332L18.7867 13.12L20.6934 15.0267C22.0667 13.28 27.3334 6.53332 27.3334 6.53332C28.0134 5.65332 27.3867 4.38665 26.2801 4.38665H10.0534L12.72 7.05332H23.5467Z"
                  fill="black"
                />
                <path
                  d="M4.69338 2.79999L2.80005 4.67999L14.28 16.3867V24.3867C14.28 25.12 14.88 25.72 15.6134 25.72H18.28C19.0134 25.72 19.6134 25.72 19.6134 24.3867V21.4933L27.3201 29.2L29.2001 27.32L4.69338 2.79999Z"
                  fill="black"
                />
              </svg>
            </button>
          </div>

          <button
            type="button"
            className="download"
            onClick={exportToCSV}
            title={`Descargar ${
              isFiltered ? "resultados filtrados" : "todos los riders"
            } como CSV`}
            disabled={loading || totalElements === 0}
          >
            <svg
              width="32"
              height="33"
              viewBox="0 0 32 33"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M17.3333 7.5625V15.8125H18.8933L16 18.7963L13.1066 15.8125H14.6666V7.5625H17.3333ZM20 4.8125H12V13.0625H6.66663L16 22.6875L25.3333 13.0625H20V4.8125ZM25.3333 25.4375H6.66663V28.1875H25.3333V25.4375Z"
                fill="black"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* 📦 CONTENEDOR INTERNO CON SCROLL - Formulario, Status y Riders */}
      <div className="filter-scroll-container">
        {/* 🔧 CONTENEDOR para el formulario con animación */}
        <div
          ref={formRef}
          className={`filter-form-animation-container ${formVisible ? 'visible' : ''}`}
        >
          {formVisible && (
            <FilterForm
              formData={formData}
              onFormChange={handleFormChange}
              onSearch={handleAdvancedSearch}
              onClearFilters={handleClearFilters}
              tenantCities={tenantCities}
              tenantName={currentTenant?.tenantName || 'TENANT'}
            />
          )}
        </div>

        {/* ✅ Contenido principal dentro del scroll */}
        <div className="filter-content-padding">
          {/* ✅ Mensajes de estado (loading, error) */}
          <StatusMessages
            loading={loading}
            error={error}
            ridersCount={riders.length}
            onRetry={handleRetry}
            onLoadAll={handleRetry}
          />

          {/* ✅ Paginación (solo se muestra si hay resultados y múltiples páginas) */}
          {!loading && !error && riders.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalElements={totalElements}
              ridersCount={riders.length}
              pageSize={pageSize}
              onPageChange={handlePageChange}
              isFiltered={isFiltered}
            />
          )}

          {/* ✅ NUEVO: Banner de límite de riders */}
          {riderLimit && (
            <RiderLimitBanner
              currentCount={currentRiderCount}
              limit={riderLimit}
              warning={riderLimitWarning}
              onUpgrade={() => {
                // Redirigir a página de suscripción con el tenant ID
                const tenantId = getTenantId();
                if (tenantId) {
                  window.location.href = HARGOS_AUTH_ROUTES.SUBSCRIPTION(tenantId);
                } else {
                  window.location.href = HARGOS_AUTH_ROUTES.SUBSCRIPTION();
                }
              }}
            />
          )}

          {/* ✅ Grid de tarjetas de riders */}
          <RidersGrid
            riders={riders}
            onRiderClick={handleRiderClick}
          />
        </div>
      </div>

      {/* ✅ NUEVO: Menú deslizante */}
      <SlidingMenu
        isOpen={menuOpen}
        onClose={closeMenu}
        onMenuAction={handleMenuAction}
        currentRiderCount={currentRiderCount}
        riderLimit={riderLimit}
      />

      {/* ✅ Modal de exportación */}
      <ExportModal
        isOpen={exportModalState.isOpen}
        onClose={closeExportModal}
        exportState={exportModalState}
      />

      {/* Modal de detalles del rider */}
      <RiderDetailModal
        riderId={selectedRiderId}
        isOpen={modalOpen}
        onClose={handleCloseModal}
      />

      {/* ✅ Modal para crear rider */}
      <RiderCreateModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onRiderCreated={refresh}
      />

      {/* Metrics Modal */}
      <Metrics
        isOpen={showMetricsModal}
        onClose={() => setShowMetricsModal(false)}
        apiUrl={API_URL}
      />

      {/* Import Metrics Modal */}
      <ImportMetricsModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImportComplete={refresh}
      />

      {/* Configuration Modal */}
      <ConfigurationModal
        isOpen={showConfigModal}
        onClose={() => setShowConfigModal(false)}
      />

      {/* Help Modal */}
      <HelpModal
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
      />

      {/* ✅ NUEVO: Modal de límite de riders excedido */}
      <RiderLimitExceededModal />
    </div>
  );
}

export default Filter;
