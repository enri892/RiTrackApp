import React, { useState } from 'react';
import { X, Mail, Phone, ChevronDown } from 'lucide-react';
import './HelpModal.css';

const faqData = [
  {
    question: "¿Cómo puedo crear un nuevo rider?",
    answer: "Abre el menú lateral haciendo clic en el icono de menú en la parte superior izquierda y selecciona 'Crear Rider'. Completa todos los campos obligatorios como nombre, teléfono, tipo de contrato y ciudad asignada. Una vez completado, haz clic en 'Crear' y el rider aparecerá en el sistema."
  },
  {
    question: "¿Cómo exporto los datos de riders?",
    answer: "En el menú lateral, selecciona 'Exportar todo' para descargar un archivo CSV con toda la información de los riders. El archivo incluirá datos como nombre, ID, teléfono, estado actual, tipo de contrato y entregas realizadas. También puedes exportar solo los riders filtrados aplicando filtros antes de la exportación."
  },
  {
    question: "¿Puedo personalizar los colores de estados?",
    answer: "Sí, ve a Configuración en el menú lateral y selecciona 'Personalización de Colores'. Podrás ajustar los colores de cada estado de rider (trabajando, disponible, en descanso, etc.) según las preferencias de tu empresa. Los cambios se aplican en tiempo real después de guardar."
  },
  {
    question: "¿Cómo funcionan los filtros de riders?",
    answer: "Utiliza el panel de filtros en la parte superior para buscar riders por nombre, ID o número de teléfono. También puedes filtrar por estado (trabajando, disponible, en descanso), ciudad, tipo de contrato y rango de entregas. Los filtros se pueden combinar para búsquedas más específicas."
  },
  {
    question: "¿Qué significa cada estado de rider?",
    answer: "Los estados indican la situación actual del rider: 'Trabajando' (realizando entregas), 'Disponible' (listo para recibir pedidos), 'En descanso' (pausa temporal), 'Iniciando' (comenzando turno), 'Finalizando' (terminando turno), 'No trabajando' (fuera de servicio), 'Llegando tarde' (retraso en turno) y 'Temp. no trabajando' (inactivo temporalmente)."
  },
  {
    question: "¿Cómo puedo ver la ubicación de un rider en el mapa?",
    answer: "En el mapa principal, los riders activos aparecen como marcadores. Haz clic en cualquier marcador para ver información detallada del rider en un popup. Los marcadores se actualizan en tiempo real mostrando la posición actual de cada repartidor."
  },
  {
    question: "¿Cómo configuro las ciudades de operación?",
    answer: "Ve a Configuración y selecciona 'Configuración de Ciudades'. Allí podrás activar o desactivar las ciudades donde tu empresa opera. Solo las ciudades activas aparecerán en los filtros y opciones del mapa. Los cambios se guardan automáticamente."
  },
  {
    question: "¿Puedo importar datos de riders desde un archivo?",
    answer: "Sí, en el menú lateral selecciona 'Importar datos' y sube un archivo CSV con la estructura correcta. El sistema validará los datos antes de importarlos. Asegúrate de que el archivo incluya las columnas necesarias: nombre, teléfono, tipo de contrato y ciudad."
  },
  {
    question: "¿Cómo actualizo la información de un rider existente?",
    answer: "Haz clic en la tarjeta del rider en la lista o en su marcador en el mapa para abrir el modal de detalles. Desde allí podrás editar información como teléfono, tipo de contrato, ciudad asignada y otros datos. Los cambios se guardan inmediatamente al confirmar."
  },
  {
    question: "¿Qué son las métricas y cómo las consulto?",
    answer: "Las métricas te permiten analizar el rendimiento de tus riders. Accede desde el menú lateral seleccionando 'Métricas'. Podrás ver estadísticas de entregas, tiempos promedio, rendimiento por ciudad, evolución temporal y comparativas entre riders. Puedes exportar los datos en diferentes formatos."
  },
  {
    question: "¿Con qué frecuencia se actualizan los datos en tiempo real?",
    answer: "El sistema utiliza WebSockets para actualizar la información en tiempo real. Las ubicaciones de riders, estados y datos de entregas se sincronizan automáticamente sin necesidad de recargar la página. Los cambios son visibles instantáneamente para todos los usuarios conectados."
  },
  {
    question: "¿Puedo ver el historial de entregas de un rider?",
    answer: "Sí, abre el modal de detalles del rider haciendo clic en su tarjeta. En la pestaña de historial encontrarás todas las entregas realizadas, incluyendo fechas, horas, ubicaciones y estado de cada pedido. Puedes filtrar por rango de fechas para análisis específicos."
  },
  {
    question: "¿Cómo gestiono los turnos de los riders?",
    answer: "Los turnos se muestran en el panel de cada rider indicando la hora de inicio. Puedes ver qué riders están en turno activo, cuándo comenzaron y el tiempo transcurrido. Esta información se actualiza automáticamente y ayuda a planificar la distribución de pedidos."
  },
  {
    question: "¿El sistema soporta múltiples tenants?",
    answer: "Sí, RiTrack es multi-tenant. Cada empresa tiene sus propios datos completamente aislados: riders, ciudades, configuraciones y métricas. Los usuarios solo pueden acceder a la información de su tenant asignado, garantizando privacidad y seguridad de datos."
  },
  {
    question: "¿Cómo cambio entre diferentes vistas del mapa?",
    answer: "En la esquina superior derecha del mapa encontrarás el selector de estilos. Puedes elegir entre varios tipos de mapa: estándar, satelital, oscuro, calles, etc. El estilo seleccionado se guarda automáticamente para futuras sesiones."
  }
];

