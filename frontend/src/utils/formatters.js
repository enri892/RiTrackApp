// src/utils/formatters.js
export const formatters = {
  // Formateo de fechas
  date: (dateString) => {
    if (!dateString) return 'No especificada';
    try {
      // Extraer año, mes y día directamente del string para evitar problemas de zona horaria
      const [year, month, day] = dateString.split('-').map(Number);
      const date = new Date(year, month - 1, day);
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  },

  // Formateo de fecha para inputs
  dateForInput: (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toISOString().split('T')[0];
    } catch {
      return '';
    }
  },

  // Formateo de moneda
  currency: (amount) => {
    if (amount == null) return '€0.00';
    return `€${amount.toFixed(2)}`;
  },

  // Formateo de porcentajes
  percentage: (value) => {
    if (value == null) return 'N/A';
    if (typeof value === 'number') {
      if (value >= 0 && value <= 1) {
        return `${(value * 100).toFixed(1)}%`;
      }
      return `${value.toFixed(1)}%`;
    }
    return 'N/A';
  },

  // Formateo de tiempo
  timeSpent: (seconds) => {
    if (!seconds && seconds !== 0) return '0h 0m';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  },

  // Formateo de boolean
  boolean: (value) => {
    if (value === true) return '✅ Sí';
    if (value === false) return '❌ No';
    return 'No especificado';
  },

  // Formateo de estado del rider
  riderStatus: (status) => {
    const statusMap = {
      'working': 'Trabajando',
      'not_working': 'No trabajando',
      'available': 'Disponible',
      'break': 'En descanso',
      'ready': 'Listo',
      'starting': 'Iniciando',
      'ending': 'Finalizando',
      'late': 'Tarde',
      'temp_not_working': 'Temporalmente no trabajando'
    };
    return statusMap[status] || status || 'Desconocido';
  },

  // Formateo de tipo de contrato
  contractType: (type) => {
    if (!type) return 'No especificado';
    return type === 'FULL_TIME' ? 'Tiempo Completo' : 
           type === 'PART_TIME' ? 'Tiempo Parcial' : type;
  },

  // Formateo de teléfono
  phone: (phone) => {
    if (!phone) return 'No disponible';
    // Si no tiene prefijo, añadir +34
    if (!phone.startsWith('+')) {
      return `+34${phone}`;
    }
    return phone;
  }
};