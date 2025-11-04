/**
 * errorHandler.js - Utilidad para manejar errores de API de forma amigable
 *
 * Convierte errores técnicos HTTP en mensajes comprensibles para el usuario
 */

/**
 * Extrae y formatea el mensaje de error desde una respuesta HTTP
 *
 * @param {Error} error - Error capturado
 * @param {Response} response - Respuesta HTTP (opcional)
 * @returns {string} Mensaje de error amigable
 */
export const getErrorMessage = async (error, response = null) => {
  // Si hay una respuesta HTTP, intentar extraer el mensaje del backend
  if (response) {
    try {
      const data = await response.json();

      // El backend puede enviar mensajes en diferentes formatos
      if (data.message) {
        return data.message;
      }
      if (data.error) {
        return data.error;
      }
      if (data.details) {
        return data.details;
      }
    } catch (e) {
      // Si no se puede parsear JSON, usar mensajes por defecto
    }
  }

  // Mensajes por código de estado HTTP
  if (response) {
    const status = response.status;

    switch (status) {
      case 400:
        return 'Los datos enviados no son válidos. Por favor, revisa los campos del formulario.';

      case 401:
        return 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.';

      case 403:
        return 'No tienes permisos para realizar esta acción. Contacta con el administrador si crees que es un error.';

      case 404:
        return 'No se encontró el recurso solicitado. Por favor, verifica la información.';

      case 409:
        return 'Ya existe un registro con estos datos. Por favor, usa información diferente.';

      case 422:
        return 'Los datos proporcionados no son válidos. Revisa que todos los campos estén correctos.';

      case 429:
        return 'Has realizado demasiadas solicitudes. Por favor, espera un momento e intenta de nuevo.';

      case 500:
        return 'Ocurrió un error en nuestros servidores. Por favor, intenta de nuevo más tarde.';

      case 503:
        return 'El servicio no está disponible temporalmente. Por favor, intenta más tarde.';

      default:
        if (status >= 500) {
          return 'Error del servidor. Por favor, intenta más tarde o contacta con soporte.';
        }
        return 'Ocurrió un error inesperado. Por favor, intenta de nuevo.';
    }
  }

  // Error de red o sin respuesta
  if (error.message.includes('fetch') || error.message.includes('network')) {
    return 'No se pudo conectar con el servidor. Verifica tu conexión a internet.';
  }

  // Error genérico
  return error.message || 'Ocurrió un error inesperado. Por favor, intenta de nuevo.';
};

/**
 * Maneja un error de forma completa y retorna un mensaje amigable
 *
 * @param {Error} error - Error capturado
 * @returns {Promise<string>} Mensaje de error amigable
 */
export const handleApiError = async (error) => {
  console.error('[API Error]', error);

  // Si el error tiene una respuesta HTTP
  if (error.response) {
    return await getErrorMessage(error, error.response);
  }

  // Si es un error de fetch nativo
  if (error instanceof Response) {
    return await getErrorMessage(null, error);
  }

  // Error genérico
  return getErrorMessage(error);
};

/**
 * Mapeo específico de errores comunes por contexto
 */
export const errorMessages = {
  login: {
    401: 'Email o contraseña incorrectos. Por favor, verifica tus credenciales.',
    403: 'Tu cuenta está desactivada. Contacta con soporte para más información.',
    429: 'Demasiados intentos fallidos. Por favor, espera unos minutos antes de volver a intentar.',
  },

  register: {
    409: 'Este email ya está registrado. ¿Quieres iniciar sesión en su lugar?',
    422: 'La contraseña no cumple con los requisitos mínimos de seguridad.',
  },

  payment: {
    402: 'No se pudo procesar el pago. Verifica los datos de tu tarjeta.',
    403: 'Esta operación no está permitida. Contacta con soporte.',
  },

  subscription: {
    409: 'Ya tienes una suscripción activa para esta aplicación.',
    402: 'El pago ha fallado. Por favor, actualiza tu método de pago.',
  }
};

/**
 * Obtiene un mensaje de error contextualizado
 *
 * @param {string} context - Contexto (login, register, payment, etc.)
 * @param {number} statusCode - Código de estado HTTP
 * @param {string} fallbackMessage - Mensaje por defecto
 * @returns {string} Mensaje de error
 */
export const getContextualError = (context, statusCode, fallbackMessage = null) => {
  if (errorMessages[context] && errorMessages[context][statusCode]) {
    return errorMessages[context][statusCode];
  }

  return fallbackMessage || getErrorMessage({ message: '' }, { status: statusCode });
};
