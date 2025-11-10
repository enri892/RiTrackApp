// src/utils/constants.js
export const VEHICLE_TYPES = [
  { id: 1, name: 'Bicycle', icon: 'bicycle', value: 'BICYCLE' },
  { id: 2, name: 'Car', icon: 'car', value: 'CAR' },
  { id: 3, name: 'Motorbike', icon: 'scooter', value: 'MOTORBIKE' },
  { id: 5, name: 'Electric Bicycle', icon: 'bicycle', value: 'ELECTRIC_BICYCLE' }
];

export const STATUS_COLORS = {
  working: '#28a745',
  late: '#dc3545',
  not_working: '#dc3545',
  available: '#3b82f6',
  break: '#fbbf24',
  ready: '#22c55e',
  starting: '#06b6d4',
  ending: '#f97316',
  temp_not_working: '#6b7280',
  default: '#d9f731ff'
};

export const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || 
  "pk.eyJ1IjoiZW5yaXF1ZXVyaWJlODkyIiwiYSI6ImNtZXR4MjYyaTAxMjEyb3MzOWQybXN6eXYifQ.uzc0oQYmmBi7CJhwF-4XCA";

export const DEFAULT_PAGE_SIZE = 10;

export const VALIDATION_RULES = {
  password: {
    minLength: 10,
    regex: /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).*$/,
    message: 'La contraseña debe tener al menos 10 caracteres con mayúscula, minúscula, número y símbolo especial'
  },
  phone: {
    regex: /^\+?[0-9]{9,15}$/,
    message: 'El teléfono debe tener entre 9 y 15 dígitos'
  },
  name: {
    minWords: 2,
    message: 'El nombre debe incluir nombre y apellido'
  },
  dni: {
    regex: /^[0-9]{8}[A-Z]$/,
    message: 'DNI inválido (formato: 12345678A)'
  },
  email: {
    regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Email inválido'
  }
};

// Estados del rider con sus labels
export const RIDER_STATUS = {
  WORKING: { value: 'working', label: 'Trabajando', color: '#28a745' },
  NOT_WORKING: { value: 'not_working', label: 'No trabajando', color: '#dc3545' },
  AVAILABLE: { value: 'available', label: 'Disponible', color: '#3b82f6' },
  BREAK: { value: 'break', label: 'En descanso', color: '#fbbf24' },
  READY: { value: 'ready', label: 'Listo', color: '#22c55e' },
  STARTING: { value: 'starting', label: 'Iniciando', color: '#06b6d4' },
  ENDING: { value: 'ending', label: 'Finalizando', color: '#f97316' },
  LATE: { value: 'late', label: 'Tarde', color: '#dc3545' },
  TEMP_NOT_WORKING: { value: 'temp_not_working', label: 'Temporalmente no trabajando', color: '#6b7280' }
};

// Tipos de contrato
export const CONTRACT_TYPES = {
  FULL_TIME: { value: 'FULL_TIME', label: 'Tiempo Completo' },
  PART_TIME: { value: 'PART_TIME', label: 'Tiempo Parcial' }
};

/**
 * ⚠️ LEGACY MAPPING - EN PROCESO DE DEPRECACIÓN ⚠️
 *
 * Mapeo entre Zone IDs (de Glovo API) y City IDs (del sistema)
 * Glovo usa diferentes IDs para contracts (city_id) y zones (zone.id)
 *
 * MULTI-TENANT: Este mapeo se mantiene para compatibilidad con datos legacy,
 * pero NO debe usarse para lógica hardcodeada de empresas específicas.
 *
 * Las ciudades ahora se obtienen dinámicamente desde el backend por tenant.
 */
export const ZONE_TO_CITY_MAPPING = {
  // Madrid y alrededores
  402: 902,   // Madrid Capital
  382: 882,   // Getafe-Leganés
  512: 1014,  // Rivas-Arganda
  506: 1006,  // Toledo
  234: 734,   // Brunete
  240: 734,   // Brunete (zone ID alternativo)

  // Canarias
  239: 739,   // Vecindario
  236: 736,   // Tenerife
  492: 992,   // Maspalomas
  494: 994,   // Puerto Rico-Mogán
  249: 749,   // Telde
  526: 1026,  // Arucas

  // Cataluña y Baleares
  304: 804,   // Barcelona
  478: 978,   // Inca
  248: 748,   // Ibiza
  414: 914,   // Palma

  // Mapeo directo (city_id -> city_id)
  902: 902,
  882: 882,
  1014: 1014,
  1006: 1006,
  734: 734,
  739: 739,
  736: 736,
  992: 992,
  994: 994,
  749: 749,
  1026: 1026,
  804: 804,
  978: 978,
  748: 748,
  914: 914,
};

/**
 * Obtiene todas las IDs relacionadas de una ciudad (zone ID + city ID)
 * @param {number} cityId - ID de ciudad o zona
 * @returns {number[]} - Array con todas las IDs relacionadas
 */
export const getAllRelatedCityIds = (cityId) => {
  if (!cityId) return [];

  const parsedId = parseInt(cityId);
  const relatedIds = new Set([parsedId]);

  // Buscar el city_id mapeado
  if (ZONE_TO_CITY_MAPPING[parsedId]) {
    relatedIds.add(ZONE_TO_CITY_MAPPING[parsedId]);
  }

  // Buscar inversamente (si le dieron city_id, encontrar zone_id)
  for (const [zoneId, cityIdMapped] of Object.entries(ZONE_TO_CITY_MAPPING)) {
    if (parseInt(cityIdMapped) === parsedId) {
      relatedIds.add(parseInt(zoneId));
    }
  }

  return Array.from(relatedIds);
};