import React from 'react';

const ConfirmationModal = ({ 
    isOpen, 
    onClose, 
    onConfirm, 
    message, 
    confirmText = "Sí", 
    cancelText = "Cancelar",
    confirmButtonColor = '#db3a3a' // Color por defecto para el botón de confirmación
}) => {
    if (!isOpen) return null;

    return (
        <>
            {/* Overlay oscuro */}
            <div 
                onClick={onClose}
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    zIndex: 100000,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}
            >
                {/* Modal container - previene que los clicks cierren el modal */}
                <div 
                    onClick={(e) => e.stopPropagation()}
                    style={{
                        backgroundColor: '#1a1a1a',
                        borderRadius: '8px',
                        padding: '24px',
                        maxWidth: '400px',
                        minWidth: '300px',
                        border: '1px solid #333',
                        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)'
                    }}
                >
                    <h3 style={{
                        color: '#fff',
                        marginTop: 0,
                        marginBottom: '16px',
                        fontSize: '18px'
                    }}>
                        Confirmación
                    </h3>
                    
                    <p style={{
                        color: '#ccc',
                        marginBottom: '24px',
                        fontSize: '14px',
                        lineHeight: '1.5'
                    }}>
                        {message}
                    </p>
                    
                    <div className='buttons-functions' 
                    style={{
                        display: 'flex',
                        gap: '12px',
                        justifyContent: 'flex-end'
                    }}>
                        <button
                            onClick={onClose}
                            style={{
                                padding: '8px 20px',
                                backgroundColor: '#6c757d',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: '500',
                                transition: 'opacity 0.2s'
                            }}
                            onMouseEnter={(e) => e.target.style.opacity = '0.9'}
                            onMouseLeave={(e) => e.target.style.opacity = '1'}
                        >
                            {cancelText}
                        </button>
                        
                        <button
                            onClick={onConfirm}
                            style={{
                                padding: '8px 20px',
                                backgroundColor: confirmButtonColor,
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: '500',
                                transition: 'opacity 0.2s'
                            }}
                            onMouseEnter={(e) => e.target.style.opacity = '0.9'}
                            onMouseLeave={(e) => e.target.style.opacity = '1'}
                        >
                            {confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ConfirmationModal;