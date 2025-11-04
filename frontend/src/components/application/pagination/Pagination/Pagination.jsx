import React from 'react';
import './Pagination.css';

function Pagination({ 
    currentPage, 
    totalPages, 
    totalElements, 
    ridersCount, 
    pageSize,
    onPageChange,
    isFiltered = false  // NUEVO: indicador de modo filtrado
}) {
    if (totalPages <= 1) return null;

    const goToPage = (page) => {
        if (page >= 0 && page < totalPages && page !== currentPage) {
            onPageChange(page);
        }
    };

    const goToFirstPage = () => goToPage(0);
    const goToLastPage = () => goToPage(totalPages - 1);
    const goToPreviousPage = () => goToPage(currentPage - 1);
    const goToNextPage = () => goToPage(currentPage + 1);

    const renderPageNumbers = () => {
        const pages = [];
        
        for (let index = 0; index < totalPages; index++) {
            // Mostrar máximo 5 páginas alrededor de la actual
            const showPage = index === 0 || 
                           index === totalPages - 1 || 
                           Math.abs(index - currentPage) <= 2;
            
            if (!showPage) {
                // Mostrar "..." si hay gap
                if (index === currentPage - 3 || index === currentPage + 3) {
                    pages.push(
                        <li key={`ellipsis-${index}`} className="page-item disabled">
                            <span className="page-link">...</span>
                        </li>
                    );
                }
                continue;
            }

            pages.push(
                <li key={index} className={`page-item ${currentPage === index ? 'active' : ''}`}>
                    <button 
                        className="page-link" 
                        onClick={() => goToPage(index)}
                        title={`Página ${index + 1}`}
                    >
                        {index + 1}
                    </button>
                </li>
            );
        }
        
        return pages;
    };

    return (
        <div className="pagination-container">
            <div className="pagination-info">
                <strong>
                    {isFiltered ? 'Búsqueda: ' : 'General: '}
                    Mostrando {ridersCount} riders de {totalElements} totales
                </strong>
                <br />
                <span className="pagination-subtitle">
                    Página {currentPage + 1} de {totalPages} • {pageSize} resultados por página
                    {isFiltered && ' • (Resultados filtrados)'}
                </span>
            </div>
            
            <nav aria-label="Navegación de páginas">
                <ul className="pagination pagination-sm justify-content-center mb-0">
                    {/* Botón Primera página */}
                    <li className={`page-item ${currentPage === 0 ? 'disabled' : ''}`}>
                        <button 
                            className="page-link" 
                            onClick={goToFirstPage}
                            disabled={currentPage === 0}
                            title="Primera página"
                        >
                            &laquo;&laquo;
                        </button>
                    </li>
                    
                    {/* Botón Página anterior */}
                    <li className={`page-item ${currentPage === 0 ? 'disabled' : ''}`}>
                        <button 
                            className="page-link" 
                            onClick={goToPreviousPage}
                            disabled={currentPage === 0}
                            title="Página anterior"
                        >
                            &laquo;
                        </button>
                    </li>

                    {/* Números de página */}
                    {renderPageNumbers()}

                    {/* Botón Página siguiente */}
                    <li className={`page-item ${currentPage === totalPages - 1 ? 'disabled' : ''}`}>
                        <button 
                            className="page-link" 
                            onClick={goToNextPage}
                            disabled={currentPage === totalPages - 1}
                            title="Página siguiente"
                        >
                            &raquo;
                        </button>
                    </li>

                    {/* Botón Última página */}
                    <li className={`page-item ${currentPage === totalPages - 1 ? 'disabled' : ''}`}>
                        <button 
                            className="page-link" 
                            onClick={goToLastPage}
                            disabled={currentPage === totalPages - 1}
                            title="Última página"
                        >
                            &raquo;&raquo;
                        </button>
                    </li>
                </ul>
            </nav>
        </div>
    );
}

export default Pagination;