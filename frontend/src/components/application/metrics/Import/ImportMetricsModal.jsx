import React, { useState, useRef } from 'react';
import './ImportMetricsModal.css';

function ImportMetricsModal({ isOpen, onClose, apiUrl }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [importType, setImportType] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.name.toLowerCase().endsWith('.csv')) {
      setSelectedFile(file);
      setError(null);
    } else {
      setError('Por favor selecciona un archivo CSV válido');
      setSelectedFile(null);
    }
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file && file.name.toLowerCase().endsWith('.csv')) {
      setSelectedFile(file);
      setError(null);
    } else {
      setError('Por favor arrastra un archivo CSV válido');
      setSelectedFile(null);
    }
  };

  const handleTypeSelect = (type) => {
    setImportType(type);
    setSelectedFile(null);
    setUploadResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !importType) return;

    setUploading(true);
    setError(null);
    setUploadResult(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    const endpoint = importType === 'daily' 
      ? `${apiUrl}/metrics/upload/daily`
      : `${apiUrl}/metrics/upload/weekly`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        // Verificar si realmente fue exitoso
        const result = data.result || {};
        const hasErrors = result.errors && result.errors > 0;
        const hasSuccess = (result.created && result.created > 0) || (result.updated && result.updated > 0);

        if (hasErrors && !hasSuccess) {
          // Solo errores, no fue exitoso
          setError('El archivo tiene errores de formato. Verifica que sea el archivo correcto.');
          setUploadResult({
            success: false,
            details: result
          });
        } else if (hasErrors && hasSuccess) {
          // Parcialmente exitoso
          setUploadResult({
            success: true,
            message: `Importación completada con algunas advertencias`,
            details: result,
            partial: true
          });
        } else {
          // Completamente exitoso
          setUploadResult({
            success: true,
            message: `Importación completada exitosamente`,
            details: result
          });
          setSelectedFile(null);
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
        }
      } else {
        // Manejar errores del servidor
        let errorMessage = 'Error al procesar el archivo';
        
        if (data.message) {
          const msg = data.message.toLowerCase();
          
          // Detectar error de archivo incorrecto
          if (msg.includes('semanal') && msg.includes('diario')) {
            errorMessage = importType === 'daily' 
              ? 'Estás subiendo un archivo de métricas semanales en el apartado de diarias'
              : 'Estás subiendo un archivo de métricas diarias en el apartado de semanales';
          } else if (msg.includes('formato') || msg.includes('columna')) {
            errorMessage = 'El formato del archivo CSV no es válido para este tipo de métricas';
          } else {
            errorMessage = data.message;
          }
        }
        
        setError(errorMessage);
        setUploadResult(null);
      }
    } catch (err) {
      console.error('Error uploading file:', err);
      setError('Error de conexión al subir el archivo');
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setImportType(null);
    setSelectedFile(null);
    setUploadResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="import-modal-overlay" onClick={handleClose} />
      
      <div className="import-modal-container">
        <div className="import-modal-header">
          <h2>Importar Métricas</h2>
          <button className="import-modal-close" onClick={handleClose}>
            ✕
          </button>
        </div>

        <div className="import-modal-body">
          {!importType && (
            <div className="import-type-selection">
              <h3>Selecciona el tipo de métricas a importar</h3>
              <div className="import-type-buttons">
                <button
                  className="import-type-btn daily"
                  onClick={() => handleTypeSelect('daily')}
                >
                  <div className="import-type-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                      <path d="M19 3H18V1H16V3H8V1H6V3H5C3.89 3 3 3.9 3 5V19C3 20.1 3.89 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM19 19H5V8H19V19Z" fill="currentColor"/>
                      <path d="M7 10H9V12H7V10ZM11 10H13V12H11V10ZM15 10H17V12H15V10Z" fill="currentColor"/>
                    </svg>
                  </div>
                  <h4>Métricas Diarias</h4>
                  <p>Datos de rendimiento por día</p>
                </button>

                <button
                  className="import-type-btn weekly"
                  onClick={() => handleTypeSelect('weekly')}
                >
                  <div className="import-type-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                      <path d="M20 3H19V1H17V3H7V1H5V3H4C2.9 3 2 3.9 2 5V21C2 22.1 2.9 23 4 23H20C21.1 23 22 22.1 22 21V5C22 3.9 21.1 3 20 3ZM20 21H4V10H20V21ZM20 8H4V5H20V8Z" fill="currentColor"/>
                    </svg>
                  </div>
                  <h4>Métricas Semanales</h4>
                  <p>Datos agregados por semana</p>
                </button>
              </div>
            </div>
          )}

          {importType && (
            <div className="import-upload-section">
              <div className="import-upload-header">
                <button 
                  className="import-back-btn"
                  onClick={() => handleTypeSelect(null)}
                >
                  ← Volver
                </button>
                <h3>
                  {importType === 'daily' ? 'Métricas Diarias' : 'Métricas Semanales'}
                </h3>
              </div>

              <div className="import-file-input-container">
                <div 
                  className={`import-drop-zone ${isDragging ? 'dragging' : ''} ${selectedFile ? 'has-file' : ''}`}
                  onDragEnter={handleDragEnter}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => !selectedFile && fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="import-file-input"
                  />
                  
                  {!selectedFile ? (
                    <div className="import-drop-content">
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                        <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2ZM18 20H6V4H13V9H18V20Z" fill="currentColor"/>
                        <path d="M12 13L16 9H13.5V5H10.5V9H8L12 13Z" fill="currentColor"/>
                      </svg>
                      <p>Haz clic para seleccionar un archivo CSV</p>
                      <span>o arrastra y suelta aquí</span>
                    </div>
                  ) : (
                    <div className="import-file-preview">
                      <div className="import-file-icon-large">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                          <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2Z" fill="currentColor"/>
                        </svg>
                      </div>
                      <div className="import-file-details">
                        <div className="import-file-name">{selectedFile.name}</div>
                        <div className="import-file-size">
                          {(selectedFile.size / 1024).toFixed(2)} KB
                        </div>
                      </div>
                      <button
                        className="import-remove-btn"
                        onClick={handleRemoveFile}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                          <path d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z" fill="currentColor"/>
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {error && (
                <div className="import-error-message">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z" fill="currentColor"/>
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              {uploadResult && (
                <div className={`import-result ${uploadResult.success ? 'success' : 'error'}`}>
                  <h4>{uploadResult.success ? '✓ Importación exitosa' : '✗ Error en importación'}</h4>
                  {uploadResult.message && <p>{uploadResult.message}</p>}
                  {uploadResult.details && (
                    <div className="import-result-details">
                      {uploadResult.details.created !== undefined && (
                        <div className="import-stat">
                          <span className="import-stat-label">Creados:</span>
                          <span className="import-stat-value">{uploadResult.details.created}</span>
                        </div>
                      )}
                      {uploadResult.details.updated !== undefined && (
                        <div className="import-stat">
                          <span className="import-stat-label">Actualizados:</span>
                          <span className="import-stat-value">{uploadResult.details.updated}</span>
                        </div>
                      )}
                      {uploadResult.details.errors !== undefined && uploadResult.details.errors > 0 && (
                        <div className="import-stat error">
                          <span className="import-stat-label">Errores:</span>
                          <span className="import-stat-value">{uploadResult.details.errors}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <button
                className="import-upload-btn"
                onClick={handleUpload}
                disabled={!selectedFile || uploading}
              >
                {uploading ? (
                  <>
                    <div className="import-spinner"></div>
                    Subiendo...
                  </>
                ) : (
                  <>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z" fill="currentColor"/>
                    </svg>
                    Importar archivo
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default ImportMetricsModal;