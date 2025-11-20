import React, { useState, useEffect, useMemo } from "react";
import "./Metrics.css";
import { useMetricsDownload } from "../../hooks/useMetricsDownload";
import { DownloadIndicator } from "../Download/";
import { useTenantCities } from "../../../../hooks/useTenantCities";
import { getJWT, getTenantId } from "../../../../utils/auth";

export const Metrics = ({ isOpen, onClose, apiUrl }) => {
  const [activeTab, setActiveTab] = useState("specific");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showSummary, setShowSummary] = useState(false);
  // Después de los otros useState
  const [allTotalData, setAllTotalData] = useState(null);
  const [fetchingAll, setFetchingAll] = useState(false);
  // Estado para riders totales
  const [totalMode, setTotalMode] = useState("daily"); // 'daily' o 'weekly'
  const [totalFormData, setTotalFormData] = useState({
    startDate: "",
    endDate: "",
    week: "",
  });
  const [totalMetricsData, setTotalMetricsData] = useState(null);

  // ===== MULTI-TENANT: Usar ciudades dinámicas del tenant =====
  const { tenantCities } = useTenantCities();

  // Después de const [totalCurrentPage, setTotalCurrentPage] = useState(0);
  const [selectedCities, setSelectedCities] = useState([]);
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  // Después de handleTotalInputChange

  // Toggle individual de ciudad
  const toggleCity = (cityCode) => {
    setSelectedCities((prev) => {
      if (prev.includes(cityCode)) {
        return prev.filter((c) => c !== cityCode);
      } else {
        return [...prev, cityCode];
      }
    });
    setTotalCurrentPage(0);
  };

  // Seleccionar/deseleccionar todas
  const toggleAllCities = () => {
    if (selectedCities.length === tenantCities.length) {
      setSelectedCities([]);
    } else {
      setSelectedCities(tenantCities.map((c) => c.code));
    }
    setTotalCurrentPage(0);
  };

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isCityDropdownOpen &&
        !event.target.closest(".custom-select-container")
      ) {
        setIsCityDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isCityDropdownOpen]);

  const [totalCurrentPage, setTotalCurrentPage] = useState(0);
  // Estado para el formulario de rider específico
  const [formData, setFormData] = useState({
    riderId: "",
    startDate: "",
    endDate: "",
  });
  // Estado para ordenamiento
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: null, // 'asc', 'desc', o null
  });

  // Estado para los datos de rider específico
  const [metricsData, setMetricsData] = useState(null);
  const [summaryData, setSummaryData] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const {
    downloadDailyMetrics,
    downloadWeeklyMetrics,
    isDownloading,
    downloadProgress,
  } = useMetricsDownload(apiUrl);

  // Helper function to get auth headers
  const getAuthHeaders = () => {
    const jwt = getJWT();
    const tenantId = getTenantId();
    return {
      'Authorization': `Bearer ${jwt}`,
      'X-Tenant-Id': tenantId?.toString() || '',
    };
  };

  useEffect(() => {
    setTotalCurrentPage(0);
  }, [totalMetricsData, selectedCities]);
  const handleDownloadCSV = () => {
    if (totalMode === "weekly") {
      if (!totalFormData.week) {
        setError("Selecciona una semana primero");
        return;
      }
      // Pasar ciudades seleccionadas
      downloadWeeklyMetrics(totalFormData.week, selectedCities);
    } else {
      if (!totalFormData.startDate || !totalFormData.endDate) {
        setError("Completa el rango de fechas primero");
        return;
      }
      // Pasar ciudades seleccionadas
      downloadDailyMetrics(
        totalFormData.startDate,
        totalFormData.endDate,
        selectedCities
      );
    }
  };
  // Función para ordenar datos
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key) {
      if (sortConfig.direction === "asc") {
        direction = "desc";
      } else if (sortConfig.direction === "desc") {
        direction = null;
      }
    }
    setSortConfig({ key, direction });
  };

  // Función mejorada para ordenar
  const filterByCities = (data) => {
    // Si no hay ciudades seleccionadas, mostrar todos
    if (selectedCities.length === 0) {
      return data;
    }

    // Filtrar directamente por código (lo más probable es que rider.city sea el código)
    return data.filter((rider) => {
      const riderCity = rider.city;
      if (!riderCity) return false;

      // El backend probablemente devuelve el código directamente
      return selectedCities.includes(riderCity);
    });
  };
  // Función mejorada para ordenar
  const sortData = (data, useAllData = false) => {
    // Determinar qué datos usar
    let dataToProcess = data;
    if (useAllData && allTotalData) {
      dataToProcess = allTotalData;
    }

    // PRIMERO: Aplicar filtro de ciudades
    let filteredData = filterByCities(dataToProcess);

    // SEGUNDO: Si no hay ordenamiento, paginar y retornar
    if (!sortConfig.direction || !sortConfig.key) {
      if (useAllData && allTotalData) {
        const pageSize = 20;
        const start = totalCurrentPage * pageSize;
        const end = start + pageSize;
        return filteredData.slice(start, end);
      }
      return filteredData;
    }

    // TERCERO: Ordenar los datos filtrados
    const sorted = [...filteredData].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;
      let comparison = 0;

      // Para balanceEod, convertir a número si es string
      if (sortConfig.key === "balanceEod") {
        const aNum = parseFloat(aValue) || 0;
        const bNum = parseFloat(bValue) || 0;
        comparison = aNum - bNum;
      } else if (typeof aValue === "number") {
        comparison = aValue - bValue;
      } else {
        comparison = aValue.toString().localeCompare(bValue.toString());
      }
      return sortConfig.direction === "asc" ? comparison : -comparison;
    });

    // CUARTO: Paginar el resultado ordenado
    if (useAllData && allTotalData) {
      const pageSize = 20;
      const start = totalCurrentPage * pageSize;
      const end = start + pageSize;
      return sorted.slice(start, end);
    }

    return sorted;
  };
  // Calcular total de páginas después del filtro
  // Calcular total de páginas después del filtro - REACTIVO
  const filteredPageInfo = useMemo(() => {
    if (!totalMetricsData?.content) return { totalPages: 0, totalElements: 0 };

    // IMPORTANTE: Usar allTotalData si existe
    const dataToCount = allTotalData || totalMetricsData.content;

    // Aplicar filtro de ciudades
    const filtered = filterByCities(dataToCount);

    const pageSize = 20;
    const totalPages = Math.ceil(filtered.length / pageSize);

    return {
      totalPages: totalPages,
      totalElements: filtered.length,
    };
  }, [totalMetricsData, allTotalData, selectedCities]); // ← Dependencias clave
  // Formatear valores
  const formatValue = (value, type = "number") => {
    if (value === null || value === undefined) return "N/A";
    switch (type) {
      case "decimal":
        return Number(value).toFixed(2);
      case "percentage":
        const percentage = Number(value) * 100;
        return `${percentage.toFixed(2)}%`;
      case "currency":
        return `€${Number(value).toFixed(2)}`;
      case "hours":
        const totalHours = Number(value);
        const hours = Math.floor(totalHours);
        const minutes = Math.round((totalHours - hours) * 60);
        return `${hours}h ${minutes}min`;
      default:
        return value;
    }
  };
  // Buscar métricas totales diarias
  const fetchTotalDailyMetrics = async (page = 0) => {
    if (!totalFormData.startDate || !totalFormData.endDate) {
      setError("Por favor, completa las fechas");
      return;
    }

    // LIMPIAR AQUÍ al inicio del fetch
    setAllTotalData(null);

    setLoading(true);
    setError(null);
    try {
      // Fetch página actual para mostrar
      const response = await fetch(
        `${apiUrl}/metrics/daily/date-range?` +
          `startDate=${totalFormData.startDate}&endDate=${totalFormData.endDate}` +
          `&page=${page}&size=20`,
        {
          headers: getAuthHeaders()
        }
      );
      if (!response.ok) throw new Error(`Error: ${response.status}`);
      const data = await response.json();
      setTotalMetricsData(data);
      setTotalCurrentPage(page);

      // SIEMPRE cargar todos los datos si hay más de 1 página
      if (data.totalPages > 1) {
        // ← REMOVIDO !allTotalData porque acabamos de limpiarlo arriba
        setFetchingAll(true);
        let allData = [];
        let currentPageAll = 0;
        let hasMore = true;

        while (hasMore) {
          const allResponse = await fetch(
            `${apiUrl}/metrics/daily/date-range?` +
              `startDate=${totalFormData.startDate}&endDate=${totalFormData.endDate}` +
              `&page=${currentPageAll}&size=100`,
            {
              headers: getAuthHeaders()
            }
          );
          if (!allResponse.ok) throw new Error(`Error: ${allResponse.status}`);
          const allPageData = await allResponse.json();
          allData = [...allData, ...allPageData.content];
          hasMore = !allPageData.last;
          currentPageAll++;
          if (currentPageAll > 50) break;
        }

        setAllTotalData(allData);
        setFetchingAll(false);
      }
    } catch (err) {
      console.error("Error fetching total metrics:", err);
      setError("Error al cargar las métricas totales");
      setTotalMetricsData(null);
      setFetchingAll(false);
    } finally {
      setLoading(false);
    }
  };

  // Buscar métricas totales semanales
  const fetchTotalWeeklyMetrics = async (page = 0) => {
    if (!totalFormData.week) {
      setError("Por favor, selecciona una semana");
      return;
    }

    // LIMPIAR AQUÍ al inicio del fetch
    setAllTotalData(null);

    setLoading(true);
    setError(null);
    try {
      // Fetch página actual para mostrar
      const response = await fetch(
        `${apiUrl}/metrics/weekly/week/${totalFormData.week}?` +
          `page=${page}&size=20`,
        {
          headers: getAuthHeaders()
        }
      );
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      const data = await response.json();
      setTotalMetricsData(data);
      setTotalCurrentPage(page);

      // SIEMPRE cargar todos los datos si hay más de 1 página
      if (data.totalPages > 1) {
        // ← REMOVIDO !allTotalData porque acabamos de limpiarlo arriba
        setFetchingAll(true);
        let allData = [];
        let currentPageAll = 0;
        let hasMore = true;

        while (hasMore) {
          const allResponse = await fetch(
            `${apiUrl}/metrics/weekly/week/${totalFormData.week}?` +
              `page=${currentPageAll}&size=100`,
            {
              headers: getAuthHeaders()
            }
          );

          if (!allResponse.ok) throw new Error(`Error: ${allResponse.status}`);
          const allPageData = await allResponse.json();
          allData = [...allData, ...allPageData.content];
          hasMore = !allPageData.last;
          currentPageAll++;
          if (currentPageAll > 50) break;
        }

        setAllTotalData(allData);
        setFetchingAll(false);
      }
    } catch (err) {
      console.error("Error fetching weekly metrics:", err);
      setError("Error al cargar las métricas semanales");
      setTotalMetricsData(null);
      setFetchingAll(false);
    } finally {
      setLoading(false);
    }
  };

  // Manejar submit total - SIMPLIFICADO
  const handleTotalSubmit = (e) => {
    e.preventDefault();

    // Solo limpiar sortConfig y totalMetricsData
    setTotalMetricsData(null);
    setSortConfig({ key: null, direction: null });

    if (totalMode === "daily") {
      fetchTotalDailyMetrics(0);
    } else {
      fetchTotalWeeklyMetrics(0);
    }
  };
  // Buscar métricas (rider específico)
  const fetchMetrics = async (page = 0) => {
    if (!formData.riderId || !formData.startDate || !formData.endDate) {
      setError("Por favor, completa todos los campos");
      return;
    }
    setLoading(true);
    setError(null);
    setShowSummary(false);
    try {
      const response = await fetch(
        `${apiUrl}/metrics/daily/rider/${formData.riderId}/date-range?` +
          `startDate=${formData.startDate}&endDate=${formData.endDate}` +
          `&page=${page}&size=20`,
        {
          headers: getAuthHeaders()
        }
      );
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      const data = await response.json();
      setMetricsData(data);
      setCurrentPage(page);
    } catch (err) {
      console.error("Error fetching metrics:", err);
      setError("Error al cargar las métricas");
      setMetricsData(null);
    } finally {
      setLoading(false);
    }
  };
  // Buscar sumatorio
  const fetchSummary = async () => {
    if (!formData.riderId || !formData.startDate || !formData.endDate) {
      setError("Por favor, completa todos los campos");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `${apiUrl}/metrics/daily/rider/${formData.riderId}/summary?` +
          `startDate=${formData.startDate}&endDate=${formData.endDate}`,
        {
          headers: getAuthHeaders()
        }
      );
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      const data = await response.json();
      setSummaryData(data);
      setShowSummary(true);
    } catch (err) {
      console.error("Error fetching summary:", err);
      setError("Error al cargar el sumatorio");
      setSummaryData(null);
    } finally {
      setLoading(false);
    }
  };
  // Manejar cambios en el formulario
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  // Manejar cambios en formulario total
  const handleTotalInputChange = (e) => {
    const { name, value } = e.target;
    setTotalFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  // Manejar submit
  const handleSubmit = (e) => {
    e.preventDefault();
    fetchMetrics(0);
  };
  // Limpiar formulario
  const handleReset = () => {
    setFormData({
      riderId: "",
      startDate: "",
      endDate: "",
    });
    setMetricsData(null);
    setSummaryData(null);
    setShowSummary(false);
    setError(null);
  };
  // Modificar handleTotalReset
  const handleTotalReset = () => {
    setTotalFormData({
      startDate: "",
      endDate: "",
      week: "",
    });
    setTotalMetricsData(null);
    setAllTotalData(null);
    setError(null);
    setSelectedCities([]);
    setSortConfig({ key: null, direction: null });
    setTotalCurrentPage(0); // También resetear la página
  };

  if (!isOpen) return null;
  return (
    <>
      {/* Overlay */}
      <div className="metrics-modal-overlay" onClick={onClose} />
      {/* Modal */}
      <div className="metrics-modal">
        {/* Header */}
        <div className="metrics-modal-header">
          <h2>Análisis de Métricas</h2>
          <button className="metrics-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        {/* Tabs */}
        <div className="metrics-tabs">
          <button
            className={activeTab === "specific" ? "active" : ""}
            onClick={() => setActiveTab("specific")}
          >
            Rider Específico
          </button>
          <button
            className={activeTab === "total" ? "active" : ""}
            onClick={() => setActiveTab("total")}
          >
            Riders Totales
          </button>
        </div>
        {/* Content */}
        <div className="metrics-modal-body">
          {/* TAB: RIDER ESPECÍFICO */}
          {activeTab === "specific" && (
            <>
              {/* Formulario */}
              <form onSubmit={handleSubmit} className="metrics-form">
                <div className="form-group">
                  <label>ID del Rider *</label>
                  <input
                    type="number"
                    name="riderId"
                    value={formData.riderId}
                    onChange={handleInputChange}
                    placeholder="Ej: 4123708"
                    required
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Fecha Inicio *</label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleInputChange}
                      max={new Date().toISOString().split("T")[0]}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Fecha Fin *</label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleInputChange}
                      max={new Date().toISOString().split("T")[0]}
                      min={formData.startDate}
                      required
                    />
                  </div>
                </div>
                <div className="form-actions">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="btn-secondary"
                  >
                    Limpiar
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={loading}
                  >
                    {loading ? "Buscando..." : "Buscar"}
                  </button>
                </div>
              </form>
              {/* Error */}
              {error && <div className="metrics-error">⚠️ {error}</div>}
              {/* Loading */}
              {loading && (
                <div className="metrics-loading">
                  <div className="spinner"></div>
                  <p>Cargando datos...</p>
                </div>
              )}

              {/* Resultados - Sumatorio */}
              {!loading && showSummary && summaryData && (
                <div className="metrics-summary">
                  <div className="summary-header">
                    <h3>Sumatorio Total del Período</h3>
                    <button
                      onClick={() => setShowSummary(false)}
                      className="btn-toggle"
                    >
                      Ver Desglose Diario
                    </button>
                  </div>

                  <div className="summary-cards">
                    <div className="summary-card highlight">
                      <h4>Resumen General</h4>
                      <div className="summary-grid">
                        <div className="summary-item">
                          <label>Horas Trabajadas</label>
                          <span className="value-large">
                            {formatValue(summaryData.workedHours, "hours")}
                          </span>
                        </div>
                        <div className="summary-item">
                          <label>Entregas Completadas</label>
                          <span className="value-large success">
                            {summaryData.totalCompletedDeliveries}
                          </span>
                        </div>
                        <div className="summary-item">
                          <label>Eficiencia</label>
                          <span className="value-large">
                            {formatValue(summaryData.efficiency, "percentage")}
                          </span>
                        </div>
                        <div className="summary-item">
                          <label>Propinas</label>
                          <span className="value-large success">
                            {formatValue(summaryData.tips, "currency")}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="summary-card">
                      <h4>Entregas</h4>
                      <div className="summary-grid">
                        <div className="summary-item">
                          <label>Asignadas</label>
                          <span>{summaryData.totalAssigned}</span>
                        </div>
                        <div className="summary-item">
                          <label>Reasignadas</label>
                          <span>{summaryData.totalReassigned}</span>
                        </div>
                        <div className="summary-item">
                          <label>Canceladas</label>
                          <span className="danger">
                            {summaryData.totalCancelledDeliveries}
                          </span>
                        </div>
                        <div className="summary-item">
                          <label>Apiladas</label>
                          <span>{summaryData.totalStackedDeliveries}</span>
                        </div>
                      </div>
                    </div>

                    <div className="summary-card">
                      <h4>Rendimiento</h4>
                      <div className="summary-grid">
                        <div className="summary-item">
                          <label>UTR</label>
                          <span>{formatValue(summaryData.utr, "decimal")}</span>
                        </div>
                        <div className="summary-item">
                          <label>Distancia (km)</label>
                          <span>
                            {formatValue(
                              summaryData.drivenDistanceGoogle,
                              "decimal"
                            )}
                          </span>
                        </div>
                        <div className="summary-item">
                          <label>Velocidad PD</label>
                          <span>
                            {formatValue(summaryData.pdSpeed, "decimal")} km/h
                          </span>
                        </div>
                        <div className="summary-item">
                          <label>CDT Promedio</label>
                          <span>
                            {formatValue(summaryData.avgCDT, "decimal")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Resultados - Lista Mejorada */}
              {!loading &&
                !showSummary &&
                metricsData &&
                metricsData.content && (
                  <div className="metrics-results">
                    <div className="results-header">
                      <h3>Métricas Diarias</h3>
                      <button onClick={fetchSummary} className="btn-toggle">
                        Ver Sumatorio
                      </button>
                    </div>

                    {/* Tabla mejorada con dos filas por día */}
                    <div className="metrics-table-container">
                      <table className="metrics-table-enhanced">
                        <thead>
                          <tr>
                            <th>Fecha</th>
                            <th>Trabajo</th>
                            <th>Entregas</th>
                            <th>Rendimiento</th>
                            <th>Tiempos</th>
                            <th>Financiero</th>
                            <th>Info</th>
                          </tr>
                        </thead>
                        <tbody>
                          {metricsData.content.map((day, index) => (
                            <React.Fragment key={index}>
                              <tr className="main-row">
                                <td rowSpan="2" className="date-cell">
                                  <div className="date-main">{day.day}</div>
                                  <div className="date-day">
                                    {new Date(day.day + "T12:00:00")
                                      .toLocaleDateString("es-ES", {
                                        weekday: "short",
                                      })
                                      .toUpperCase()}
                                  </div>
                                </td>
                                <td>
                                  <div className="metric-value">
                                    {formatValue(day.workedHours, "hours")}
                                  </div>
                                  <div className="metric-label">Trabajadas</div>
                                </td>
                                <td>
                                  <div className="metric-value success">
                                    {day.totalCompletedDeliveries}
                                  </div>
                                  <div className="metric-label">
                                    Completadas
                                  </div>
                                </td>
                                <td>
                                  <div className="metric-value">
                                    {formatValue(day.efficiency, "percentage")}
                                  </div>
                                  <div className="metric-label">Eficiencia</div>
                                </td>
                                <td>
                                  <div className="metric-value">
                                    {formatValue(day.totalWtpMin, "decimal")}
                                  </div>
                                  <div className="metric-label">WTP (min)</div>
                                </td>
                                <td>
                                  <div className="metric-value success">
                                    {formatValue(day.tips, "currency")}
                                  </div>
                                  <div className="metric-label">Propinas</div>
                                </td>
                                <td rowSpan="2" className="info-cell">
                                  <div className="vehicle-badge">
                                    {day.vehicle}
                                  </div>
                                  <div className="city-badge">{day.city}</div>
                                </td>
                              </tr>
                              <tr className="secondary-row">
                                <td>
                                  <div className="metric-value-small">
                                    {day.bookedShifts}/{day.unbookedShifts}
                                  </div>
                                  <div className="metric-label">
                                    Turnos R/NR
                                  </div>
                                </td>
                                <td>
                                  <div className="metric-value-small">
                                    {day.totalAssigned}/
                                    {day.totalCancelledDeliveries}
                                  </div>
                                  <div className="metric-label">
                                    Asig/Cancel
                                  </div>
                                </td>
                                <td>
                                  <div className="metric-value-small">
                                    {formatValue(day.utr, "decimal")}
                                  </div>
                                  <div className="metric-label">UTR</div>
                                </td>
                                <td>
                                  <div className="metric-value-small">
                                    {formatValue(day.totalWtdMin, "decimal")}
                                  </div>
                                  <div className="metric-label">WTD (min)</div>
                                </td>
                                <td>
                                  <div className="metric-value-small">
                                    {formatValue(
                                      day.drivenDistanceKm,
                                      "decimal"
                                    )}{" "}
                                    km
                                  </div>
                                  <div className="metric-label">Distancia</div>
                                </td>
                              </tr>
                            </React.Fragment>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Paginación CORREGIDA */}
                    {metricsData.totalPages > 1 && (
                      <div className="pagination">
                        <button
                          onClick={() => fetchMetrics(currentPage - 1)}
                          disabled={currentPage === 0}
                        >
                          ← Anterior
                        </button>
                        <span>
                          Página {currentPage + 1} de {metricsData.totalPages}
                        </span>
                        <button
                          onClick={() => fetchMetrics(currentPage + 1)}
                          disabled={currentPage >= metricsData.totalPages - 1}
                        >
                          Siguiente →
                        </button>
                      </div>
                    )}
                  </div>
                )}
            </>
          )}

          {/* TAB: RIDERS TOTALES */}
          {activeTab === "total" && (
            <>
              {/* Selector de modo */}
              <div className="mode-selector">
                <button
                  className={totalMode === "daily" ? "active" : ""}
                  onClick={() => {
                    setTotalMode("daily");
                    setAllTotalData(null);
                    setTotalMetricsData(null);
                    setSortConfig({ key: null, direction: null });
                    handleTotalReset();
                  }}
                >
                  Diario
                </button>
                <button
                  className={totalMode === "weekly" ? "active" : ""}
                  onClick={() => {
                    setTotalMode("weekly");
                    setAllTotalData(null);
                    setTotalMetricsData(null);
                    setSortConfig({ key: null, direction: null });
                    handleTotalReset();
                  }}
                >
                  Semanal
                </button>
              </div>

              {/* Formulario según el modo */}
              <form onSubmit={handleTotalSubmit} className="metrics-form">
                {totalMode === "daily" ? (
                  <>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Fecha Inicio *</label>
                        <input
                          type="date"
                          name="startDate"
                          value={totalFormData.startDate}
                          onChange={handleTotalInputChange}
                          max={new Date().toISOString().split("T")[0]}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Fecha Fin *</label>
                        <input
                          type="date"
                          name="endDate"
                          value={totalFormData.endDate}
                          onChange={handleTotalInputChange}
                          max={new Date().toISOString().split("T")[0]}
                          min={totalFormData.startDate}
                          required
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="form-group">
                    <label>Selecciona Semana *</label>
                    <input
                      type="week"
                      name="week"
                      value={totalFormData.week}
                      onChange={handleTotalInputChange}
                      max={new Date().toISOString().split("T")[0]}
                      required
                    />
                  </div>
                )}
                {/* Después del cierre del div con name="week" */}
                <div className="form-group">
                  <label>Filtrar por Ciudad (opcional)</label>
                  <div className="custom-select-container">
                    {/* Botón que abre el dropdown */}
                    <button
                      type="button"
                      className="custom-select-trigger"
                      onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
                    >
                      <span className="select-text">
                        {selectedCities.length === 0
                          ? "Todas las ciudades"
                          : `${selectedCities.length} ciudad${
                              selectedCities.length > 1 ? "es" : ""
                            } seleccionada${
                              selectedCities.length > 1 ? "s" : ""
                            }`}
                      </span>
                      <span className="select-arrow">
                        {isCityDropdownOpen ? "▲" : "▼"}
                      </span>
                    </button>

                    {/* Dropdown con checkboxes */}
                    {isCityDropdownOpen && (
                      <div className="custom-select-dropdown">
                        {/* Header con botón seleccionar todas */}
                        <div className="select-dropdown-header">
                          <div
                            className="checkbox-option select-all"
                            onClick={toggleAllCities}
                          >
                            <input
                              type="checkbox"
                              checked={
                                selectedCities.length === tenantCities.length
                              }
                              onChange={toggleAllCities}
                              onClick={(e) => e.stopPropagation()} // Prevenir doble disparo
                            />
                            <span className="checkbox-label">
                              <span className="checkbox-mark"></span>
                              {selectedCities.length === tenantCities.length
                                ? "DESELECCIONAR TODAS"
                                : "SELECCIONAR TODAS"}
                            </span>
                          </div>
                        </div>

                        {/* Lista de ciudades con checkboxes */}
                        <div className="select-dropdown-options">
                          {tenantCities.map((city) => (
                            <div
                              key={city.id}
                              className="checkbox-option"
                              onClick={() => toggleCity(city.code)}
                            >
                              <input
                                type="checkbox"
                                checked={selectedCities.includes(city.code)}
                                readOnly
                              />
                              <span className="checkbox-label">
                                <span className="checkbox-mark"></span>
                                <span className="city-name-text">
                                  {city.name}
                                </span>
                                <span className="city-code-badge">
                                  {city.code}
                                </span>
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <small
                    style={{
                      color: "#888",
                      fontSize: "12px",
                      marginTop: "5px",
                      display: "block",
                    }}
                  >
                    {selectedCities.length > 0
                      ? `Filtrando por: ${selectedCities.join(", ")}`
                      : "Haz clic para seleccionar ciudades"}
                  </small>
                </div>
                <div className="form-actions">
                  <button
                    type="button"
                    onClick={handleTotalReset}
                    className="btn-secondary"
                  >
                    Limpiar
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={loading}
                  >
                    {loading ? "Buscando..." : "Buscar"}
                  </button>
                </div>
              </form>

              {/* Error */}
              {error && <div className="metrics-error">⚠️ {error}</div>}

              {/* Loading */}
              {loading && (
                <div className="metrics-loading">
                  <div className="spinner"></div>
                  <p>Cargando datos...</p>
                </div>
              )}
              {/* Resultados Totales */}
              {!loading && totalMetricsData && totalMetricsData.content && (
                <div className="metrics-results">
                  <h3>
                    Métricas {totalMode === "daily" ? "Diarias" : "Semanales"} -
                    Todos los Riders
                    <span className="results-count">
                      ({filteredPageInfo.totalElements} riders)
                    </span>
                  </h3>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      marginBottom: "15px",
                    }}
                  >
                    <button
                      onClick={handleDownloadCSV}
                      disabled={isDownloading}
                      style={{
                        padding: "10px 20px",
                        backgroundColor: isDownloading ? "#6c757d" : "#22c55e",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        cursor: isDownloading ? "not-allowed" : "pointer",
                        fontSize: "14px",
                        fontWeight: "600",
                        transition: "all 0.2s",
                      }}
                    >
                      {isDownloading ? "Descargando..." : "Descargar CSV"}
                    </button>
                  </div>
                  <div className="total-metrics-table-container">
                    <table className="total-metrics-table-full">
                      <thead>
                        <tr>
                          {totalMode === "weekly" ? (
                            <>
                              <th
                                onClick={() => handleSort("riderId")}
                                className="sortable"
                              >
                                ID{" "}
                                {sortConfig.key === "riderId" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("week")}
                                className="sortable"
                              >
                                Semana{" "}
                                {sortConfig.key === "week" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("city")}
                                className="sortable"
                              >
                                Ciudad{" "}
                                {sortConfig.key === "city" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("vehicle")}
                                className="sortable"
                              >
                                Vehículo{" "}
                                {sortConfig.key === "vehicle" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("phone")}
                                className="sortable"
                              >
                                Teléfono{" "}
                                {sortConfig.key === "phone" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("workedHours")}
                                className="sortable"
                              >
                                Horas{" "}
                                {sortConfig.key === "workedHours" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() =>
                                  handleSort("totalCompletedDeliveries")
                                }
                                className="sortable"
                              >
                                Completadas{" "}
                                {sortConfig.key ===
                                  "totalCompletedDeliveries" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("totalAssigned")}
                                className="sortable"
                              >
                                Asignadas{" "}
                                {sortConfig.key === "totalAssigned" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("totalReassigned")}
                                className="sortable"
                              >
                                Reasignadas{" "}
                                {sortConfig.key === "totalReassigned" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() =>
                                  handleSort("totalCancelledDeliveries")
                                }
                                className="sortable"
                              >
                                Canceladas{" "}
                                {sortConfig.key ===
                                  "totalCancelledDeliveries" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() =>
                                  handleSort("totalCancelledNearCustomer")
                                }
                                className="sortable"
                              >
                                Canc. Cliente{" "}
                                {sortConfig.key ===
                                  "totalCancelledNearCustomer" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("utr")}
                                className="sortable"
                              >
                                UTR{" "}
                                {sortConfig.key === "utr" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("efficiency")}
                                className="sortable"
                              >
                                Eficiencia{" "}
                                {sortConfig.key === "efficiency" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() =>
                                  handleSort("totalStackedDeliveries")
                                }
                                className="sortable"
                              >
                                Apiladas{" "}
                                {sortConfig.key ===
                                  "totalStackedDeliveries" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() =>
                                  handleSort("totalStackedIntravendor")
                                }
                                className="sortable"
                              >
                                Intra{" "}
                                {sortConfig.key ===
                                  "totalStackedIntravendor" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() =>
                                  handleSort("totalStackedIntervendor")
                                }
                                className="sortable"
                              >
                                Inter{" "}
                                {sortConfig.key ===
                                  "totalStackedIntervendor" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("drivenDistanceKm")}
                                className="sortable"
                              >
                                Dist (km){" "}
                                {sortConfig.key === "drivenDistanceKm" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("totalWtpMin")}
                                className="sortable"
                              >
                                WTP{" "}
                                {sortConfig.key === "totalWtpMin" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("totalWtdMin")}
                                className="sortable"
                              >
                                WTD{" "}
                                {sortConfig.key === "totalWtdMin" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("bookedShifts")}
                                className="sortable"
                              >
                                T. Reserv{" "}
                                {sortConfig.key === "bookedShifts" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("unbookedShifts")}
                                className="sortable"
                              >
                                T. No Res{" "}
                                {sortConfig.key === "unbookedShifts" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("balanceEod")}
                                className="sortable"
                              >
                                Balance{" "}
                                {sortConfig.key === "balanceEod" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("totalCdt")}
                                className="sortable"
                              >
                                CDT Total{" "}
                                {sortConfig.key === "totalCdt" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("avgCdt")}
                                className="sortable"
                              >
                                CDT Avg{" "}
                                {sortConfig.key === "avgCdt" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("pdSpeedKmh")}
                                className="sortable"
                              >
                                Vel. (km/h){" "}
                                {sortConfig.key === "pdSpeedKmh" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("tips")}
                                className="sortable"
                              >
                                Propinas{" "}
                                {sortConfig.key === "tips" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                            </>
                          ) : (
                            <>
                              <th
                                onClick={() => handleSort("riderId")}
                                className="sortable"
                              >
                                ID{" "}
                                {sortConfig.key === "riderId" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("city")}
                                className="sortable"
                              >
                                Ciudad{" "}
                                {sortConfig.key === "city" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("vehicle")}
                                className="sortable"
                              >
                                Vehículo{" "}
                                {sortConfig.key === "vehicle" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("phone")}
                                className="sortable"
                              >
                                Teléfono{" "}
                                {sortConfig.key === "phone" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("workedHours")}
                                className="sortable"
                              >
                                Horas{" "}
                                {sortConfig.key === "workedHours" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() =>
                                  handleSort("totalCompletedDeliveries")
                                }
                                className="sortable"
                              >
                                Completadas{" "}
                                {sortConfig.key ===
                                  "totalCompletedDeliveries" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("totalAssigned")}
                                className="sortable"
                              >
                                Asignadas{" "}
                                {sortConfig.key === "totalAssigned" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("totalReassigned")}
                                className="sortable"
                              >
                                Reasignadas{" "}
                                {sortConfig.key === "totalReassigned" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() =>
                                  handleSort("totalCancelledDeliveries")
                                }
                                className="sortable"
                              >
                                Canceladas{" "}
                                {sortConfig.key ===
                                  "totalCancelledDeliveries" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() =>
                                  handleSort("totalCancelledNearCustomer")
                                }
                                className="sortable"
                              >
                                Canc. Cliente{" "}
                                {sortConfig.key ===
                                  "totalCancelledNearCustomer" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("utr")}
                                className="sortable"
                              >
                                UTR{" "}
                                {sortConfig.key === "utr" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("efficiency")}
                                className="sortable"
                              >
                                Eficiencia{" "}
                                {sortConfig.key === "efficiency" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() =>
                                  handleSort("totalStackedDeliveries")
                                }
                                className="sortable"
                              >
                                Apiladas{" "}
                                {sortConfig.key ===
                                  "totalStackedDeliveries" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() =>
                                  handleSort("totalStackedIntravendor")
                                }
                                className="sortable"
                              >
                                Intra{" "}
                                {sortConfig.key ===
                                  "totalStackedIntravendor" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() =>
                                  handleSort("totalStackedIntervendor")
                                }
                                className="sortable"
                              >
                                Inter{" "}
                                {sortConfig.key ===
                                  "totalStackedIntervendor" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("drivenDistanceKm")}
                                className="sortable"
                              >
                                Dist (km){" "}
                                {sortConfig.key === "drivenDistanceKm" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("totalWtpMin")}
                                className="sortable"
                              >
                                WTP{" "}
                                {sortConfig.key === "totalWtpMin" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("totalWtdMin")}
                                className="sortable"
                              >
                                WTD{" "}
                                {sortConfig.key === "totalWtdMin" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("bookedShifts")}
                                className="sortable"
                              >
                                T. Reserv{" "}
                                {sortConfig.key === "bookedShifts" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("unbookedShifts")}
                                className="sortable"
                              >
                                T. No Res{" "}
                                {sortConfig.key === "unbookedShifts" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("balanceEod")}
                                className="sortable"
                              >
                                Balance{" "}
                                {sortConfig.key === "balanceEod" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("totalCdt")}
                                className="sortable"
                              >
                                CDT Total{" "}
                                {sortConfig.key === "totalCdt" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("avgCdt")}
                                className="sortable"
                              >
                                CDT Avg{" "}
                                {sortConfig.key === "avgCdt" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("pdSpeedKmh")}
                                className="sortable"
                              >
                                Vel. (km/h){" "}
                                {sortConfig.key === "pdSpeedKmh" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                              <th
                                onClick={() => handleSort("tips")}
                                className="sortable"
                              >
                                Propinas{" "}
                                {sortConfig.key === "tips" && (
                                  <span className="sort-arrow">
                                    {sortConfig.direction === "asc"
                                      ? "▲"
                                      : sortConfig.direction === "desc"
                                      ? "▼"
                                      : ""}
                                  </span>
                                )}
                              </th>
                            </>
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {sortData(totalMetricsData.content, true).map(
                          (rider, index) => (
                            <tr key={index}>
                              {totalMode === "weekly" ? (
                                <>
                                  <td className="rider-id">{rider.riderId}</td>
                                  <td className="week-cell">{rider.week}</td>
                                  <td>{rider.city}</td>
                                  <td>
                                    <span className="vehicle-badge-small">
                                      {rider.vehicle}
                                    </span>
                                  </td>
                                  <td>{rider.phone || "-"}</td>
                                  <td className="metric-highlight">
                                    {formatValue(rider.workedHours, "hours")}
                                  </td>
                                  <td className="success">
                                    {rider.totalCompletedDeliveries}
                                  </td>
                                  <td>{rider.totalAssigned}</td>
                                  <td>{rider.totalReassigned}</td>
                                  <td className="danger">
                                    {rider.totalCancelledDeliveries}
                                  </td>
                                  <td>{rider.totalCancelledNearCustomer}</td>
                                  <td>{formatValue(rider.utr, "decimal")}</td>
                                  <td className="metric-highlight">
                                    {formatValue(
                                      rider.efficiency,
                                      "percentage"
                                    )}
                                  </td>
                                  <td>{rider.totalStackedDeliveries}</td>
                                  <td>{rider.totalStackedIntravendor}</td>
                                  <td>{rider.totalStackedIntervendor}</td>
                                  <td>
                                    {formatValue(
                                      rider.drivenDistanceKm,
                                      "decimal"
                                    )}
                                  </td>
                                  <td>
                                    {formatValue(rider.totalWtpMin, "decimal")}
                                  </td>
                                  <td>
                                    {formatValue(rider.totalWtdMin, "decimal")}
                                  </td>
                                  <td>{rider.bookedShifts}</td>
                                  <td>{rider.unbookedShifts}</td>
                                  <td className="balance">
                                    {rider.balanceEod
                                      ? parseFloat(rider.balanceEod).toFixed(2)
                                      : "-"}
                                  </td>
                                  <td>
                                    {formatValue(rider.totalCdt, "decimal")}
                                  </td>
                                  <td>
                                    {formatValue(rider.avgCdt, "decimal")}
                                  </td>
                                  <td>
                                    {formatValue(rider.pdSpeedKmh, "decimal")}
                                  </td>
                                  <td className="success">
                                    {formatValue(rider.tips, "currency")}
                                  </td>
                                </>
                              ) : (
                                <>
                                  <td className="rider-id">{rider.riderId}</td>
                                  <td>{rider.city}</td>
                                  <td>
                                    <span className="vehicle-badge-small">
                                      {rider.vehicle}
                                    </span>
                                  </td>
                                  <td>{rider.phone || "-"}</td>
                                  <td className="metric-highlight">
                                    {formatValue(rider.workedHours, "hours")}
                                  </td>
                                  <td className="success">
                                    {rider.totalCompletedDeliveries}
                                  </td>
                                  <td>{rider.totalAssigned}</td>
                                  <td>{rider.totalReassigned}</td>
                                  <td className="danger">
                                    {rider.totalCancelledDeliveries ||
                                      rider.totalCancelledDeliveriesNearCustomer}
                                  </td>
                                  <td>
                                    {rider.totalCancelledDeliveriesNearCustomer ||
                                      rider.totalCancelledNearCustomer}
                                  </td>
                                  <td>{formatValue(rider.utr, "decimal")}</td>
                                  <td className="metric-highlight">
                                    {formatValue(
                                      rider.efficiency,
                                      "percentage"
                                    )}
                                  </td>
                                  <td>
                                    {rider.totalStackedDeliveries ||
                                      rider.totalStackedDeliveriesIntravendor}
                                  </td>
                                  <td>
                                    {rider.totalStackedDeliveriesIntravendor ||
                                      rider.totalStackedIntravendor}
                                  </td>
                                  <td>
                                    {rider.totalStackedDeliveriesIntervendor ||
                                      rider.totalStackedIntervendor}
                                  </td>
                                  <td>
                                    {formatValue(
                                      rider.drivenDistanceGoogle ||
                                        rider.drivenDistanceKm,
                                      "decimal"
                                    )}
                                  </td>
                                  <td>
                                    {formatValue(
                                      rider.totalWTP || rider.totalWtpMin,
                                      "decimal"
                                    )}
                                  </td>
                                  <td>
                                    {formatValue(
                                      rider.totalWTD || rider.totalWtdMin,
                                      "decimal"
                                    )}
                                  </td>
                                  <td>{rider.bookedShifts}</td>
                                  <td>{rider.unbookedShifts}</td>
                                  <td className="balance">
                                    {rider.balanceEod
                                      ? parseFloat(rider.balanceEod).toFixed(2)
                                      : "-"}
                                  </td>
                                  <td>
                                    {formatValue(
                                      rider.totalCDT || rider.totalCdt,
                                      "decimal"
                                    )}
                                  </td>
                                  <td>
                                    {formatValue(
                                      rider.avgCDT || rider.avgCdt,
                                      "decimal"
                                    )}
                                  </td>
                                  <td>
                                    {formatValue(
                                      rider.pdSpeed || rider.pdSpeedKmh,
                                      "decimal"
                                    )}
                                  </td>
                                  <td className="success">
                                    {formatValue(rider.tips, "currency")}
                                  </td>
                                </>
                              )}
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                  {/* Paginación */}
                  {(() => {
                    const pageInfo = filteredPageInfo;
                    return (
                      pageInfo.totalPages > 1 && (
                        <div className="pagination">
                          <button
                            onClick={() => {
                              setTotalCurrentPage(totalCurrentPage - 1);
                            }}
                            disabled={totalCurrentPage === 0}
                          >
                            ← Anterior
                          </button>
                          <span>
                            Página {totalCurrentPage + 1} de{" "}
                            {pageInfo.totalPages}
                          </span>
                          <button
                            onClick={() => {
                              setTotalCurrentPage(totalCurrentPage + 1);
                            }}
                            disabled={
                              totalCurrentPage >= pageInfo.totalPages - 1
                            }
                          >
                            Siguiente →
                          </button>
                        </div>
                      )
                    );
                  })()}
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <DownloadIndicator
        isDownloading={isDownloading}
        progress={downloadProgress}
      />
    </>
  );
};

export default Metrics;
