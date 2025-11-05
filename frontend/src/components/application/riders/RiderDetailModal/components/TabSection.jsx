import React from 'react';
import DetailGrid from './DetailGrid';
import ActionButtons from './ActionButtons';
import UpdateMessage from './UpdateMessage';

/**
 * TabSection - Sección completa de un tab con header, acciones y contenido
 * Reemplaza cientos de líneas repetidas en cada tab
 */
const TabSection = ({
  title,
  fields,
  isEditMode,
  isBlocked,
  updateLoading,
  updateMessage,
  showActions = true,
  onBlock,
  onUnblock,
  onEdit,
  onSave,
  onCancel,
  children, // Para contenido custom adicional
}) => {
  return (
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
        <h3>{title}</h3>
        <div style={{ flexGrow: 1 }}></div>

        {showActions && (
          <ActionButtons
            isEditMode={isEditMode}
            isBlocked={isBlocked}
            updateLoading={updateLoading}
            onBlock={onBlock}
            onUnblock={onUnblock}
            onEdit={onEdit}
            onSave={onSave}
            onCancel={onCancel}
          />
        )}
      </div>

      <UpdateMessage message={updateMessage} />

      {/* Renderizar grid de campos si se pasa array */}
      {fields && <DetailGrid fields={fields} />}

      {/* Renderizar contenido custom adicional */}
      {children}
    </div>
  );
};

export default TabSection;
