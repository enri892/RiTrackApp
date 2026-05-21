import React from 'react';
import './ExportModal.css';

function ExportModal({ isOpen, onClose, exportState }) {
    if (!isOpen) return null;

    const { loading, progress, message, type, totalRiders } = exportState;

    return (
        <>
            {/* Overlay */}
            <div className="export-modal-overlay" onClick={onClose} />
            
            {/* Modal */}
            <div className="export-modal-container">
                <div className="export-modal-header">
                    <h2>Exportación CSV</h2>
                    {!loading && (
                        <button className="export-modal-close" onClick={onClose}>✕</button>
                    )}
                </div>
                
                <div className="export-modal-body">
                    {loading ? (
                        <div className="export-loading">
                            <div className="export-spinner"></div>
                            <h4>Exportando riders...</h4>
                            <p>Descargando página {progress.currentPage} de {progress.totalPages}</p>
                            <div className="export-progress-bar">
                                <div 
                                    className="export-progress-fill" 
                                    style={{ width: `${(progress.currentPage / progress.totalPages) * 100}%` }}
                                ></div>
                            </div>
                            <p className="export-details">
                                {progress.downloadedRiders} de {progress.estimatedTotal} riders descargados
                            </p>
                        </div>
                    ) : (
                        <div className={`export-result export-${type}`}>
                            <h4>{type === 'success' ? '¡Exportación Completada!' : 'Error en Exportación'}</h4>
                            <p>{message}</p>
                            {type === 'success' && totalRiders && (
                                <div className="export-stats">
                                    <div className="export-stat">
                                        <span className="export-stat-number">{totalRiders}</span>
                                        <span className="export-stat-label">Riders exportados</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                
                {!loading && (
                    <div className="export-modal-footer">
                        <button className="export-btn-close" onClick={onClose}>
                            Cerrar
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}

export default ExportModal;