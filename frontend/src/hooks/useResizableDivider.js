import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Hook personalizado para manejar divisores redimensionables (vertical y horizontal)
 *
 * @param {Object} mapRef - Referencia al mapa de Leaflet
 * @param {boolean} isResponsive - Indica si está en modo responsive (tablet/móvil)
 * @param {boolean} isMobile - Indica si está en móvil (pantalla pequeña)
 * @returns {Object} Estados y funciones para manejar los divisores
 */
export const useResizableDivider = (mapRef, isResponsive, isMobile) => {
  // ===== DIVISOR VERTICAL (RESPONSIVE) =====
  const [mapHeight, setMapHeight] = useState(() => {
    return parseInt(localStorage.getItem("mapHeight") || "50");
  });
  const [isDragging, setIsDragging] = useState(false);
  const [enableTransition, setEnableTransition] = useState(false);
  const dragStartY = useRef(0);
  const dragStartHeight = useRef(0);

  // ===== DIVISOR HORIZONTAL (DESKTOP) =====
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem("sidebarWidth");
    const parsed = saved ? parseInt(saved) : 30;
    return isNaN(parsed) ? 30 : parsed;
  });
  const [isDraggingHorizontal, setIsDraggingHorizontal] = useState(false);
  const [enableTransitionHorizontal, setEnableTransitionHorizontal] = useState(false);
  const dragStartX = useRef(0);
  const dragStartWidth = useRef(0);

  // ===== PERSISTENCIA EN LOCALSTORAGE =====
  useEffect(() => {
    localStorage.setItem("mapHeight", mapHeight.toString());
  }, [mapHeight]);

  useEffect(() => {
    localStorage.setItem("sidebarWidth", sidebarWidth.toString());
  }, [sidebarWidth]);

  // ===== HANDLERS VERTICALES (RESPONSIVE) =====
  const handleDragStart = (e) => {
    setIsDragging(true);
    dragStartY.current = e.clientY || e.touches?.[0]?.clientY;
    dragStartHeight.current = mapHeight;
    if (e.cancelable) {
      e.preventDefault();
    }
  };

  const handleDragMove = useCallback((e) => {
    if (!isDragging) return;

    const clientY = e.clientY || e.touches?.[0]?.clientY;
    const deltaY = clientY - dragStartY.current;
    const viewportHeight = window.innerHeight;

    // Calcular el cambio en porcentaje
    const deltaPercent = (deltaY / viewportHeight) * 100;
    let newHeight = dragStartHeight.current + deltaPercent;

    // Limitar según el tamaño de pantalla
    // En móvil (≤768px): 5% - 78% para más flexibilidad
    // En tablet (769-1683px): 10% - 88% para aprovechar más espacio
    // En desktop (>1683px): 10% - 90%
    let minHeight = 10;
    let maxHeight = 90; // Desktop por defecto
    if (isMobile) {
      minHeight = 5; // Permitir subir más en móvil
      maxHeight = 78; // Permitir bajar un poco menos en móvil
    } else if (isResponsive) {
      maxHeight = 88; // Tablet
    }
    newHeight = Math.max(minHeight, Math.min(maxHeight, newHeight));

    setMapHeight(newHeight);
  }, [isDragging, isResponsive, isMobile]);

  const handleDragEnd = () => {
    setIsDragging(false);
    setEnableTransition(false); // Desactivar transición después de arrastrar
    // Invalidar el tamaño del mapa después de terminar de arrastrar
    setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
    }, 100);
  };

  const resetToDefault = () => {
    setEnableTransition(true); // Activar transición SOLO para botones
    setMapHeight(50);
    // Invalidar el tamaño del mapa después de resetear
    setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
      setEnableTransition(false); // Desactivar después de completar
    }, 450); // 400ms de transición + 50ms de margen
  };

  // Ajustar altura cuando cambia el tamaño de pantalla si excede el límite
  useEffect(() => {
    if (isMobile && mapHeight > 78) {
      setMapHeight(78); // Limitar a 78% en móvil
    } else if (isResponsive && !isMobile && mapHeight > 88) {
      setMapHeight(88); // Limitar a 88% en tablet
    }
  }, [isResponsive, isMobile, mapHeight]);

  // Invalidar tamaño del mapa cuando cambia la altura
  useEffect(() => {
    if (isResponsive && mapRef.current) {
      const timeoutId = setTimeout(() => {
        mapRef.current.invalidateSize();
      }, 50);
      return () => clearTimeout(timeoutId);
    }
  }, [mapHeight, isResponsive, mapRef]);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleDragMove);
      document.addEventListener('mouseup', handleDragEnd);
      document.addEventListener('touchmove', handleDragMove);
      document.addEventListener('touchend', handleDragEnd);

      return () => {
        document.removeEventListener('mousemove', handleDragMove);
        document.removeEventListener('mouseup', handleDragEnd);
        document.removeEventListener('touchmove', handleDragMove);
        document.removeEventListener('touchend', handleDragEnd);
      };
    }
  }, [isDragging, handleDragMove]);

  // ===== HANDLERS HORIZONTALES (DESKTOP) =====
  const handleDragStartHorizontal = (e) => {
    setIsDraggingHorizontal(true);
    dragStartX.current = e.clientX || e.touches?.[0]?.clientX;
    dragStartWidth.current = Number(sidebarWidth);
    if (e.cancelable) {
      e.preventDefault();
    }
  };

  const handleDragMoveHorizontal = useCallback((e) => {
    if (!isDraggingHorizontal) return;

    const clientX = e.clientX || e.touches?.[0]?.clientX;
    const deltaX = clientX - dragStartX.current;
    const viewportWidth = window.innerWidth;

    // Calcular el cambio en porcentaje
    const deltaPercent = (deltaX / viewportWidth) * 100;
    let newWidth = dragStartWidth.current + deltaPercent;

    // Limitar entre 20% y 50%
    newWidth = Math.max(20, Math.min(50, newWidth));

    setSidebarWidth(newWidth);
  }, [isDraggingHorizontal]);

  const handleDragEndHorizontal = () => {
    setIsDraggingHorizontal(false);
    setEnableTransitionHorizontal(false);
    // Invalidar el tamaño del mapa después de terminar de arrastrar
    setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
    }, 100);
  };

  const resetToDefaultHorizontal = () => {
    setEnableTransitionHorizontal(true);
    setSidebarWidth(30);
    // Invalidar el tamaño del mapa después de resetear
    setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
      setEnableTransitionHorizontal(false);
    }, 450);
  };

  // Invalidar tamaño del mapa cuando cambia el ancho
  useEffect(() => {
    if (!isResponsive && mapRef.current) {
      const timeoutId = setTimeout(() => {
        mapRef.current.invalidateSize();
      }, 50);
      return () => clearTimeout(timeoutId);
    }
  }, [sidebarWidth, isResponsive, mapRef]);

  useEffect(() => {
    if (isDraggingHorizontal) {
      document.addEventListener('mousemove', handleDragMoveHorizontal);
      document.addEventListener('mouseup', handleDragEndHorizontal);
      document.addEventListener('touchmove', handleDragMoveHorizontal);
      document.addEventListener('touchend', handleDragEndHorizontal);

      return () => {
        document.removeEventListener('mousemove', handleDragMoveHorizontal);
        document.removeEventListener('mouseup', handleDragEndHorizontal);
        document.removeEventListener('touchmove', handleDragMoveHorizontal);
        document.removeEventListener('touchend', handleDragEndHorizontal);
      };
    }
  }, [isDraggingHorizontal, handleDragMoveHorizontal]);

  return {
    // Estados y funciones verticales (responsive)
    mapHeight,
    setMapHeight,
    isDragging,
    enableTransition,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
    resetToDefault,

    // Estados y funciones horizontales (desktop)
    sidebarWidth,
    setSidebarWidth,
    isDraggingHorizontal,
    enableTransitionHorizontal,
    handleDragStartHorizontal,
    handleDragMoveHorizontal,
    handleDragEndHorizontal,
    resetToDefaultHorizontal,
  };
};
