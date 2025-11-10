import { useRef } from 'react';
import { Marker } from 'react-leaflet';
import { useNonScalingMarker } from '../../../../hooks/useNonScalingMarker';

/**
 * Componente wrapper para los Markers que no escalan con el zoom
 *
 * @param {Object} props - Props del componente
 * @param {Array} props.position - Posición del marcador [lat, lng]
 * @param {Object} props.icon - Icono del marcador
 * @param {Object} props.eventHandlers - Manejadores de eventos
 * @param {ReactNode} props.children - Contenido del marcador (popup, etc)
 */
export const NonScalingMarker = ({
  position,
  icon,
  children,
  eventHandlers,
  ...props
}) => {
  const markerRef = useRef(null);
  useNonScalingMarker(markerRef, true);

  return (
    <Marker
      ref={markerRef}
      position={position}
      icon={icon}
      eventHandlers={eventHandlers}
      {...props}
    >
      {children}
    </Marker>
  );
};
