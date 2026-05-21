import React from 'react';

/**
 * Componente de paginación reutilizable
 */
export const MetricsPagination = ({
  currentPage,
  totalPages,
  onPrevious,
  onNext,
  disabled = false
}) => {
  if (totalPages <= 1) return null;

  return (
    <div className="pagination">
      <button
        onClick={onPrevious}
        disabled={currentPage === 0 || disabled}
      >
        ← Anterior
      </button>
      <span>
        Página {currentPage + 1} de {totalPages}
      </span>
      <button
        onClick={onNext}
        disabled={currentPage >= totalPages - 1 || disabled}
      >
        Siguiente →
      </button>
    </div>
  );
};
