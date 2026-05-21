import React, { useRef, useEffect } from "react";
import { gsap } from "gsap";
import "./SlidingMenu.css";
import { HARGOS_AUTH_ROUTES } from "../../../../config/urls";

function SlidingMenu({ isOpen, onClose, onMenuAction, currentRiderCount, riderLimit }) {
  const menuRef = useRef(null);
  const overlayRef = useRef(null);

  // Check if rider creation should be blocked (at or above limit)
  const isRiderCreationBlocked = riderLimit && currentRiderCount >= riderLimit;

  useEffect(() => {
    if (menuRef.current && overlayRef.current) {
      if (isOpen) {
        // Mostrar menú
        gsap.set(overlayRef.current, { display: "block" });
        gsap.fromTo(
          overlayRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.3, ease: "power2.out" }
        );
        gsap.fromTo(
          menuRef.current,
          { x: "-100%" },
          { x: "0%", duration: 0.4, ease: "power2.out" }
        );
      } else {
        // Ocultar menú
        gsap.to(menuRef.current, {
          x: "-100%",
          duration: 0.3,
          ease: "power2.in",
        });
        gsap.to(overlayRef.current, {
          opacity: 0,
          duration: 0.3,
          ease: "power2.in",
          onComplete: () => {
            gsap.set(overlayRef.current, { display: "none" });
          },
        });
      }
    }
  }, [isOpen]);

  const handleMenuClick = (action) => {
    // Block rider creation if at or above limit
    if (action === 'create-rider' && isRiderCreationBlocked) {
      return; // Don't allow creation
    }

    onMenuAction(action);
    onClose();
  };

  const menuItems = [
    {
      id: "create-rider",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM17 13H13V17H11V13H7V11H11V7H13V11H17V13Z"
            fill="currentColor"
          />
        </svg>
      ),
      label: "Crear Rider",
      description: "Registrar nuevo rider",
    },
    {
      id: "export-all",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2ZM18 20H6V4H13V9H18V20Z"
            fill="currentColor"
          />
          <path d="M12 11L8 15H10.5V19H13.5V15H16L12 11Z" fill="currentColor" />
        </svg>
      ),
      label: "Exportar todo",
      description: "Descargar todos los riders",
    },
    {
      id: "import-data",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2ZM18 20H6V4H13V9H18V20Z"
            fill="currentColor"
          />
          <path d="M12 13L16 9H13.5V5H10.5V9H8L12 13Z" fill="currentColor" />
        </svg>
      ),
      label: "Importar datos",
      description: "Subir archivo CSV",
    },
    {
      id: "metrics",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM9 17H7V10H9V17ZM13 17H11V7H13V17ZM17 17H15V13H17V17Z"
            fill="currentColor"
          />
        </svg>
      ),
      label: "Métricas",
      description: "Análisis de rendimiento",
    },
    {
      id: "refresh-data",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M17.65 6.35C16.2 4.9 14.21 4 12 4C7.58 4 4 7.58 4 12C4 16.42 7.58 20 12 20C15.73 20 18.84 17.45 19.73 14H17.65C16.83 16.33 14.61 18 12 18C8.69 18 6 15.31 6 12C6 8.69 8.69 6 12 6C13.66 6 15.14 6.69 16.22 7.78L13 11H20V4L17.65 6.35Z"
            fill="currentColor"
          />
        </svg>
      ),
      label: "Actualizar datos",
      description: "Recargar información",
    },
    {
      id: "settings",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M19.14 12.94C19.18 12.64 19.2 12.33 19.2 12C19.2 11.67 19.18 11.36 19.14 11.06L21.16 9.48C21.34 9.34 21.39 9.07 21.28 8.87L19.36 5.55C19.24 5.33 18.99 5.26 18.77 5.33L16.38 6.29C15.88 5.91 15.35 5.59 14.76 5.35L14.4 2.81C14.36 2.57 14.16 2.4 13.92 2.4H10.08C9.84 2.4 9.64 2.57 9.6 2.81L9.24 5.35C8.65 5.59 8.12 5.92 7.62 6.29L5.23 5.33C5.01 5.25 4.76 5.33 4.64 5.55L2.72 8.87C2.61 9.08 2.66 9.34 2.84 9.48L4.86 11.06C4.82 11.36 4.8 11.67 4.8 12C4.8 12.33 4.82 12.64 4.86 12.94L2.84 14.52C2.66 14.66 2.61 14.93 2.72 15.13L4.64 18.45C4.76 18.67 5.01 18.74 5.23 18.67L7.62 17.71C8.12 18.09 8.65 18.41 9.24 18.65L9.6 21.19C9.64 21.43 9.84 21.6 10.08 21.6H13.92C14.16 21.6 14.36 21.43 14.4 21.19L14.76 18.65C15.35 18.41 15.88 18.09 16.38 17.71L18.77 18.67C18.99 18.75 19.24 18.67 19.36 18.45L21.28 15.13C21.39 14.92 21.34 14.66 21.16 14.52L19.14 12.94ZM12 15.6C10.02 15.6 8.4 13.98 8.4 12C8.4 10.02 10.02 8.4 12 8.4C13.98 8.4 15.6 10.02 15.6 12C15.6 13.98 13.98 15.6 12 15.6Z"
            fill="currentColor"
          />
        </svg>
      ),
      label: "Configuración",
      description: "Ajustes de la aplicación",
    },
    {
      id: "help",
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 19H11V17H13V19ZM15.07 11.25L14.17 12.17C13.45 12.9 13 13.5 13 15H11V14.5C11 13.4 11.45 12.4 12.17 11.67L13.41 10.41C13.78 10.05 14 9.55 14 9C14 7.9 13.1 7 12 7C10.9 7 10 7.9 10 9H8C8 6.79 9.79 5 12 5C14.21 5 16 6.79 16 9C16 9.88 15.64 10.68 15.07 11.25Z"
            fill="currentColor"
          />
        </svg>
      ),
      label: "Ayuda",
      description: "Dudas y soporte",
    },
  ];

  return (
    <>
      {/* Overlay */}
      <div
        ref={overlayRef}
        className="sliding-menu-overlay"
        onClick={onClose}
        style={{ display: "none" }}
      />

      {/* Menú */}
      <div ref={menuRef} className="sliding-menu">
        {/* Header del menú */}
        <div className="sliding-menu-header">
          <h3>Opciones</h3>
          <button className="sliding-menu-close" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z"
                fill="currentColor"
              />
            </svg>
          </button>
        </div>

        {/* Contenido del menú */}
        <div className="sliding-menu-content">
          {menuItems.map((item) => {
            const isDisabled = item.id === 'create-rider' && isRiderCreationBlocked;

            return (
              <button
                key={item.id}
                className={`sliding-menu-item ${isDisabled ? 'disabled' : ''}`}
                onClick={() => handleMenuClick(item.id)}
                disabled={isDisabled}
                title={isDisabled ? 'Límite de riders alcanzado. No puedes crear más riders.' : ''}
              >
                <div className="sliding-menu-item-icon">{item.icon}</div>
                <div className="sliding-menu-item-text">
                  <div className="sliding-menu-item-label">{item.label}</div>
                  <div className="sliding-menu-item-description">
                    {isDisabled ? 'Límite alcanzado' : item.description}
                  </div>
                </div>
                <div className="sliding-menu-item-arrow">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M10 6L8.59 7.41L13.17 12L8.59 16.59L10 18L16 12L10 6Z"
                      fill="currentColor"
                    />
                  </svg>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer del menú */}
        <div className="sliding-menu-footer">
          {/* Botón para volver al inicio */}
          <button
            className="sliding-menu-logout"
            onClick={() => {
              window.location.href = HARGOS_AUTH_ROUTES.DASHBOARD;
            }}
          >
            <div className="sliding-menu-logout-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M10 20V14H14V20H19V12H22L12 3L2 12H5V20H10Z"
                  fill="currentColor"
                />
              </svg>
            </div>
            <span>Volver al inicio</span>
          </button>

          <div className="sliding-menu-version">
            <span>RiTrack v1.0</span>
            <div className="sliding-menu-heart">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 21.35L10.55 20.03C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20.04L12 21.35Z"
                  fill="#e74c3c"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default SlidingMenu;