const HelpModal = ({ isOpen, onClose }) => {
  const [expandedFaq, setExpandedFaq] = useState(null);

  if (!isOpen) return null;

  const toggleFaq = (index) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  return (
    <div className="help-modal-overlay" onClick={onClose}>
      <div className="help-modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="help-modal-header">
          <h2 className="help-modal-title">Dudas y Soporte</h2>
          <button className="help-modal-close" onClick={onClose}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="help-modal-body">
          <p className="help-modal-intro">
            ¿Tienes dudas? Contacta con nuestro equipo de soporte.
          </p>

          {/* Opciones de contacto */}
          <div className="help-contact-single">
            <div className="help-contact-card">
              <div className="help-contact-icon">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="help-contact-title">Email</h3>
              <p className="help-contact-description">
                Envíanos un correo y te responderemos lo antes posible
              </p>
              <a href="mailto:soporte@hargos.es" className="help-contact-link">
                hargos@hargos.es
              </a>
            </div>
            <div className="help-contact-card">
              <div className="help-contact-icon">
                <Phone className="w-6 h-6" />
              </div>
              <h3 className="help-contact-title">Teléfono</h3>
              <p className="help-contact-description">
                Llámanos para asistencia inmediata
              </p>
              <a href="tel:+34624214579" className="help-contact-link">
                624 21 45 79
              </a>
            </div>
          </div>

          {/* Preguntas frecuentes */}
          <div className="help-faq-section">
            <h3 className="help-faq-title">Preguntas frecuentes</h3>
            <div className="help-faq-list">
              {faqData.map((faq, index) => (
                <div key={index} className="help-faq-item">
                  <button
                    className="help-faq-question-btn"
                    onClick={() => toggleFaq(index)}
                  >
                    <h4 className="help-faq-question">{faq.question}</h4>
                    <ChevronDown
                      className={`help-faq-icon ${expandedFaq === index ? 'expanded' : ''}`}
                    />
                  </button>
                  {expandedFaq === index && (
                    <div className="help-faq-answer-wrapper">
                      <p className="help-faq-answer">{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="help-modal-footer">
          <p className="help-modal-footer-text">
            RiTrack - Sistema de gestión de repartidores
          </p>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;
