import React, { useState, useEffect } from "react";
import "./RiderDetailModal.css";
import { formatters } from "../../../../utils/formatters";
import {
  getCities,
  getApiConfig,
  getStartingPointIds,
} from "../../../../config/companies";
import { getAllRelatedCityIds } from "../../../../utils/constants";
import ConfirmationModal from "./ConfirmationModal";
import Calendar from '../../calendar/Calendar';

function RiderDetailModal({ riderId, isOpen, onClose, company }) {
  const [riderDetails, setRiderDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("personal");
  const [isEditMode, setIsEditMode] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const allStartingPoints = getStartingPointIds(company);
  const [originalStartingPoints, setOriginalStartingPoints] = useState([]);
  const [startingPointsModified, setStartingPointsModified] = useState(false);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    action: null,
  });

  // NUEVO: Estados para el modo de edición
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

  const cities = getCities(company);
  const [showPassword, setShowPassword] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateMessage, setUpdateMessage] = useState({ type: "", text: "" });
  const urls = getApiConfig(company);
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
      console.log("📡 Iniciando fetch de detalles para rider:", riderId);
      fetchRiderDetails();
    }
  }, [isOpen, riderId]);
  useEffect(() => {
    if (riderDetails) {
      console.log("Inicializando formulario con:", riderDetails);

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

  // Función para mapear IDs antiguas a nuevas
  const mapCityId = (cityId) => {
    if (cityId === 240) return 734;  // Brunete: 240 -> 734
    if (cityId === 414) return 914;  // La Palma: 414 -> 914
    return cityId;
  };

  // Función para desbloquear rider asignándole todos los starting points de su ciudad
  const handleUnblockRider = async (riderId) => {
    try {
      // Obtener la cityId del rider actual
      let riderCityId =
        riderDetails?.cityId || riderDetails?.startingPoints?.[0]?.cityId;

      // Mapear ID antigua a nueva si es necesario
      riderCityId = mapCityId(riderCityId);

      // Obtener todas las IDs relacionadas (zone_id + city_id) para manejar el mapeo de Glovo
      const relatedCityIds = getAllRelatedCityIds(riderCityId);

      const allStartingPoints = getStartingPointIds(company);
      const cityStartingPoints = allStartingPoints.filter(
        (sp) => relatedCityIds.includes(sp.city_id)
      );
      const startingPointIds = cityStartingPoints.map((sp) => sp.id);
      console.log("Starting points a asignar:", startingPointIds);
      const startingPointsResponse = await fetch(
        `${urls.base}/riders/${riderId}/starting-points`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            starting_point_ids: startingPointIds,
          }),
        }
      );

      if (!startingPointsResponse.ok) {
        const errorText = await startingPointsResponse.text();
        console.error("Error al desbloquear rider:", errorText);
        alert("Error al desbloquear el rider");
      } else {
        console.log(
          "Rider desbloqueado correctamente con",
          startingPointIds.length,
          "puntos de inicio"
        );
        setIsBlocked(false);
        setUpdateMessage({
          type: "success",
          text: `✅ Rider desbloqueado con ${startingPointIds.length} puntos de inicio asignados`,
        });
      }
    } catch (error) {
      console.error("Error en handleUnblockRider:", error);
      alert("Error al desbloquear el rider: " + error.message);
    }
  };

  // Función para bloquear rider (quitar todos los starting points)
  const handleBlockRider = async (riderId) => {
    try {
      // Enviar array vacío para quitar todos los starting points
      const startingPointsResponse = await fetch(
        `${urls.base}/riders/${riderId}/starting-points`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            starting_point_ids: [],
          }),
        }
      );

      if (!startingPointsResponse.ok) {
        const errorText = await startingPointsResponse.text();
        console.error("Error al bloquear rider:", errorText);
        alert("Error al bloquear el rider");
      } else {
        console.log("Rider bloqueado correctamente");
        setIsBlocked(true);
        setUpdateMessage({
          type: "success",
          text: "✅ Rider bloqueado correctamente",
        });
      }
    } catch (error) {
      console.error("Error en handleBlockRider:", error);
      alert("Error al bloquear el rider: " + error.message);
    }
  };

  const fetchRiderDetails = async () => {
    setLoading(true);
    setError(null);
    setIsEditMode(false); // Reset edit mode al cargar
    setUpdateMessage({ type: "", text: "" }); // Clear messages

    try {
      const response = await fetch(`${urls.base}/riders/${riderId}/details`);
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      const data = await response.json();
      console.log(data);
      setRiderDetails(data);
    } catch (err) {
      setError("Error cargando detalles del rider: " + err.message);
      console.error("Error fetching rider details:", err);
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
        console.log(
          "📤 Enviando actualización de datos:",
          JSON.stringify(updatePayload, null, 2)
        );

        const response = await fetch(`${urls.base}/riders/${riderId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(updatePayload),
        });

        if (!response.ok) {
          const errorText = await response.text();
          let errorMessage = "Error actualizando datos";

          try {
            const errorJson = JSON.parse(errorText);

            // Si hay errores de validación específicos, mostrarlos
            if (errorJson.validation_errors) {
              const validationMessages = Object.entries(errorJson.validation_errors)
                .map(([field, message]) => {
                  // Traducir nombres de campos al español
                  const fieldNames = {
                    'password': 'Contraseña',
                    'phone': 'Teléfono',
                    'email': 'Email',
                    'name': 'Nombre',
                    'bankData': 'Datos bancarios'
                  };
                  const fieldName = fieldNames[field] || field;
                  return `${fieldName}: ${message}`;
                })
                .join(', ');
              errorMessage = validationMessages;
            } else {
              errorMessage = errorJson.message || errorJson.error || errorMessage;
            }
          } catch (e) {
            errorMessage = errorText || errorMessage;
          }

          console.error("Error actualizando datos:", errorMessage);
          setUpdateMessage({
            type: "error",
            text: `❌ ${errorMessage}`,
          });
          setUpdateLoading(false);
          return;
        } else {
          successMessages.push("Datos actualizados");
        }
      }

      // ACTUALIZAR STARTING POINTS si han cambiado
      if (startingPointsModified) {
        console.log(
          "📍 Actualizando starting points:",
          editFormData.startingPointIds
        );

        const startingPointsResponse = await fetch(
          `${urls.base}/riders/${riderId}/starting-points`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              starting_point_ids: editFormData.startingPointIds,
            }),
          }
        );

        if (!startingPointsResponse.ok) {
          const errorText = await startingPointsResponse.text();
          let errorMessage = "Error al actualizar puntos de inicio";

          try {
            const errorJson = JSON.parse(errorText);

            // Si hay errores de validación específicos, mostrarlos
            if (errorJson.validation_errors) {
              const validationMessages = Object.values(errorJson.validation_errors).join(', ');
              errorMessage = validationMessages;
            } else {
              errorMessage = errorJson.message || errorJson.error || errorMessage;
            }
          } catch (e) {
            errorMessage = errorText || errorMessage;
          }

          console.error("Error actualizando starting points:", errorMessage);
          setUpdateMessage({
            type: "error",
            text: `❌ ${errorMessage}`,
          });
          setUpdateLoading(false);
          return;
        } else {
          successMessages.push("Puntos de inicio actualizados");
          // Actualizar los starting points originales después del éxito
          setOriginalStartingPoints([...editFormData.startingPointIds]);
          setStartingPointsModified(false);

          // Si solo se actualizaron starting points y ahora está vacío, actualizar isBlocked
          if (editFormData.startingPointIds.length === 0) {
            setIsBlocked(true);
          } else {
            setIsBlocked(false);
          }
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
            const response = await fetch(
              `${urls.base}/riders/${riderId}/details?t=${Date.now()}`
            );
            const data = await response.json();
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
                {activeTab === "personal" && (
                  <div className="detail-section">
                    <div
                      className="buttons-functions"
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "20px",
                      }}
                    >
                      <h3>Información Personal</h3>
                      <div style={{ flexGrow: 1 }}></div>

                      {!isEditMode && (
                        <>
                          {!isBlocked ? (
                            <button
                              onClick={() => handleShowConfirmModal("block")}
                              style={{
                                marginRight: "10px",
                                padding: "8px 16px",
                                backgroundColor: "#db3a3aff",
                                color: "white",
                                border: "none",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "14px",
                                fontWeight: "600",
                              }}
                            >
                              Bloquear
                            </button>
                          ) : (
                            <button
                              onClick={() => handleShowConfirmModal("unblock")}
                              style={{
                                marginRight: "10px",
                                padding: "8px 16px",
                                backgroundColor: "#22c55e",
                                color: "white",
                                border: "none",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "14px",
                                fontWeight: "600",
                              }}
                            >
                              Desbloquear
                            </button>
                          )}
                          <button
                            onClick={() => setIsEditMode(true)}
                            style={{
                              marginLeft: "auto",
                              padding: "8px 16px",
                              backgroundColor: "#3b82f6",
                              color: "white",
                              border: "none",
                              borderRadius: "6px",
                              cursor: "pointer",
                              fontSize: "14px",
                              fontWeight: "600",
                            }}
                          >
                            Modificar
                          </button>
                        </>
                      )}
                    </div>
                    {/* Mensaje de actualización */}
                    {updateMessage.text && (
                      <div
                        style={{
                          padding: "10px",
                          borderRadius: "6px",
                          marginBottom: "15px",
                          backgroundColor:
                            updateMessage.type === "success"
                              ? "#14532d"
                              : "#450a0a",
                          color:
                            updateMessage.type === "success"
                              ? "#86efac"
                              : "#fca5a5",
                          border: `1px solid ${
                            updateMessage.type === "success"
                              ? "#166534"
                              : "#7f1d1d"
                          }`,
                        }}
                      >
                        {updateMessage.text}
                      </div>
                    )}

                    {isEditMode ? (
                      // MODO EDICIÓN
                      <>
                        <div className="detail-grid">
                          {[
                            // DATOS PRINCIPALES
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
                              value:
                                editFormData.fields.operational_phone_number,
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
                              placeholder:
                                "Mín 10 car, 1 mayús, 1 núm, 1 símbolo",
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
                            // DATOS PERSONALES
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
                            // DATOS BANCARIOS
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
                                // Campo especial para contraseña con botón de mostrar/ocultar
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
                                        handleEditChange(
                                          field.name,
                                          e.target.value
                                        );
                                      }
                                    }}
                                    placeholder={field.placeholder}
                                    disabled={field.disabled}
                                    style={{
                                      width: "100%",
                                      padding: "8px",
                                      paddingRight: field.endAdornment
                                        ? "40px"
                                        : "8px",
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
                                // Campos normales
                                <input
                                  type={field.type || "text"}
                                  value={field.value}
                                  onChange={(e) => {
                                    let value = e.target.value;

                                    // Validar campos de teléfono: solo números y + al inicio
                                    if (field.type === "tel") {
                                      // Permitir solo números y + al inicio
                                      value = value.replace(/[^0-9+]/g, '');
                                      // Permitir + solo al inicio
                                      if (value.indexOf('+') > 0) {
                                        value = value.replace(/\+/g, '');
                                      }
                                      // Solo un + permitido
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
                                      handleEditChange(
                                        field.name,
                                        value
                                      );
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
                              {field.hint && (
                                <small
                                  style={{ color: "#888", fontSize: "12px" }}
                                >
                                  {field.hint}
                                </small>
                              )}
                            </div>
                          ))}
                        </div>

                        {/* SECCIÓN DE STARTING POINTS - FUERA DEL GRID */}
                        <div
                          className="starting-points-section"
                          style={{
                            marginTop: "25px",
                            padding: "20px",
                            backgroundColor: "#1a1a1a",
                            borderRadius: "8px",
                            border: "1px solid #333",
                            width: "100%",
                          }}
                        >
                          <h4
                            style={{
                              marginBottom: "15px",
                              color: "#fff",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                              }}
                            >
                              Puntos de Inicio
                              {startingPointsModified && (
                                <span
                                  style={{
                                    fontSize: "12px",
                                    color: "#fbbf24",
                                    backgroundColor: "#422006",
                                    padding: "2px 8px",
                                    borderRadius: "4px",
                                  }}
                                >
                                  Modificado
                                </span>
                              )}
                            </div>
                            <span style={{ fontSize: "12px", color: "#888" }}>
                              Selecciona los puntos desde donde el rider puede
                              iniciar
                            </span>
                          </h4>

                          {(() => {
                            let riderCityId =
                              riderDetails?.startingPoints?.[0]?.cityId ||
                              riderDetails?.cityId;

                            // Mapear ID antigua a nueva si es necesario (Brunete: 240 -> 734)
                            riderCityId = mapCityId(riderCityId);

                            // Obtener todas las IDs relacionadas (zone_id + city_id)
                            const relatedCityIds = getAllRelatedCityIds(riderCityId);

                            // Filtrar starting points por todas las IDs relacionadas
                            const filteredStartingPoints =
                              allStartingPoints.filter(
                                (sp) => relatedCityIds.includes(sp.city_id)
                              );

                            if (filteredStartingPoints.length > 0) {
                              return (
                                <>
                                  <div
                                    style={{
                                      backgroundColor: "#252525",
                                      borderRadius: "6px",
                                      border: "1px solid #404040",
                                      padding: "15px",
                                      maxHeight: "250px",
                                      overflowY: "auto",
                                    }}
                                  >
                                    <div
                                      style={{
                                        display: "grid",
                                        gridTemplateColumns:
                                          "repeat(auto-fill, minmax(180px, 1fr))",
                                        gap: "10px",
                                      }}
                                    >
                                      {filteredStartingPoints.map((sp) => (
                                        <label
                                          key={sp.id}
                                          style={{
                                            display: "flex",
                                            alignItems: "center",
                                            padding: "10px 12px",
                                            backgroundColor:
                                              editFormData.startingPointIds.includes(
                                                sp.id
                                              )
                                                ? "#1e3a1e"
                                                : "#2a2a2a",
                                            borderRadius: "6px",
                                            cursor: "pointer",
                                            transition: "all 0.2s",
                                            border:
                                              editFormData.startingPointIds.includes(
                                                sp.id
                                              )
                                                ? "2px solid #22c55e"
                                                : "2px solid transparent",
                                          }}
                                          onMouseEnter={(e) => {
                                            if (
                                              !editFormData.startingPointIds.includes(
                                                sp.id
                                              )
                                            ) {
                                              e.currentTarget.style.backgroundColor =
                                                "#333";
                                            }
                                          }}
                                          onMouseLeave={(e) => {
                                            if (
                                              !editFormData.startingPointIds.includes(
                                                sp.id
                                              )
                                            ) {
                                              e.currentTarget.style.backgroundColor =
                                                "#2a2a2a";
                                            }
                                          }}
                                        >
                                          <input
                                            type="checkbox"
                                            checked={editFormData.startingPointIds.includes(
                                              sp.id
                                            )}
                                            onChange={() =>
                                              handleStartingPointToggle(sp.id)
                                            }
                                            style={{
                                              marginRight: "8px",
                                              width: "18px",
                                              height: "18px",
                                              cursor: "pointer",
                                              accentColor: "#22c55e",
                                            }}
                                          />
                                          <span
                                            style={{
                                              color:
                                                editFormData.startingPointIds.includes(
                                                  sp.id
                                                )
                                                  ? "#86efac"
                                                  : "#e0e0e0",
                                              fontSize: "13px",
                                              fontWeight:
                                                editFormData.startingPointIds.includes(
                                                  sp.id
                                                )
                                                  ? "500"
                                                  : "400",
                                              whiteSpace: "nowrap",
                                              overflow: "hidden",
                                              textOverflow: "ellipsis",
                                            }}
                                          >
                                            {sp.name}
                                          </span>
                                        </label>
                                      ))}
                                    </div>
                                  </div>

                                  <div
                                    style={{
                                      marginTop: "12px",
                                      padding: "10px 15px",
                                      backgroundColor:
                                        editFormData.startingPointIds.length ===
                                        0
                                          ? "#422006"
                                          : "#14532d",
                                      borderRadius: "6px",
                                      border: `1px solid ${
                                        editFormData.startingPointIds.length ===
                                        0
                                          ? "#854d0e"
                                          : "#166534"
                                      }`,
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                    }}
                                  >
                                    {editFormData.startingPointIds.length ===
                                    0 ? (
                                      <>
                                        <div
                                          style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                          }}
                                        >
                                          <span
                                            style={{
                                              color: "#fbbf24",
                                              fontSize: "13px",
                                            }}
                                          >
                                            Sin puntos de inicio seleccionados
                                          </span>
                                        </div>
                                        <span
                                          style={{
                                            color: "#fbbf24",
                                            fontSize: "11px",
                                            opacity: "0.8",
                                          }}
                                        >
                                          El rider no podrá trabajar
                                        </span>
                                      </>
                                    ) : (
                                      <div
                                        style={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: "8px",
                                        }}
                                      >
                                        <span
                                          style={{
                                            color: "#86efac",
                                            fontSize: "13px",
                                          }}
                                        >
                                          {editFormData.startingPointIds.length}{" "}
                                          punto
                                          {editFormData.startingPointIds
                                            .length !== 1
                                            ? "s"
                                            : ""}{" "}
                                          seleccionado
                                          {editFormData.startingPointIds
                                            .length !== 1
                                            ? "s"
                                            : ""}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                </>
                              );
                            } else {
                              return (
                                <div
                                  style={{
                                    padding: "30px",
                                    textAlign: "center",
                                    backgroundColor: "#252525",
                                    borderRadius: "6px",
                                    border: "1px solid #404040",
                                  }}
                                >
                                  <p
                                    style={{
                                      color: "#888",
                                      fontSize: "14px",
                                      margin: "0",
                                    }}
                                  >
                                    No hay puntos de inicio disponibles para la
                                    ciudad del rider
                                  </p>
                                  <p
                                    style={{
                                      color: "#666",
                                      fontSize: "12px",
                                      marginTop: "5px",
                                    }}
                                  >
                                    Ciudad ID: {riderCityId || "No definida"}
                                  </p>
                                </div>
                              );
                            }
                          })()}
                        </div>

                        {/* Botones de acción */}
                        <div
                          style={{
                            display: "flex",
                            gap: "10px",
                            marginTop: "20px",
                            justifyContent: "flex-end",
                          }}
                        >
                          <button
                            onClick={handleCancelEdit}
                            disabled={updateLoading}
                            style={{
                              padding: "10px 20px",
                              backgroundColor: "#6c757d",
                              color: "white",
                              border: "none",
                              borderRadius: "6px",
                              cursor: updateLoading ? "not-allowed" : "pointer",
                              opacity: updateLoading ? 0.5 : 1,
                            }}
                          >
                            Cancelar
                          </button>
                          <button
                            onClick={handleSaveChanges}
                            disabled={updateLoading}
                            style={{
                              padding: "10px 20px",
                              backgroundColor: "#22c55e",
                              color: "white",
                              border: "none",
                              borderRadius: "6px",
                              cursor: updateLoading ? "not-allowed" : "pointer",
                              opacity: updateLoading ? 0.5 : 1,
                            }}
                          >
                            {updateLoading ? "Guardando..." : "Guardar Cambios"}
                          </button>
                        </div>
                      </>
                    ) : (
                      // MODO VISUALIZACIÓN
                      <div className="detail-grid">
                        <div className="detail-item">
                          <label>Nombre:</label>
                          <span>{riderDetails.name || "No especificado"}</span>
                        </div>
                        <div className="detail-item">
                          <label>Email:</label>
                          <span>{riderDetails.email || "No especificado"}</span>
                        </div>
                        <div className="detail-item">
                          <label>Teléfono Operativo:</label>
                          <span>
                            {riderDetails.operationalPhoneNumber ||
                              "No especificado"}
                          </span>
                        </div>
                        <div className="detail-item">
                          <label>DNI:</label>
                          <span>{riderDetails.dni || "No especificado"}</span>
                        </div>
                        <div className="detail-item">
                          <label>Ciudad:</label>
                          <span>
                            {riderDetails.addressCity || "No especificada"}
                          </span>
                        </div>
                        <div className="detail-item">
                          <label>Fecha de Nacimiento:</label>
                          <span>{formatters.date(riderDetails.birthDate)}</span>
                        </div>
                        <div className="detail-item">
                          <label>IBAN:</label>
                          <span>
                            {riderDetails.bankData || "No especificado"}
                          </span>
                        </div>
                        <div className="detail-item">
                          <label>Glovo ID:</label>
                          <span>
                            {riderDetails.glovoId || "No especificado"}
                          </span>
                        </div>
                        <div className="detail-item">
                          <label>Teléfono:</label>
                          <span>{riderDetails.phone || "No especificado"}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {/* Resto de tabs sin cambios... */}
                {/* Tab Trabajo */}
                {activeTab === "trabajo" && (
                  <div className="detail-section">
                    <h3>Información Laboral</h3>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <label>Estado:</label>
                        <span className={`status-badge ${riderDetails.status}`}>
                          {riderDetails.status || "Desconocido"}
                        </span>
                      </div>
                      <div className="detail-item">
                        <label>Tipo de Contrato:</label>
                        <span>
                          {riderDetails.contractType || "No especificado"}
                        </span>
                      </div>
                      <div className="detail-item">
                        <label>Nombre del Contrato:</label>
                        <span>
                          {riderDetails.contractName || "No especificado"}
                        </span>
                      </div>
                      <div className="detail-item">
                        <label>Puesto:</label>
                        <span>
                          {riderDetails.jobTitle || "No especificado"}
                        </span>
                      </div>
                      <div className="detail-item">
                        <label>Ciudad de Trabajo:</label>
                        <span>
                          {riderDetails.cityName ||
                            cities.find(
                              (city) => city.id === riderDetails.cityId
                            )?.name ||
                            `Ciudad ID: ${riderDetails.cityId}`}
                        </span>{" "}
                      </div>
                      <div className="detail-item">
                        <label>Empresa ID:</label>
                        <span>
                          {riderDetails.companyId || "No especificado"}
                        </span>
                      </div>
                      <div className="detail-item">
                        <label>Inicio de Contrato:</label>
                        <span>
                          {formatters.date(riderDetails.contractStartDate)}
                        </span>
                      </div>
                      <div className="detail-item">
                        <label>Fin de Contrato:</label>
                        <span>
                          {formatters.date(riderDetails.contractEndDate)}
                        </span>
                      </div>
                      <div className="detail-item">
                        <label>Turno Activo:</label>
                        <span>
                          {riderDetails.activeShiftStartedAt ||
                            "Sin turno activo"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
                {/* Tab Vehículo */}
                {activeTab === "vehiculo" && (
                  <div className="detail-section">
                    <h3>Información del Vehículo</h3>

                    {riderDetails.currentVehicle && (
                      <div className="vehicle-info">
                        <h4>Vehículo Actual</h4>
                        <div className="detail-grid">
                          <div className="detail-item">
                            <label>Nombre:</label>
                            <span>
                              {riderDetails.currentVehicle.name || "N/A"}
                            </span>
                          </div>
                          <div className="detail-item">
                            <label>ID:</label>
                            <span>
                              {riderDetails.currentVehicle.id || "N/A"}
                            </span>
                          </div>
                          <div className="detail-item">
                            <label>Velocidad por defecto:</label>
                            <span>
                              {riderDetails.currentVehicle.defaultSpeed
                                ? `${riderDetails.currentVehicle.defaultSpeed} km/h`
                                : "N/A"}
                            </span>
                          </div>
                          <div className="detail-item">
                            <label>Perfil:</label>
                            <span>
                              {riderDetails.currentVehicle.profile || "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {riderDetails.assignedVehicles &&
                      riderDetails.assignedVehicles.length > 0 && (
                        <div className="assigned-vehicles">
                          <h4>Vehículos Asignados</h4>
                          <div className="vehicles-list">
                            {riderDetails.assignedVehicles.map(
                              (vehicle, index) => (
                                <div key={index} className="vehicle-card">
                                  <span>
                                    {vehicle.vehicleTypeName || "Sin nombre"}
                                  </span>
                                  <span
                                    className={
                                      vehicle.active ? "active" : "inactive"
                                    }
                                  >
                                    {vehicle.active ? "Activo" : "Inactivo"}
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}

                    <div className="detail-grid" style={{ marginTop: "20px" }}>
                      <div className="detail-item">
                        <label>Tiene Caja:</label>
                        <span>{formatters.boolean(riderDetails.hasBox)}</span>
                      </div>
                      <div className="detail-item">
                        <label>Material Recibido:</label>
                        <span>
                          {formatters.boolean(riderDetails.materialReceived)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
                {/* Tab Rendimiento */}
                {activeTab === "rendimiento" && (
                  <div className="detail-section">
                    <h3>Métricas de Rendimiento</h3>

                    {riderDetails.dataSource === "ROOSTER_ONLY" ? (
                      <div
                        style={{
                          padding: "40px",
                          textAlign: "center",
                          backgroundColor: "#252525",
                          borderRadius: "8px",
                          border: "1px solid #404040",
                        }}
                      >
                        <h4 style={{ color: "#fbbf24" }}>
                          Métricas no disponibles
                        </h4>
                        <p style={{ color: "#a0a0a0" }}>
                          Las métricas solo están disponibles cuando el rider
                          está activo.
                        </p>
                        <p style={{ fontSize: "12px", color: "#666666" }}>
                          Los datos de rendimiento, entregas y billetera se
                          actualizan en tiempo real cuando el rider está
                          trabajando.
                        </p>
                      </div>
                    ) : (
                      <>
                        {riderDetails.deliveries && (
                          <div className="performance-card">
                            <h4>Entregas</h4>
                            <div className="detail-grid">
                              <div className="detail-item">
                                <label>Entrega Activa:</label>
                                <span>
                                  {formatters.boolean(
                                    riderDetails.deliveries.hasActiveDelivery
                                  )}
                                </span>
                              </div>
                              <div className="detail-item">
                                <label>Completadas:</label>
                                <span className="metric-number">
                                  {riderDetails.deliveries
                                    .completedDeliveriesCount || 0}
                                </span>
                              </div>
                              <div className="detail-item">
                                <label>Canceladas:</label>
                                <span className="metric-number">
                                  {riderDetails.deliveries
                                    .cancelledDeliveriesCount || 0}
                                </span>
                              </div>
                              <div className="detail-item">
                                <label>Canceladas por Issue:</label>
                                <span className="metric-number">
                                  {riderDetails.deliveries
                                    .cancelledByIssueService || 0}
                                </span>
                              </div>
                              <div className="detail-item">
                                <label>Canceladas por Otros:</label>
                                <span className="metric-number">
                                  {riderDetails.deliveries
                                    .cancelledByOtherReasons || 0}
                                </span>
                              </div>
                              <div className="detail-item">
                                <label>Aceptadas:</label>
                                <span className="metric-number">
                                  {riderDetails.deliveries
                                    .acceptedDeliveriesCount || 0}
                                </span>
                              </div>
                              <div className="detail-item">
                                <label>Tiempo espera Pickup:</label>
                                <span className="metric-number">
                                  {formatters.timeSpent(
                                    riderDetails.deliveries.totalPickupWaitTime
                                  )}
                                </span>
                              </div>
                              <div className="detail-item">
                                <label>Tiempo espera Dropoff:</label>
                                <span className="metric-number">
                                  {formatters.timeSpent(
                                    riderDetails.deliveries.totalDropoffWaitTime
                                  )}
                                </span>
                              </div>
                            </div>

                            {/* Mostrar direcciones de entrega activas si existen */}
                            {riderDetails.deliveries.activeDropoffAddresses &&
                              riderDetails.deliveries.activeDropoffAddresses
                                .length > 0 && (
                                <div style={{ marginTop: "20px" }}>
                                  <h5
                                    style={{
                                      marginBottom: "10px",
                                      color: "#3b82f6",
                                    }}
                                  >
                                    📍 Direcciones de Entrega Activas:
                                  </h5>
                                  <ul
                                    style={{
                                      listStyle: "none",
                                      padding: "0",
                                      margin: "0",
                                    }}
                                  >
                                    {riderDetails.deliveries.activeDropoffAddresses.map(
                                      (address, index) => (
                                        <li
                                          key={index}
                                          style={{
                                            padding: "8px",
                                            color: "#e0e0e0e0",
                                            backgroundColor: "#252525",
                                            borderRadius: "4px",
                                            marginBottom: "8px",
                                            border: "1px solid #404040",
                                            fontSize: "14px",
                                          }}
                                        >
                                          {index + 1}. {address}
                                        </li>
                                      )
                                    )}
                                  </ul>
                                </div>
                              )}
                          </div>
                        )}

                        {riderDetails.performance && (
                          <div className="performance-card">
                            <h4>Tasas de Rendimiento</h4>
                            <div className="detail-grid">
                              <div className="detail-item">
                                <label>Tasa de Utilización:</label>
                                <span className="metric-percentage">
                                  {formatters.percentage(
                                    riderDetails.performance.utilizationRate
                                  )}
                                </span>
                              </div>
                              <div className="detail-item">
                                <label>Tasa de Aceptación:</label>
                                <span className="metric-percentage">
                                  {formatters.percentage(
                                    riderDetails.performance.acceptanceRate
                                  )}
                                </span>
                              </div>
                              <div className="detail-item">
                                <label>Tasa de Reasignación:</label>
                                <span className="metric-percentage">
                                  {formatters.percentage(
                                    riderDetails.performance.reassignmentRate
                                  )}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                        {riderDetails.performance?.timeSpent && (
                          <div className="performance-card">
                            <h4>Tiempo</h4>
                            <div className="detail-grid">
                              <div className="detail-item">
                                <label>Trabajado:</label>
                                <span>
                                  {formatters.timeSpent(
                                    riderDetails.performance.timeSpent
                                      .workedSeconds
                                  )}
                                </span>
                              </div>
                              <div className="detail-item">
                                <label>En descanso:</label>
                                <span>
                                  {formatters.timeSpent(
                                    riderDetails.performance.timeSpent
                                      .breakSeconds
                                  )}
                                </span>
                              </div>
                              <div className="detail-item">
                                <label>Tarde:</label>
                                <span>
                                  {formatters.timeSpent(
                                    riderDetails.performance.timeSpent
                                      .lateSeconds
                                  )}
                                </span>
                              </div>
                              <div className="detail-item">
                                <label>Número de descansos:</label>
                                <span>
                                  {riderDetails.performance.timeSpent
                                    .numberOfBreaks || 0}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                        {riderDetails.wallet && (
                          <div className="performance-card">
                            <h4>Billetera</h4>
                            <div className="detail-grid">
                              <div className="detail-item">
                                <label>Balance:</label>
                                <span className="metric-money">
                                  {formatters.currency(
                                    riderDetails.wallet.balance
                                  )}
                                </span>
                              </div>
                              <div className="detail-item">
                                <label>Estado del Límite:</label>
                                <span>
                                  {riderDetails.wallet.limitStatus || "Normal"}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
                {/* Tab Ubicación */}
                {activeTab === "ubicacion" && (
                  <div className="detail-section">
                    <h3>Información de Ubicación</h3>

                    {riderDetails.currentLocation &&
                    riderDetails.currentLocation.latitude !== null &&
                    riderDetails.currentLocation.longitude !== null ? (
                      <div className="location-info">
                        <div className="detail-grid">
                          <div className="detail-item">
                            <label>Latitud:</label>
                            <span>
                              {riderDetails.currentLocation.latitude?.toFixed(
                                6
                              ) || "N/A"}
                            </span>
                          </div>
                          <div className="detail-item">
                            <label>Longitud:</label>
                            <span>
                              {riderDetails.currentLocation.longitude?.toFixed(
                                6
                              ) || "N/A"}
                            </span>
                          </div>
                          <div className="detail-item">
                            <label>Precisión:</label>
                            <span>
                              {riderDetails.currentLocation.accuracy
                                ? `${riderDetails.currentLocation.accuracy.toFixed(
                                    2
                                  )} metros`
                                : "No disponible"}
                            </span>
                          </div>
                          <div className="detail-item">
                            <label>Última actualización:</label>
                            <span>
                              {riderDetails.currentLocation.locationUpdatedAt ||
                                "No disponible"}
                            </span>
                          </div>
                        </div>

                        <div
                          className="map-links"
                          style={{
                            display: "flex",
                            gap: "10px",
                            marginTop: "20px",
                          }}
                        >
                          <a
                            href={`https://www.google.com/maps?q=${riderDetails.currentLocation.latitude},${riderDetails.currentLocation.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-map"
                            style={{
                              padding: "10px 20px",
                              backgroundColor: "#3b82f6",
                              color: "white",
                              textDecoration: "none",
                              borderRadius: "6px",
                              display: "inline-block",
                            }}
                          >
                            📍 Ver en Google Maps
                          </a>
                          <button
                            className="btn-map btn-internal-map"
                            onClick={() => {
                              // Emitir evento para centrar el mapa
                              const event = new CustomEvent(
                                "centerMapOnRider",
                                {
                                  detail: {
                                    riderId: riderId,
                                    latitude:
                                      riderDetails.currentLocation.latitude,
                                    longitude:
                                      riderDetails.currentLocation.longitude,
                                    riderData: {
                                      employeeId: riderId,
                                      name: riderDetails.name,
                                      status: riderDetails.status,
                                      hasActiveDelivery:
                                        riderDetails.deliveries
                                          ?.hasActiveDelivery,
                                      vehicleName:
                                        riderDetails.currentVehicle?.name,
                                      cityId: riderDetails.cityId,
                                    },
                                  },
                                }
                              );
                              window.dispatchEvent(event);
                              console.log(
                                "🗺️ Evento emitido para centrar mapa en rider:",
                                riderId
                              );

                              // Cerrar el modal
                              onClose();
                            }}
                            style={{
                              padding: "10px 20px",
                              backgroundColor: "#22c55e",
                              color: "white",
                              border: "none",
                              borderRadius: "6px",
                              cursor: "pointer",
                            }}
                          >
                            🗺️ Ver en el mapa
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="no-data">
                        No hay información de ubicación disponible
                        <br />
                        <small>
                          La ubicación solo está disponible cuando el rider está
                          activo.
                        </small>
                      </p>
                    )}

                    {riderDetails.startingPoints &&
                      riderDetails.startingPoints.length > 0 && (
                        <div className="starting-points">
                          <h4>Puntos de Inicio</h4>
                          <div className="points-list">
                            {riderDetails.startingPoints.map((point, index) => (
                              <div key={index} className="point-item">
                                <span>{point.name || "Sin nombre"}</span>
                                <span className="point-city">
                                  Ciudad ID: {point.cityId || "N/A"}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                )}
                {activeTab === "metricas" && (
                  <div className="detail-section">
                    <h3>Métricas Diarias</h3>
                    <Calendar riderId={riderId} apiUrl={urls.base} />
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
