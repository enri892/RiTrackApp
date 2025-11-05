/**
 * DetailGrid - Renderiza una grid de campos automáticamente
 * Reemplaza cientos de líneas de código repetitivo
 */
const DetailGrid = ({ fields }) => {
  return (
    <div className="detail-grid">
      {fields.map((field, index) => {
        if (!field) return null;

        const { label, value, formatter } = field;
        const displayValue = formatter ? formatter(value) : (value || "N/A");

        return (
          <div key={index} className="detail-item">
            <span className="detail-label">{label}:</span>
            <span className="detail-value">{displayValue}</span>
          </div>
        );
      })}
    </div>
  );
};

export default DetailGrid;
