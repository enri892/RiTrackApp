import L from "leaflet";

/**
 * Utilidades para crear iconos de marcadores en el mapa
 */

/**
 * Crea un icono de vehículo para un rider
 * @param {Object} rider - Datos del rider
 * @param {Object} selectedRiderForRoute - Rider seleccionado para mostrar ruta
 * @param {Function} getColorFn - Función para obtener colores personalizados por estado
 * @returns {L.DivIcon} Icono de Leaflet
 */
export const createVehicleIcon = (rider, selectedRiderForRoute = null, getColorFn = null) => {
  const hasDelivery = rider.hasActiveDelivery;
  const isSelectedForRoute =
    selectedRiderForRoute?.employeeId === rider.employeeId;

  // Usar colores personalizados si se proporciona la función, sino usar defaults
  let activeColor;
  if (getColorFn) {
    activeColor = getColorFn(rider.status);
  } else {
    // Colores por defecto (fallback)
    if (rider.status === "working") {
      activeColor = "#69d338ff";
    } else if (rider.status === "late") {
      activeColor = "#f02525ff";
    } else {
      activeColor = "#e5ff00ff";
    }
  }

  const shadowEffect = isSelectedForRoute
    ? `filter="drop-shadow(0 0 8px rgba(59, 130, 246, 1))"`
    : hasDelivery
    ? `filter="drop-shadow(0 0 1px rgba(56, 24, 133, 1))"`
    : "";

  let svgIcon;

  switch (rider.vehicleName?.toLowerCase()) {
    case "bicycle":
      svgIcon = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" ${shadowEffect}>
${
  isSelectedForRoute
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#3b82f6" stroke-width="3" opacity="0.8"/>'
    : hasDelivery
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#1208a1ff" stroke-width="2" opacity="0.5"/>'
    : ""
}
<path d="M15.5 5.75C16.6 5.75 17.5 4.85 17.5 3.75C17.5 2.65 16.6 1.75 15.5 1.75C14.4 1.75 13.5 2.65 13.5 3.75C13.5 4.85 14.4 5.75 15.5 5.75ZM5 12.25C2.2 12.25 0 14.45 0 17.25C0 20.05 2.2 22.25 5 22.25C7.8 22.25 10 20.05 10 17.25C10 14.45 7.8 12.25 5 12.25ZM5 20.75C3.1 20.75 1.5 19.15 1.5 17.25C1.5 15.35 3.1 13.75 5 13.75C6.9 13.75 8.5 15.35 8.5 17.25C8.5 19.15 6.9 20.75 5 20.75ZM10.8 10.75L13.2 8.35L14 9.15C15.3 10.45 17 11.25 19.1 11.25V9.25C17.6 9.25 16.4 8.65 15.5 7.75L13.6 5.85C13.1 5.45 12.6 5.25 12 5.25C11.4 5.25 10.9 5.45 10.6 5.85L7.8 8.65C7.4 9.05 7.2 9.55 7.2 10.05C7.2 10.65 7.4 11.15 7.8 11.45L11 14.25V19.25H13V13.05L10.8 10.75ZM19 12.25C16.2 12.25 14 14.45 14 17.25C14 20.05 16.2 22.25 19 22.25C21.8 22.25 24 20.05 24 17.25C24 14.45 21.8 12.25 19 12.25ZM19 20.75C17.1 20.75 15.5 19.15 15.5 17.25C15.5 15.35 17.1 13.75 19 13.75C20.9 13.75 22.5 15.35 22.5 17.25C22.5 19.15 20.9 20.75 19 20.75Z" fill="${activeColor}"/>
</svg>`;
      break;
    case "motorbike":
      svgIcon = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" ${shadowEffect}>
${
  isSelectedForRoute
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#3b82f6" stroke-width="3" opacity="0.8"/>'
    : hasDelivery
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#1208a1ff" stroke-width="2" opacity="0.5"/>'
    : ""
}
<path d="M19 7C19 5.9 18.1 5 17 5H14V7H17V9.65L13.52 14H10V9H6C3.79 9 2 10.79 2 13V16H4C4 17.66 5.34 19 7 19C8.66 19 10 17.66 10 16H14.48L19 10.35V7ZM4 14V13C4 11.9 4.9 11 6 11H8V14H4ZM7 17C6.45 17 6 16.55 6 16H8C8 16.55 7.55 17 7 17Z" fill="${activeColor}"/>
<path d="M10 6H5V8H10V6Z" fill="${activeColor}"/>
<path d="M19 13C17.34 13 16 14.34 16 16C16 17.66 17.34 19 19 19C20.66 19 22 17.66 22 16C22 14.34 20.66 13 19 13ZM19 17C18.45 17 18 16.55 18 16C18 15.45 18.45 15 19 15C19.55 15 20 15.45 20 16C20 16.55 19.55 17 19 17Z" fill="${activeColor}"/>
</svg>`;
      break;
    case "car":
      svgIcon = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" ${shadowEffect}>
${
  isSelectedForRoute
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#3b82f6" stroke-width="3" opacity="0.8"/>'
    : hasDelivery
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#1208a1ff" stroke-width="2" opacity="0.5"/>'
    : ""
}
<path d="M6 19V20C6 20.2833 5.90417 20.5208 5.7125 20.7125C5.52083 20.9042 5.28333 21 5 21H4C3.71667 21 3.47917 20.9042 3.2875 20.7125C3.09583 20.5208 3 20.2833 3 20V12L5.1 6C5.2 5.7 5.37917 5.45833 5.6375 5.275C5.89583 5.09167 6.18333 5 6.5 5H17.5C17.8167 5 18.1042 5.09167 18.3625 5.275C18.6208 5.45833 18.8 5.7 18.9 6L21 12V20C21 20.2833 20.9042 20.5208 20.7125 20.7125C20.5208 20.9042 20.2833 21 20 21H19C18.7167 21 18.4792 20.9042 18.2875 20.7125C18.0958 20.5208 18 20.2833 18 20V19H6ZM5.8 10H18.2L17.15 7H6.85L5.8 10ZM7.5 16C7.91667 16 8.27083 15.8542 8.5625 15.5625C8.85417 15.2708 9 14.9167 9 14.5C9 14.0833 8.85417 13.7292 8.5625 13.4375C8.27083 13.1458 7.91667 13 7.5 13C7.08333 13 6.72917 13.1458 6.4375 13.4375C6.14583 13.7292 6 14.0833 6 14.5C6 14.9167 6.14583 15.2708 6.4375 15.5625C6.72917 15.8542 7.08333 16 7.5 16ZM16.5 16C16.9167 16 17.2708 15.8542 17.5625 15.5625C17.8542 15.2708 18 14.9167 18 14.5C18 14.0833 17.8542 13.7292 17.5625 13.4375C17.2708 13.1458 16.9167 13 16.5 13C16.0833 13 15.7292 13.1458 15.4375 13.4375C15.1458 13.7292 15 14.0833 15 14.5C15 14.9167 15.1458 15.2708 15.4375 15.5625C15.7292 15.8542 16.0833 16 16.5 16ZM5 17H19V12H5V17Z" fill="${activeColor}"/>
</svg>`;
      break;
    default:
      svgIcon = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" ${shadowEffect}>
${
  isSelectedForRoute
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#3b82f6" stroke-width="3" opacity="0.8"/>'
    : hasDelivery
    ? '<circle cx="12" cy="12" r="11" fill="none" stroke="#1208a1ff" stroke-width="2" opacity="0.5"/>'
    : ""
}
<path d="M19 7C19 5.9 18.1 5 17 5H14V7H17V9.65L13.52 14H10V9H6C3.79 9 2 10.79 2 13V16H4C4 17.66 5.34 19 7 19C8.66 19 10 17.66 10 16H14.48L19 10.35V7ZM4 14V13C4 11.9 4.9 11 6 11H8V14H4ZM7 17C6.45 17 6 16.55 6 16H8C8 16.55 7.55 17 7 17Z" fill="${activeColor}"/>
<path d="M10 6H5V8H10V6Z" fill="${activeColor}"/>
<path d="M19 13C17.34 13 16 14.34 16 16C16 17.66 17.34 19 19 19C20.66 19 22 17.66 22 16C22 14.34 20.66 13 19 13ZM19 17C18.45 17 18 16.55 18 16C18 15.45 18.45 15 19 15C19.55 15 20 15.45 20 16C20 16.55 19.55 17 19 17Z" fill="${activeColor}"/>
</svg>`;
  }

  return L.divIcon({
    className: isSelectedForRoute
      ? "rider-icon-selected-route"
      : hasDelivery
      ? "rider-icon-with-delivery"
      : "rider-icon",
    html: svgIcon,
    iconSize: [35, 35],
    iconAnchor: [17.5, 17.5],
  });
};

/**
 * Crea un icono de entrega numerado
 * @param {number} index - Índice de la entrega (0-based)
 * @returns {L.DivIcon} Icono de Leaflet
 */
export const createDeliveryIcon = (index) => {
  const svgIcon = `<svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="10" fill="#ef4444" opacity="0.2"/>
    <circle cx="12" cy="12" r="7" fill="#ef4444"/>
    <text x="12" y="16" text-anchor="middle" fill="white" font-size="12" font-weight="bold">${
      index + 1
    }</text>
  </svg>`;

  return L.divIcon({
    className: "delivery-icon",
    html: svgIcon,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
};
