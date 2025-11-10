import React, { useState, useEffect } from "react";
import "./RiderDetailModal.css";
import { formatters } from "../../../../utils/formatters";
import { ridersApi, ApiError } from "../../../../services/api";
import { getAllRelatedCityIds } from "../../../../utils/constants";
import ConfirmationModal from "./ConfirmationModal";
import Calendar from '../../calendar/Calendar';
import { TabSection } from './components';

/**
 * RiderDetailModal - Dynamic multi-tenant rider details component
 * FULLY DYNAMIC - No company dependencies
 */
function RiderDetailModal({ riderId, isOpen, onClose }) {
  const [riderDetails, setRiderDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("personal");
  const [isEditMode, setIsEditMode] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [allStartingPoints, setAllStartingPoints] = useState([]);
  const [originalStartingPoints, setOriginalStartingPoints] = useState([]);
  const [startingPointsModified, setStartingPointsModified] = useState(false);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    action: null,
  });

  // Edit mode states
  const [editFormData, setEditFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    bankData: "",
    fields: {
      id_number: "",
      date_of_birth: "",
      operational_phone_number: "",
      iban: "",
    },
    startingPointIds: [],
  });

  const [cities, setCities] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateMessage, setUpdateMessage] = useState({ type: "", text: "" });
  // Función para manejar el toggle de starting points
  const handleStartingPointToggle = (pointId) => {
    const currentPoints = [...editFormData.startingPointIds];
    const index = currentPoints.indexOf(pointId);

    if (index > -1) {
      currentPoints.splice(index, 1);
    } else {
      currentPoints.push(pointId);
    }

    handleEditChange("startingPointIds", currentPoints);
  };
  useEffect(() => {
    if (isOpen && riderId) {
      fetchRiderDetails();
    }
  }, [isOpen, riderId]);
  useEffect(() => {
    if (riderDetails) {

      // Extraer IDs de starting points actuales
      const currentStartingPointIds = riderDetails.startingPoints
        ? riderDetails.startingPoints.map((sp) => sp.id)
        : [];
      if (currentStartingPointIds.length > 0) {
        setIsBlocked(false);
      } else {
        setIsBlocked(true);
      }
      setEditFormData({
        name: riderDetails.name || "",
        email: riderDetails.email || "",
        phone: riderDetails.phone || "",
        password: "",
        bankData: riderDetails.bankData || riderDetails.iban || "",
        fields: {
          id_number: riderDetails.dni || "",
          date_of_birth: riderDetails.birthDate || "",
          operational_phone_number: riderDetails.operationalPhoneNumber || "",
          iban: riderDetails.iban || "",
        },
        startingPointIds: currentStartingPointIds, // IMPORTANTE: Inicializar con los IDs actuales
      });

      // Guardar los starting points originales para detectar cambios
      setOriginalStartingPoints(currentStartingPointIds);
      setStartingPointsModified(false);
    }
  }, [riderDetails]);

  // Función para mostrar el modal de confirmación
  const handleShowConfirmModal = (action) => {
    setConfirmModal({
      isOpen: true,
      action: action,
    });
  };

  // Función para confirmar la acción
  const handleConfirmAction = async () => {
    if (confirmModal.action === "block") {
      await handleBlockRider(riderId);
    } else if (confirmModal.action === "unblock") {
      await handleUnblockRider(riderId);
    }
    setConfirmModal({ isOpen: false, action: null });
    // Recargar los datos del rider
    fetchRiderDetails();
  };

  // Función para mapear Zone IDs a City IDs (legacy compatibility)
  const mapCityId = (cityId) => {
    if (cityId === 240) return 734;  // Zone ID -> City ID (Brunete)
    if (cityId === 414) return 914;  // Zone ID -> City ID (Palma)
    return cityId;
  };

  // Unblock rider by assigning all starting points for their city
  const handleUnblockRider = async (riderId) => {
    try {
      // Get city ID from rider
      let riderCityId = riderDetails?.cityId || riderDetails?.startingPoints?.[0]?.cityId;

      // Map old ID to new if needed
      riderCityId = mapCityId(riderCityId);

      // Get all related IDs
      const relatedCityIds = getAllRelatedCityIds(riderCityId);

      // Filter starting points for this city
      const cityStartingPoints = allStartingPoints.filter(
        (sp) => relatedCityIds.includes(sp.city_id)
      );
      const startingPointIds = cityStartingPoints.map((sp) => sp.id);


      await ridersApi.updateStartingPoints(riderId, startingPointIds);

      setIsBlocked(false);
      setUpdateMessage({
        type: "success",
        text: `✅ Rider desbloqueado con ${startingPointIds.length} puntos de inicio asignados`,
      });

    } catch (error) {
      console.error('[RiderDetailModal] Error unblocking rider:', error);

      let errorMessage = "Error al desbloquear el rider";
      if (error instanceof ApiError) {
        errorMessage = error.message;
      }

      setUpdateMessage({
        type: "error",
        text: `❌ ${errorMessage}`,
      });
    }
  };

  // Block rider by removing all starting points
  const handleBlockRider = async (riderId) => {
    try {

      await ridersApi.updateStartingPoints(riderId, []);

      setIsBlocked(true);
      setUpdateMessage({
        type: "success",
        text: "✅ Rider bloqueado correctamente",
      });

    } catch (error) {
      console.error('[RiderDetailModal] Error blocking rider:', error);

      let errorMessage = "Error al bloquear el rider";
      if (error instanceof ApiError) {
        errorMessage = error.message;
      }

      setUpdateMessage({
        type: "error",
        text: `❌ ${errorMessage}`,
      });
    }
  };

  const fetchRiderDetails = async () => {
    setLoading(true);
    setError(null);
    setIsEditMode(false);
    setUpdateMessage({ type: "", text: "" });

    try {
      const data = await ridersApi.getDetails(riderId);

      setRiderDetails(data);

      // Extract starting points and cities from response
      if (data.startingPoints) {
        const startingPointIds = data.startingPoints.map(sp => sp.id);
        setOriginalStartingPoints(startingPointIds);

        // Extract all available starting points if provided
        // Otherwise we'll need to fetch them separately
        setAllStartingPoints(data.availableStartingPoints || data.startingPoints || []);
      }

      // Extract cities if provided
      if (data.cities) {
        setCities(data.cities);
      }

    } catch (err) {
      console.error('[RiderDetailModal] Error fetching rider details:', err);

      if (err instanceof ApiError) {
        if (err.status === 401) {
          setError("Sesión expirada. Por favor, vuelve a iniciar sesión.");
        } else if (err.status === 403) {
          setError("No tienes permisos para ver este rider.");
        } else if (err.status === 404) {
          setError("Rider no encontrado.");
        } else {
          setError(err.message);
        }
      } else {
        setError("Error cargando detalles del rider: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // NUEVO: Función para manejar cambios en el formulario
  const handleEditChange = (field, value) => {
    if (field.includes(".")) {
      // Es un campo anidado (fields.algo)
      const [parent, child] = field.split(".");
      setEditFormData((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else if (field === "startingPointIds") {
      // NUEVO: Manejar cambios en starting points
      setEditFormData((prev) => ({
        ...prev,
        startingPointIds: value,
      }));
      // Verificar si ha habido cambios comparando con los originales
      const hasChanged =
        JSON.stringify(value.sort()) !==
        JSON.stringify(originalStartingPoints.sort());
      setStartingPointsModified(hasChanged);
    } else {
      setEditFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const handleSaveChanges = async () => {
    setUpdateLoading(true);
    setUpdateMessage({ type: "", text: "" });

    const lastUpdateTime = localStorage.getItem("lastRiderUpdate");
    const now = Date.now();

    if (lastUpdateTime && now - parseInt(lastUpdateTime) < 2000) {
      setUpdateMessage({
        type: "error",
        text: "⏳ Espera un momento antes de actualizar de nuevo",
      });
      setUpdateLoading(false);
      return;
    }

    try {
      let successMessages = [];

      // Construir el payload de actualización
      const updatePayload = {
        fields: {},
      };

      // CAMPOS PRINCIPALES - Solo enviar si han cambiado

      // Nombre (está deshabilitado pero por si acaso)
      if (editFormData.name && editFormData.name !== riderDetails.name) {
        updatePayload.name = editFormData.name;
      }

      // Email (está deshabilitado pero por si acaso)
      if (editFormData.email && editFormData.email !== riderDetails.email) {
        updatePayload.email = editFormData.email;
      }

      // Teléfono principal
      if (editFormData.phone && editFormData.phone !== riderDetails.phone) {
        updatePayload.phone = editFormData.phone;
      }

      // Contraseña - solo si se ingresó una nueva
      if (editFormData.password && editFormData.password.length > 0) {
        updatePayload.password = editFormData.password;
      }

      // Datos bancarios / IBAN
      if (
        editFormData.bankData &&
        editFormData.bankData !== (riderDetails.bankData || riderDetails.iban)
      ) {
        updatePayload.bankData = editFormData.bankData;
      }

      // CAMPOS ANIDADOS EN 'fields'

      // DNI/NIE
      if (
        editFormData.fields.id_number &&
        editFormData.fields.id_number !== riderDetails.dni
      ) {
        updatePayload.fields.id_number = editFormData.fields.id_number;
      }

      // Fecha de nacimiento
      if (
        editFormData.fields.date_of_birth &&
        editFormData.fields.date_of_birth !== riderDetails.birthDate
      ) {
        updatePayload.fields.date_of_birth = editFormData.fields.date_of_birth;
      }

      // Teléfono operativo
      if (
        editFormData.fields.operational_phone_number &&
        editFormData.fields.operational_phone_number !==
          riderDetails.operationalPhoneNumber
      ) {
        updatePayload.fields.operational_phone_number =
          editFormData.fields.operational_phone_number;
      }

      // IBAN en fields (por si el backend lo espera aquí también)
      if (
        editFormData.fields.iban &&
        editFormData.fields.iban !== riderDetails.iban
      ) {
        updatePayload.fields.iban = editFormData.fields.iban;
      }

      // Si fields está vacío, eliminarlo del payload
      if (Object.keys(updatePayload.fields).length === 0) {
        delete updatePayload.fields;
      }

      // Actualizar datos básicos SI HAY CAMBIOS
      if (Object.keys(updatePayload).length > 0) {

        try {
          await ridersApi.update(riderId, updatePayload);
          successMessages.push("Datos actualizados");
        } catch (err) {
          console.error('[RiderDetailModal] Error updating rider:', err);

          let errorMessage = "Error actualizando datos";
          if (err instanceof ApiError) {
            errorMessage = err.message;
          }

          setUpdateMessage({
            type: "error",
            text: `❌ ${errorMessage}`,
          });
          setUpdateLoading(false);
          return;
        }
      }

      // ACTUALIZAR STARTING POINTS si han cambiado
      if (startingPointsModified) {

        try {
          await ridersApi.updateStartingPoints(riderId, editFormData.startingPointIds);

          successMessages.push("Puntos de inicio actualizados");
          setOriginalStartingPoints([...editFormData.startingPointIds]);
          setStartingPointsModified(false);

          // Update blocked status
          if (editFormData.startingPointIds.length === 0) {
            setIsBlocked(true);
          } else {
            setIsBlocked(false);
          }
        } catch (err) {
          console.error('[RiderDetailModal] Error updating starting points:', err);

          let errorMessage = "Error al actualizar puntos de inicio";
          if (err instanceof ApiError) {
            errorMessage = err.message;
          }

          setUpdateMessage({
            type: "error",
            text: `❌ ${errorMessage}`,
          });
          setUpdateLoading(false);
          return;
        }
      }

      // Mostrar mensaje de éxito si hubo actualizaciones
      if (successMessages.length > 0) {
        localStorage.setItem("lastRiderUpdate", now.toString());
        setUpdateMessage({
          type: "success",
          text: `✅ ${successMessages.join(" y ")}`,
        });

        // Disparar evento para actualizar el grid
        window.dispatchEvent(
          new CustomEvent("updateRiderInGrid", {
            detail: { riderId: riderId },
          })
        );

        // Recargar los datos después de 1 segundo
        setTimeout(async () => {
          try {
            // Recargar detalles del rider usando API client
            const data = await ridersApi.getDetails(riderId);
            setRiderDetails(data);
            setIsEditMode(false);
            setUpdateMessage({ type: "", text: "" });
          } catch (error) {
            console.error("Error recargando datos:", error);
          }
        }, 1000);
      } else {
        // No hubo cambios que guardar
        setUpdateMessage({
          type: "info",
          text: "ℹ️ No hay cambios para guardar",
        });
        setTimeout(() => {
          setUpdateMessage({ type: "", text: "" });
        }, 2000);
      }
    } catch (err) {
      console.error("Error actualizando rider:", err);
      setUpdateMessage({
        type: "error",
        text: `❌ Error: ${err.message}`,
      });
    } finally {
      setUpdateLoading(false);
    }
  };
  const handleCancelEdit = () => {
    setIsEditMode(false);
    setUpdateMessage({ type: "", text: "" });
    // Restaurar valores originales
    if (riderDetails) {
      const currentStartingPointIds = riderDetails.startingPoints
        ? riderDetails.startingPoints.map((sp) => sp.id)
        : [];

      setEditFormData({
        name: riderDetails.name || "",
        email: riderDetails.email || "",
        phone: riderDetails.phone || "",
        password: "",
        bankData: riderDetails.bankData || "",
        fields: {
          id_number: riderDetails.dni || "",
          date_of_birth: riderDetails.birthDate || "",
          operational_phone_number: riderDetails.operationalPhoneNumber || "",
          iban: riderDetails.iban || "",
        },
        startingPointIds: currentStartingPointIds, // Restaurar starting points originales
      });
      setStartingPointsModified(false);
    }
  };
  if (!isOpen) return null;
  const handleCloseModal = () => {
    // Si hubo cambios, actualizar el grid
    if (updateMessage.type === "success") {
      window.dispatchEvent(
        new CustomEvent("updateRiderInGrid", {
          detail: { riderId: riderId },
        })
      );
    }
    onClose();
  };

  return (
    <>
      {/* Overlay oscuro */}
      <div className="modal-overlay" onClick={handleCloseModal} />

      {/* Modal */}
      <div className="modal-container">
        <div className="modal-header">
          <h2>
            {loading && "Cargando..."}
            {!loading &&
              riderDetails &&
              `${riderDetails.name || "Rider"} - ID: ${riderId}`}
            {!loading && !riderDetails && !error && "Detalles del Rider"}
          </h2>
          <button className="modal-close" onClick={handleCloseModal}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          {loading && (
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>Cargando información del rider...</p>
            </div>
          )}

          {error && (
            <div className="error-message">
              <p> {error}</p>
              <button onClick={fetchRiderDetails}>Reintentar</button>
              <button
                onClick={onClose}
                style={{ marginLeft: "10px", backgroundColor: "#dc2626" }}
              >
                Cerrar
              </button>
            </div>
          )}

          {!loading && !error && riderDetails && (
            <>
              {/* Tabs de navegación */}
              <div className="tabs-navigation">
                <button
                  className={activeTab === "personal" ? "active" : ""}
                  onClick={() => setActiveTab("personal")}
                >
                  Personal
                </button>
                <button
                  className={activeTab === "trabajo" ? "active" : ""}
                  onClick={() => setActiveTab("trabajo")}
                >
                  Trabajo
                </button>
                <button
                  className={activeTab === "vehiculo" ? "active" : ""}
                  onClick={() => setActiveTab("vehiculo")}
                >
                  Vehículo
                </button>
                <button
                  className={activeTab === "rendimiento" ? "active" : ""}
                  onClick={() => setActiveTab("rendimiento")}
                >
                  Rendimiento
                </button>
                <button
                  className={activeTab === "ubicacion" ? "active" : ""}
                  onClick={() => setActiveTab("ubicacion")}
                >
                  Ubicación
                </button>
                <button
                  className={activeTab === "metricas" ? "active" : ""}
                  onClick={() => setActiveTab("metricas")}
                >
                  Métricas
                </button>
              </div>

              {/* Contenido de los tabs */}
              <div className="tab-content">
                {/* Tab Personal - KEEP EDIT MODE AS IS (complex functionality) */}
                {activeTab === "personal" && !isEditMode && (
                  <TabSection
                    title="Información Personal"
                    isEditMode={isEditMode}
                    isBlocked={isBlocked}
                    updateLoading={updateLoading}
                    updateMessage={updateMessage}
                    onBlock={() => handleShowConfirmModal("block")}
                    onUnblock={() => handleShowConfirmModal("unblock")}
                    onEdit={() => setIsEditMode(true)}
                    onSave={handleSaveChanges}
                    onCancel={handleCancelEdit}
                    fields={[
                      { label: "Nombre", value: riderDetails.name },
                      { label: "Email", value: riderDetails.email },
                      { label: "Teléfono Operativo", value: riderDetails.operationalPhoneNumber },
                      { label: "DNI", value: riderDetails.dni },
                      { label: "Ciudad", value: riderDetails.addressCity },
                      { label: "Fecha de Nacimiento", value: riderDetails.birthDate, formatter: formatters.date },
                      { label: "IBAN", value: riderDetails.bankData },
                      { label: "Glovo ID", value: riderDetails.glovoId },
                      { label: "Teléfono", value: riderDetails.phone },
                    ]}
                  />
                )}

                {/* Tab Personal - EDIT MODE (keep original complex form) */}
                {activeTab === "personal" && isEditMode && (
                  <div className="detail-section">
                    <div className="section-header buttons-functions">
                      <h3>Información Personal</h3>
                      <div className="section-spacer"></div>
                    </div>

                    {/* Mensaje de actualización */}
                    {updateMessage.text && (
                      <div className={`update-message ${updateMessage.type}`}>
                        {updateMessage.text}
                      </div>
                    )}

                    {/* MODO EDICIÓN - Complex form */}
                    <div className="detail-grid">
                      {[
                        {
                          label: "Nombre completo *",
                          name: "name",
                          value: editFormData.name,
                          disabled: true,
                          placeholder: "Nombre Apellido",
                        },
                        {
                          label: "Email *",
                          name: "email",
                          type: "email",
                          value: editFormData.email,
                          disabled: true,
                          placeholder: "ejemplo@email.com",
                        },
                        {
                          label: "Teléfono Operativo *",
                          name: "fields.operational_phone_number",
                          type: "tel",
                          value: editFormData.fields.operational_phone_number,
                          placeholder: "+34123456789",
                        },
                        {
                          label: "Teléfono",
                          name: "phone",
                          type: "tel",
                          value: editFormData.phone,
                          placeholder: "+34123456789",
                        },
                        {
                          label: "Nueva Contraseña (opcional)",
                          name: "password",
                          type: showPassword ? "text" : "password",
                          value: editFormData.password,
                          placeholder: "Mín 10 car, 1 mayús, 1 núm, 1 símbolo",
                          endAdornment: (
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              style={{
                                position: "absolute",
                                right: "8px",
                                background: "transparent",
                                border: "none",
                                color: "#a0a0a0",
                                cursor: "pointer",
                                padding: "4px",
                                fontSize: "18px",
                              }}
                            >
                              {showPassword ? "👁️" : "👁️‍🗨️"}
                            </button>
                          ),
                        },
                        {
                          label: "DNI/NIE",
                          name: "fields.id_number",
                          value: editFormData.fields.id_number,
                          placeholder: "12345678A",
                        },
                        {
                          label: "Fecha de Nacimiento",
                          name: "fields.date_of_birth",
                          type: "date",
                          value: editFormData.fields.date_of_birth,
                        },
                        {
                          label: "IBAN",
                          name: "bankData",
                          value: editFormData.bankData,
                          placeholder: "ES1234567890123456789012",
                        },
                      ].map((field) => (
                        <div key={field.name} className="detail-item">
                          <label>
                            {field.label}
                            {field.required && (
                              <span style={{ color: "#ff4444" }}>*</span>
                            )}
                          </label>
                          {field.name === "password" ? (
                            <div
                              style={{
                                position: "relative",
                                display: "flex",
                                alignItems: "center",
                              }}
                            >
                              <input
                                type={field.type}
                                value={field.value}
                                onChange={(e) => {
                                  const nameParts = field.name.split(".");
                                  if (nameParts.length > 1) {
                                    handleEditChange(
                                      `${nameParts[0]}.${nameParts[1]}`,
                                      e.target.value
                                    );
                                  } else {
                                    handleEditChange(field.name, e.target.value);
                                  }
                                }}
                                placeholder={field.placeholder}
                                disabled={field.disabled}
                                style={{
                                  width: "100%",
                                  padding: "8px",
                                  paddingRight: field.endAdornment ? "40px" : "8px",
                                  backgroundColor: "#252525",
                                  border: "1px solid #404040",
                                  borderRadius: "4px",
                                  color: "#e0e0e0",
                                  opacity: field.disabled ? 0.5 : 1,
                                }}
                              />
                              {field.endAdornment}
                            </div>
                          ) : (
                            <input
                              type={field.type || "text"}
                              value={field.value}
                              onChange={(e) => {
                                let value = e.target.value;

                                if (field.type === "tel") {
                                  value = value.replace(/[^0-9+]/g, '');
                                  if (value.indexOf('+') > 0) {
                                    value = value.replace(/\+/g, '');
                                  }
                                  const plusCount = (value.match(/\+/g) || []).length;
                                  if (plusCount > 1) {
                                    value = '+' + value.replace(/\+/g, '');
                                  }
                                }

                                const nameParts = field.name.split(".");
                                if (nameParts.length > 1) {
                                  handleEditChange(
                                    `${nameParts[0]}.${nameParts[1]}`,
                                    value
                                  );
                                } else {
                                  handleEditChange(field.name, value);
                                }
                              }}
                              placeholder={field.placeholder}
                              disabled={field.disabled}
                              style={{
                                width: "100%",
                                padding: "8px",
                                backgroundColor: "#252525",
                                border: "1px solid #404040",
                                borderRadius: "4px",
                                color: "#e0e0e0",
                                opacity: field.disabled ? 0.5 : 1,
                              }}
                            />
                          )}
                        </div>
                      ))}
                    </div>

                    {/* STARTING POINTS SECTION */}
                    <div className="starting-points-section">
                      <h4 className="starting-points-header">
                        <div className="starting-points-title">
                          Puntos de Inicio
                          {startingPointsModified && (
                            <span className="modified-badge">
                              Modificado
                            </span>
                          )}
                        </div>
                        <span className="starting-points-hint">
                          Selecciona los puntos desde donde el rider puede iniciar
                        </span>
                      </h4>

                      {(() => {
                        let riderCityId =
                          riderDetails?.startingPoints?.[0]?.cityId ||
                          riderDetails?.cityId;
                        riderCityId = mapCityId(riderCityId);
                        const relatedCityIds = getAllRelatedCityIds(riderCityId);
                        const filteredStartingPoints = allStartingPoints.filter(
                          (sp) => relatedCityIds.includes(sp.city_id)
                        );

                        if (filteredStartingPoints.length > 0) {
                          return (
                            <>
                              <div className="starting-points-container">
                                <div className="starting-points-grid">
                                  {filteredStartingPoints.map((sp) => {
                                    const isSelected = editFormData.startingPointIds.includes(sp.id);
                                    return (
                                      <label
                                        key={sp.id}
                                        className={`starting-point-checkbox ${isSelected ? 'selected' : ''}`}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={isSelected}
                                          onChange={() => handleStartingPointToggle(sp.id)}
                                        />
                                        <span className={`starting-point-name ${isSelected ? 'selected' : ''}`}>
                                          {sp.name}
                                        </span>
                                      </label>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className={`starting-points-summary ${editFormData.startingPointIds.length === 0 ? 'empty' : 'has-points'}`}>
                                {editFormData.startingPointIds.length === 0 ? (
                                  <>
                                    <span className="warning">
                                      Sin puntos de inicio seleccionados
                                    </span>
                                    <span className="warning-hint">
                                      El rider no podrá trabajar
                                    </span>
                                  </>
                                ) : (
                                  <span className="success">
                                    {editFormData.startingPointIds.length} punto
                                    {editFormData.startingPointIds.length !== 1 ? "s" : ""}{" "}
                                    seleccionado
                                    {editFormData.startingPointIds.length !== 1 ? "s" : ""}
                                  </span>
                                )}
                              </div>
                            </>
                          );
                        } else {
                          return (
                            <div className="no-starting-points">
                              <p>
                                No hay puntos de inicio disponibles para la ciudad del rider
                              </p>
                              <p className="city-id">
                                Ciudad ID: {riderCityId || "No definida"}
                              </p>
                            </div>
                          );
                        }
                      })()}
                    </div>

                    {/* Action buttons */}
                    <div className="action-buttons">
                      <button
                        onClick={handleCancelEdit}
                        disabled={updateLoading}
                        className="btn-cancel"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={handleSaveChanges}
                        disabled={updateLoading}
                        className="btn-save"
                      >
                        {updateLoading ? "Guardando..." : "Guardar Cambios"}
                      </button>
                    </div>
                  </div>
                )}
                {/* Tab Trabajo */}
                {activeTab === "trabajo" && (
                  <TabSection
                    title="Información Laboral"
                    showActions={false}
                    fields={[
                      { label: "Estado", value: riderDetails.status },
                      { label: "Tipo de Contrato", value: riderDetails.contractType },
                      { label: "Nombre del Contrato", value: riderDetails.contractName },
                      { label: "Puesto", value: riderDetails.jobTitle },
                      {
                        label: "Ciudad de Trabajo",
                        value: riderDetails.cityName ||
                               cities.find(city => city.id === riderDetails.cityId)?.name ||
                               `Ciudad ID: ${riderDetails.cityId}`
                      },
                      { label: "Empresa ID", value: riderDetails.companyId },
                      { label: "Inicio de Contrato", value: riderDetails.contractStartDate, formatter: formatters.date },
                      { label: "Fin de Contrato", value: riderDetails.contractEndDate, formatter: formatters.date },
                      { label: "Turno Activo", value: riderDetails.activeShiftStartedAt || "Sin turno activo" },
                    ]}
                  />
                )}
                {/* Tab Vehículo */}
                {activeTab === "vehiculo" && (
                  <TabSection
                    title="Información del Vehículo"
                    showActions={false}
                    fields={[
                      { label: "Tiene Caja", value: riderDetails.hasBox, formatter: formatters.boolean },
                      { label: "Material Recibido", value: riderDetails.materialReceived, formatter: formatters.boolean },
                    ]}
                  >
                    {/* Custom content: Current Vehicle */}
                    {riderDetails.currentVehicle && (
                      <div className="vehicle-info" style={{ marginBottom: "20px" }}>
                        <h4>Vehículo Actual</h4>
                        <div className="detail-grid">
                          <div className="detail-item">
                            <span className="detail-label">Nombre:</span>
                            <span className="detail-value">{riderDetails.currentVehicle.name || "N/A"}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">ID:</span>
                            <span className="detail-value">{riderDetails.currentVehicle.id || "N/A"}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">Velocidad por defecto:</span>
                            <span className="detail-value">
                              {riderDetails.currentVehicle.defaultSpeed
                                ? `${riderDetails.currentVehicle.defaultSpeed} km/h`
                                : "N/A"}
                            </span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">Perfil:</span>
                            <span className="detail-value">{riderDetails.currentVehicle.profile || "N/A"}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Custom content: Assigned Vehicles */}
                    {riderDetails.assignedVehicles && riderDetails.assignedVehicles.length > 0 && (
                      <div className="assigned-vehicles">
                        <h4>Vehículos Asignados</h4>
                        <div className="vehicles-list">
                          {riderDetails.assignedVehicles.map((vehicle, index) => (
                            <div key={index} className="vehicle-card">
                              <span>{vehicle.vehicleTypeName || "Sin nombre"}</span>
                              <span className={vehicle.active ? "active" : "inactive"}>
                                {vehicle.active ? "Activo" : "Inactivo"}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </TabSection>
                )}
                {/* Tab Rendimiento */}
                {activeTab === "rendimiento" && (
                  <TabSection
                    title="Métricas de Rendimiento"
                    showActions={false}
                  >
                    {riderDetails.dataSource === "ROOSTER_ONLY" ? (
                      <div className="metrics-unavailable">
                        <h4>Métricas no disponibles</h4>
                        <p>
                          Las métricas solo están disponibles cuando el rider está activo.
                        </p>
                        <p className="hint">
                          Los datos de rendimiento, entregas y billetera se actualizan en tiempo real cuando el rider está trabajando.
                        </p>
                      </div>
                    ) : (
                      <>
                        {/* Entregas */}
                        {riderDetails.deliveries && (
                          <div className="performance-card">
                            <h4>Entregas</h4>
                            <div className="detail-grid">
                              {[
                                { label: "Entrega Activa", value: riderDetails.deliveries.hasActiveDelivery, formatter: formatters.boolean },
                                { label: "Completadas", value: riderDetails.deliveries.completedDeliveriesCount || 0 },
                                { label: "Canceladas", value: riderDetails.deliveries.cancelledDeliveriesCount || 0 },
                                { label: "Canceladas por Issue", value: riderDetails.deliveries.cancelledByIssueService || 0 },
                                { label: "Canceladas por Otros", value: riderDetails.deliveries.cancelledByOtherReasons || 0 },
                                { label: "Aceptadas", value: riderDetails.deliveries.acceptedDeliveriesCount || 0 },
                                { label: "Tiempo espera Pickup", value: riderDetails.deliveries.totalPickupWaitTime, formatter: formatters.timeSpent },
                                { label: "Tiempo espera Dropoff", value: riderDetails.deliveries.totalDropoffWaitTime, formatter: formatters.timeSpent },
                              ].map((field, index) => (
                                <div key={index} className="detail-item">
                                  <span className="detail-label">{field.label}:</span>
                                  <span className="detail-value">
                                    {field.formatter ? field.formatter(field.value) : (field.value ?? "N/A")}
                                  </span>
                                </div>
                              ))}
                            </div>

                            {/* Direcciones de entrega activas */}
                            {riderDetails.deliveries.activeDropoffAddresses?.length > 0 && (
                              <div style={{ marginTop: "20px" }}>
                                <h5 className="active-dropoff-header">
                                  Direcciones de Entrega Activas:
                                </h5>
                                <ul className="active-dropoff-list">
                                  {riderDetails.deliveries.activeDropoffAddresses.map((address, index) => (
                                    <li key={index} className="active-dropoff-item">
                                      {index + 1}. {address}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Tasas de Rendimiento */}
                        {riderDetails.performance && (
                          <div className="performance-card">
                            <h4>Tasas de Rendimiento</h4>
                            <div className="detail-grid">
                              {[
                                { label: "Tasa de Utilización", value: riderDetails.performance.utilizationRate, formatter: formatters.percentage },
                                { label: "Tasa de Aceptación", value: riderDetails.performance.acceptanceRate, formatter: formatters.percentage },
                              ].map((field, index) => (
                                <div key={index} className="detail-item">
                                  <span className="detail-label">{field.label}:</span>
                                  <span className="detail-value metric-percentage">
                                    {field.formatter(field.value)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Tiempo */}
                        {riderDetails.performance?.timeSpent && (
                          <div className="performance-card">
                            <h4>Tiempo</h4>
                            <div className="detail-grid">
                              {[
                                { label: "Trabajado", value: riderDetails.performance.timeSpent.workedSeconds, formatter: formatters.timeSpent },
                                { label: "En descanso", value: riderDetails.performance.timeSpent.breakSeconds, formatter: formatters.timeSpent },
                                { label: "Tarde", value: riderDetails.performance.timeSpent.lateSeconds, formatter: formatters.timeSpent },
                                { label: "Número de descansos", value: riderDetails.performance.timeSpent.numberOfBreaks || 0 },
                              ].map((field, index) => (
                                <div key={index} className="detail-item">
                                  <span className="detail-label">{field.label}:</span>
                                  <span className="detail-value">
                                    {field.formatter ? field.formatter(field.value) : field.value}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Billetera */}
                        {riderDetails.wallet && (
                          <div className="performance-card">
                            <h4>Billetera</h4>
                            <div className="detail-grid">
                              {[
                                { label: "Balance", value: riderDetails.wallet.balance, formatter: formatters.currency, className: "metric-money" },
                                { label: "Estado del Límite", value: riderDetails.wallet.limitStatus || "Normal" },
                              ].map((field, index) => (
                                <div key={index} className="detail-item">
                                  <span className="detail-label">{field.label}:</span>
                                  <span className={`detail-value ${field.className || ''}`}>
                                    {field.formatter ? field.formatter(field.value) : field.value}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </TabSection>
                )}
                {/* Tab Ubicación */}
                {activeTab === "ubicacion" && (
                  <TabSection
                    title="Información de Ubicación"
                    showActions={false}
                    fields={
                      riderDetails.currentLocation?.latitude && riderDetails.currentLocation?.longitude
                        ? [
                            {
                              label: "Latitud",
                              value: riderDetails.currentLocation.latitude?.toFixed(6)
                            },
                            {
                              label: "Longitud",
                              value: riderDetails.currentLocation.longitude?.toFixed(6)
                            },
                            {
                              label: "Precisión",
                              value: riderDetails.currentLocation.accuracy
                                ? `${riderDetails.currentLocation.accuracy.toFixed(2)} metros`
                                : "No disponible"
                            },
                            {
                              label: "Última actualización",
                              value: riderDetails.currentLocation.locationUpdatedAt || "No disponible"
                            },
                          ]
                        : null
                    }
                  >
                    {/* Custom content: Map buttons */}
                    {riderDetails.currentLocation?.latitude && riderDetails.currentLocation?.longitude ? (
                      <div className="map-buttons">
                        <a
                          href={`https://www.google.com/maps?q=${riderDetails.currentLocation.latitude},${riderDetails.currentLocation.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-map"
                        >
                          Ver en Google Maps
                        </a>
                        <button
                          className="btn-map btn-internal-map"
                          onClick={() => {
                            const event = new CustomEvent("centerMapOnRider", {
                              detail: {
                                riderId: riderId,
                                latitude: riderDetails.currentLocation.latitude,
                                longitude: riderDetails.currentLocation.longitude,
                                riderData: {
                                  employeeId: riderId,
                                  name: riderDetails.name,
                                  status: riderDetails.status,
                                  hasActiveDelivery: riderDetails.deliveries?.hasActiveDelivery,
                                  vehicleName: riderDetails.currentVehicle?.name,
                                  cityId: riderDetails.cityId,
                                },
                              },
                            });
                            window.dispatchEvent(event);
                            onClose();
                          }}
                        >
                          Ver en el mapa
                        </button>
                      </div>
                    ) : (
                      <p className="no-data">
                        No hay información de ubicación disponible
                        <br />
                        <small>
                          La ubicación solo está disponible cuando el rider está activo.
                        </small>
                      </p>
                    )}

                    {/* Custom content: Starting points list */}
                    {riderDetails.startingPoints && riderDetails.startingPoints.length > 0 && (
                      <div className="starting-points">
                        <h4>Puntos de Inicio</h4>
                        <div className="points-list">
                          {riderDetails.startingPoints.map((point, index) => (
                            <div key={index} className="point-item">
                              <span>{point.name || "Sin nombre"}</span>
                              <span className="point-city">Ciudad ID: {point.cityId || "N/A"}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </TabSection>
                )}
                {activeTab === "metricas" && (
                  <div className="detail-section">
                    <h3>Métricas Diarias</h3>
                    <Calendar riderId={riderId} />
                  </div>
                )}
              </div>

              {/* Información adicional al pie */}
              <div className="modal-footer-info">
                <div className="data-source">
                  <span>
                    Fuente:{" "}
                    {riderDetails.dataSource === "ROOSTER_ONLY"
                      ? "Solo datos estáticos"
                      : riderDetails.dataSource === "FULL"
                      ? "Datos completos"
                      : riderDetails.dataSource || "Desconocida"}
                  </span>
                  <span>
                    Completo: {formatters.boolean(riderDetails.isDataComplete)}
                  </span>
                </div>
                <div className="last-update">
                  Última actualización:{" "}
                  {riderDetails.lastUpdated || "No disponible"}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      {/* Modal de Confirmación */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, action: null })}
        onConfirm={handleConfirmAction}
        message={
          confirmModal.action === "block"
            ? "¿Estás seguro que quieres bloquear este rider?"
            : "¿Estás seguro que quieres desbloquear este rider?"
        }
        confirmText="Sí"
        cancelText="Cancelar"
        confirmButtonColor={
          confirmModal.action === "block" ? "#db3a3a" : "#22c55e"
        }
      />
    </>
  );
}

export default RiderDetailModal;
