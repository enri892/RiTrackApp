/**
 * ActionButtons - Botones de acción del modal (Bloquear/Desbloquear, Modificar, Guardar, Cancelar)
 */
const ActionButtons = ({
  isEditMode,
  isBlocked,
  updateLoading,
  onBlock,
  onUnblock,
  onEdit,
  onSave,
  onCancel
}) => {
  if (isEditMode) {
    return (
      <div style={{ display: "flex", gap: "10px" }}>
        <button
          onClick={onSave}
          disabled={updateLoading}
          style={{
            padding: "8px 16px",
            backgroundColor: updateLoading ? "#666" : "#22c55e",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: updateLoading ? "not-allowed" : "pointer",
            fontSize: "14px",
            fontWeight: "600",
          }}
        >
          {updateLoading ? "Guardando..." : "Guardar Cambios"}
        </button>
        <button
          onClick={onCancel}
          disabled={updateLoading}
          style={{
            padding: "8px 16px",
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: updateLoading ? "not-allowed" : "pointer",
            fontSize: "14px",
            fontWeight: "600",
          }}
        >
          Cancelar
        </button>
      </div>
    );
  }

  return (
    <>
      {!isBlocked ? (
        <button
          onClick={onBlock}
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
          onClick={onUnblock}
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
        onClick={onEdit}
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
  );
};

export default ActionButtons;
