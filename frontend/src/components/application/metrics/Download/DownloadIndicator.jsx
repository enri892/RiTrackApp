import React from 'react';
import './DownloadIndicator.css';

export const DownloadIndicator = ({ isDownloading, progress }) => {
  if (!isDownloading && !progress.status) return null;

  const isSuccess = progress.status && progress.status.includes('✅');
  const isError = progress.status && progress.status.includes('❌');
  
  // Asegurar que current y total sean números válidos
  const current = Number(progress.current) || 0;
  const total = Number(progress.total) || 0;
  
  // Calcular porcentaje correctamente desde 0%
  const progressPercent = total > 0 ? Math.round((current / total) * 100) : 0;

  const getStatusText = () => {
    if (isSuccess) return 'Completado';
    if (isError) return 'Error en la descarga';
    return 'Descargando pedidos...';
  };

  const getStatusClass = () => {
    if (isSuccess) return 'success';
    if (isError) return 'error';
    return '';
  };

  return (
    <>
      {/* Overlay oscuro */}
      <div className="download-overlay" />
      
      {/* Indicador centrado */}
      <div className="download-indicator">
        <div className="download-header">
          <h3 className="download-title">Descarga de Pedidos</h3>
          <span className={`download-status ${getStatusClass()}`}>
            {getStatusText()}
          </span>
        </div>

        <div className="download-progress-bar">
          <div 
            className={`download-progress-fill ${getStatusClass()}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="download-info">
          <span className={`download-percentage ${getStatusClass()}`}>
            {progressPercent}%
          </span>
          {total > 0 && (
            <span className="download-count">
              {current} / {total}
            </span>
          )}
        </div>
      </div>
    </>
  );
};

export default DownloadIndicator;