/**
 * DetailField - Campo de detalle reutilizable
 * Muestra un label y un valor con formato consistente
 */
const DetailField = ({ label, value, formatter = null }) => {
  const displayValue = formatter ? formatter(value) : (value || "N/A");

  return (
    <div className="detail-item">
      <span className="detail-label">{label}:</span>
      <span className="detail-value">{displayValue}</span>
    </div>
  );
};

export default DetailField;
