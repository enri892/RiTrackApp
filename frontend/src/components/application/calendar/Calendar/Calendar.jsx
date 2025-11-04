import React, { useState, useEffect } from "react";
import CalendarComponent from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./Calendar.css";

export const Calendar = ({ riderId, apiUrl }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dailyMetrics, setDailyMetrics] = useState(null);
  const [monthlyMetrics, setMonthlyMetrics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Formatear fecha para API (YYYY-MM-DD)
  const formatDateForAPI = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Cargar métricas del día seleccionado
  const fetchDailyMetrics = async (date) => {
    setLoading(true);
    setError(null);

    try {
      const formattedDate = formatDateForAPI(date);
      const response = await fetch(
        `${apiUrl}/metrics/daily/rider/${riderId}/day/${formattedDate}`
      );

      if (response.status === 404) {
        setDailyMetrics(null);
        setError("No hay datos para este día");
        return;
      }

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const data = await response.json();
      setDailyMetrics(data);
      setError(null);
    } catch (err) {
      console.error("Error fetching daily metrics:", err);
      setError("Error cargando métricas del día");
      setDailyMetrics(null);
    } finally {
      setLoading(false);
    }
  };

  // Cargar métricas del mes para marcar días con datos
  const fetchMonthMetrics = async (activeStartDate) => {
    try {
      const year = activeStartDate.getFullYear();
      const month = activeStartDate.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);

      const response = await fetch(
        `${apiUrl}/metrics/daily/rider/${riderId}/date-range?startDate=${formatDateForAPI(
          firstDay
        )}&endDate=${formatDateForAPI(lastDay)}`
      );

      if (response.status === 404) {
        setMonthlyMetrics([]);
        return;
      }

      if (response.ok) {
        const data = await response.json();
        // IMPORTANTE: Extraer el array 'content' del objeto paginado
        if (data && data.content) {
          setMonthlyMetrics(data.content);
        } else if (Array.isArray(data)) {
          setMonthlyMetrics(data);
        } else {
          setMonthlyMetrics([]);
        }
      } else {
        setMonthlyMetrics([]);
      }
    } catch (err) {
      console.error("Error fetching month metrics:", err);
      setMonthlyMetrics([]);
    }
  };

  // Cargar métricas cuando cambia la fecha seleccionada
  useEffect(() => {
    if (riderId) {
      fetchDailyMetrics(selectedDate);
    }
  }, [selectedDate, riderId]);

  // Cargar métricas del mes cuando se carga el componente
  useEffect(() => {
    if (riderId) {
      fetchMonthMetrics(new Date());
    }
  }, [riderId]);

  // Determinar qué días tienen datos
  const tileClassName = ({ date, view }) => {
    if (view === "month") {
      const dateStr = formatDateForAPI(date);
      const hasData = monthlyMetrics.some((metric) => metric.day === dateStr); // Usar 'day'
      return hasData ? "has-data" : "";
    }
  };

  // Formatear valores para mostrar
  const formatValue = (value, type = "number") => {
    if (value === null || value === undefined) return "N/A";

    switch (type) {
      case "decimal":
        return Number(value).toFixed(2);
      case "percentage":
        const percentage = Number(value) * 100;
        return `${percentage}%`;
      case "currency":
        return `€${Number(value).toFixed(2)}`;
      case "time":
        return `${value} min`;
      case "hours":
        const totalHours = Number(value);
        const hours = Math.floor(totalHours);
        const minutes = Math.round((totalHours - hours) * 60);
        return `${hours}h ${minutes}min`;
      default:
        return value;
    }
  };

  return (
    <div className="calendar-metrics-container">
      {/* Calendario */}
      <div className="calendar-section">
        <h4>Selecciona una fecha para ver las métricas</h4>
        <CalendarComponent
          onChange={setSelectedDate}
          value={selectedDate}
          locale="es-ES"
          tileClassName={tileClassName}
          onActiveStartDateChange={({ activeStartDate }) =>
            fetchMonthMetrics(activeStartDate)
          }
          maxDate={new Date()} // AÑADIR ESTA LÍNEA - Deshabilita fechas futuras
          tileDisabled={({ date }) => date > new Date()} // AÑADIR ESTA LÍNEA - Marca como disabled
        />
      </div>

      {/* Métricas del día seleccionado */}
      <div className="metrics-section">
        <div className="metrics-header">
          <h4>
            Métricas del{" "}
            {selectedDate.toLocaleDateString("es-ES", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </h4>
        </div>

        {loading && (
          <div className="metrics-loading">
            <div className="spinner"></div>
            <p>Cargando métricas...</p>
          </div>
        )}

        {error && !loading && (
          <div className="metrics-error">
            <p>⚠️ {error}</p>
          </div>
        )}

        {!loading && !error && dailyMetrics && (
          <div className="metrics-content">
            {/* Información General */}
            <div className="metrics-card">
              <h5>Información General</h5>
              <div className="metrics-grid">
                <div className="metric-item">
                  <label>Ciudad:</label>
                  <span>{dailyMetrics.city || "N/A"}</span>
                </div>
                <div className="metric-item">
                  <label>Vehículo:</label>
                  <span>{dailyMetrics.vehicle || "N/A"}</span>
                </div>
                <div className="metric-item">
                  <label>Teléfono:</label>
                  <span>{dailyMetrics.phone || "N/A"}</span>
                </div>
                <div className="metric-item">
                  <label>Horas Trabajadas:</label>
                  <span className="metric-highlight">
                    {formatValue(dailyMetrics.workedHours, "hours")}
                  </span>
                </div>
              </div>
            </div>

            {/* Entregas */}
            <div className="metrics-card">
              <h5>Entregas</h5>
              <div className="metrics-grid">
                <div className="metric-item">
                  <label>Completadas:</label>
                  <span className="metric-success">
                    {formatValue(dailyMetrics.totalCompletedDeliveries)}
                  </span>
                </div>
                <div className="metric-item">
                  <label>Asignadas:</label>
                  <span>{formatValue(dailyMetrics.totalAssigned)}</span>
                </div>
                <div className="metric-item">
                  <label>Reasignadas:</label>
                  <span>{formatValue(dailyMetrics.totalReassigned)}</span>
                </div>
                <div className="metric-item">
                  <label>Canceladas:</label>
                  <span className="metric-danger">
                    {formatValue(dailyMetrics.totalCancelledDeliveries)}
                  </span>
                </div>
                <div className="metric-item">
                  <label>Canceladas cerca del cliente:</label>
                  <span>
                    {formatValue(dailyMetrics.totalCancelledNearCustomer)}
                  </span>
                </div>
                <div className="metric-item">
                  <label>Entregas apiladas:</label>
                  <span>
                    {formatValue(dailyMetrics.totalStackedDeliveries)}
                  </span>
                </div>
              </div>
            </div>

            {/* Rendimiento */}
            <div className="metrics-card">
              <h5>Rendimiento</h5>
              <div className="metrics-grid">
                <div className="metric-item">
                  <label>UTR:</label>
                  <span>{formatValue(dailyMetrics.utr)}</span>
                </div>
                <div className="metric-item">
                  <label>Eficiencia:</label>
                  <span className="metric-highlight">
                    {formatValue(dailyMetrics.efficiency, "percentage")}
                  </span>
                </div>
                <div className="metric-item">
                  <label>Distancia (km):</label>
                  <span>
                    {formatValue(dailyMetrics.drivenDistanceKm, "decimal")}
                  </span>
                </div>
                <div className="metric-item">
                  <label>Velocidad PD (km/h):</label>
                  <span>{formatValue(dailyMetrics.pdSpeedKmh, "decimal")}</span>
                </div>
              </div>
            </div>

            {/* Tiempos */}
            <div className="metrics-card">
              <h5>Tiempos de Espera</h5>
              <div className="metrics-grid">
                <div className="metric-item">
                  <label>Total WTP:</label>
                  <span>{formatValue(dailyMetrics.totalWtpMin, "time")}</span>
                </div>
                <div className="metric-item">
                  <label>Total WTD:</label>
                  <span>{formatValue(dailyMetrics.totalWtdMin, "time")}</span>
                </div>
                <div className="metric-item">
                  <label>CDT Total:</label>
                  <span>{formatValue(dailyMetrics.totalCdt)}</span>
                </div>
                <div className="metric-item">
                  <label>CDT Promedio:</label>
                  <span>{formatValue(dailyMetrics.avgCdt)}</span>
                </div>
              </div>
            </div>

            {/* Financiero */}
            <div className="metrics-card">
              <h5>Información Financiera</h5>
              <div className="metrics-grid">
                <div className="metric-item">
                  <label>Balance EOD:</label>
                  <span>{dailyMetrics.balanceEod || "N/A"}</span>
                </div>
                <div className="metric-item">
                  <label>Propinas:</label>
                  <span className="metric-success">
                    {formatValue(dailyMetrics.tips, "currency")}
                  </span>
                </div>
                <div className="metric-item">
                  <label>Turnos Reservados:</label>
                  <span>{formatValue(dailyMetrics.bookedShifts)}</span>
                </div>
                <div className="metric-item">
                  <label>Turnos No Reservados:</label>
                  <span>{formatValue(dailyMetrics.unbookedShifts)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && !dailyMetrics && (
          <div className="no-metrics">
            <p>No hay métricas disponibles para este día</p>
            <small>
              Los datos pueden tardar en procesarse o el rider no trabajó este
              día.
            </small>
          </div>
        )}
      </div>
    </div>
  );
};

export default Calendar;
