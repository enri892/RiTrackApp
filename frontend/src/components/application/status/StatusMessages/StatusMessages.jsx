import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './StatusMessages.css';

function StatusMessages({ loading, error, ridersCount, onRetry, onLoadAll }) {
    const progressBarRef = useRef(null);
    const shimmerRef = useRef(null);
    const spinnerRef = useRef(null);
    const dotsRef = useRef(null);


    useEffect(() => {
        if (loading && progressBarRef.current) {
            // Animación de la barra de progreso (5.5 segundos)
            gsap.fromTo(progressBarRef.current,
                { width: '0%' },
                {
                    width: '100%',
                    duration: 5.5,
                    ease: 'power2.out'
                }
            );

            // Animación del spinner
            gsap.to(spinnerRef.current, {
                rotation: 360,
                duration: 1,
                ease: 'none',
                repeat: -1
            });

            // Animación de los puntos
            const tl = gsap.timeline({ repeat: -1 });
            tl.to(dotsRef.current, { opacity: 0, duration: 0.3 })
                .set(dotsRef.current, { innerHTML: '.' })
                .to(dotsRef.current, { opacity: 1, duration: 0.3 })
                .to(dotsRef.current, { opacity: 0, duration: 0.3 })
                .set(dotsRef.current, { innerHTML: '..' })
                .to(dotsRef.current, { opacity: 1, duration: 0.3 })
                .to(dotsRef.current, { opacity: 0, duration: 0.3 })
                .set(dotsRef.current, { innerHTML: '...' })
                .to(dotsRef.current, { opacity: 1, duration: 0.3 })
                .to(dotsRef.current, { duration: 0.5 });
        }
    }, [loading]);

    if (loading) {
        return (
            <div className="status-loading-container">
                {/* Animación de fondo con gradiente que se mueve */}
                <div ref={shimmerRef} className="status-shimmer"></div>

                {/* Contenido principal */}
                <div className="status-content">
                    {/* Spinner rotatorio */}
                    <div ref={spinnerRef} className="status-spinner"></div>

                    {/* Texto con animación de puntos */}
                    <div className="status-loading-text">
                        <span>Cargando riders</span>
                        <span ref={dotsRef} className="status-dots">...</span>
                    </div>
                </div>

                {/* Barra de progreso */}
                <div className="status-progress-container">
                    <div ref={progressBarRef} className="status-progress-bar"></div>
                </div>

                {/* Texto de estado */}
                <div className="status-text">
                    Conectando con el servidor...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="status-error-container">
                <div className="status-error-title">❌ {error}</div>
                <button onClick={onRetry} className="status-retry-button">
                    Reintentar
                </button>
            </div>
        );
    }

    if (ridersCount === 0) {
        return (
            <div className="status-empty-container">
                <h2 className="status-empty-title">No se encontraron riders</h2>
                <p className="status-empty-subtitle">Prueba a:</p>
                <ul className="status-empty-list">
                    <li>• Ajustar los filtros</li>
                    <li>• Limpiar los filtros y buscar de nuevo</li>
                </ul>
                <button onClick={onLoadAll} className="status-load-all-button">
                    Cargar todos los riders
                </button>
            </div>
        );
    }

    return null;
}

export default StatusMessages;