import React from 'react';
import './Modal.css';

export const Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  footer,
  size = 'medium', // small, medium, large, xl
  className = '',
  closeOnOverlay = true,
  showCloseButton = true
}) => {
  if (!isOpen) return null;

  const handleOverlayClick = () => {
    if (closeOnOverlay) onClose();
  };

  return (
    <>
      <div className="modal-overlay" onClick={handleOverlayClick} />
      <div className={`modal-container modal-${size} ${className}`}>
        {(title || showCloseButton) && (
          <div className="modal-header">
            {title && <h2>{title}</h2>}
            {showCloseButton && (
              <button className="modal-close" onClick={onClose}>✕</button>
            )}
          </div>
        )}
        <div className="modal-body">
          {children}
        </div>
        {footer && (
          <div className="modal-footer">
            {footer}
          </div>
        )}
      </div>
    </>
  );
};

export default Modal;