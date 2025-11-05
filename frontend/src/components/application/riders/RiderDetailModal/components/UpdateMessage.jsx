/**
 * UpdateMessage - Mensaje de éxito/error después de actualizar
 */
const UpdateMessage = ({ message }) => {
  if (!message || !message.text) return null;

  return (
    <div
      style={{
        padding: "10px",
        borderRadius: "6px",
        marginBottom: "15px",
        backgroundColor: message.type === "success" ? "#14532d" : "#450a0a",
        color: message.type === "success" ? "#86efac" : "#fca5a5",
        border: `1px solid ${message.type === "success" ? "#166534" : "#7f1d1d"}`,
      }}
    >
      {message.text}
    </div>
  );
};

export default UpdateMessage;
