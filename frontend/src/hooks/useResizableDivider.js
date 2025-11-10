import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Hook personalizado para manejar divisores redimensionables (vertical y horizontal)
 *
 * @param {Object} mapRef - Referencia al mapa de Leaflet
 * @param {boolean} isResponsive - Indica si está en modo responsive
 * @returns {Object} Estados y funciones para manejar los divisores
 */
export const useResizableDivider = (mapRef, isResponsive) => {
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
    e.preventDefault();
  };

  const handleDragMove = useCallback((e) => {
    if (!isDragging) return;

    const clientY = e.clientY || e.touches?.[0]?.clientY;
    const deltaY = clientY - dragStartY.current;
    const viewportHeight = window.innerHeight;

    // Calcular el cambio en porcentaje
    const deltaPercent = (deltaY / viewportHeight) * 100;
    let newHeight = dragStartHeight.current + deltaPercent;

    // Limitar entre 10% y 90%
    newHeight = Math.max(10, Math.min(90, newHeight));

    setMapHeight(newHeight);
  }, [isDragging]);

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
    e.preventDefault();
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
