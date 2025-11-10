// useMetricsDownload.js
import { useState } from "react";
import { getJWT, getTenantId } from "../../../utils/auth";

/**
 * Hook para descargar métricas en formato CSV
 * Obtiene TODOS los datos paginados automáticamente
 */
export const useMetricsDownload = (apiUrl) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState({
    current: 0,
    total: 0,
    status: "",
  });

  // Helper function to get auth headers
  const getAuthHeaders = () => {
    const jwt = getJWT();
    const tenantId = getTenantId();
    return {
      'Authorization': `Bearer ${jwt}`,
      'X-Tenant-Id': tenantId?.toString() || '',
    };
  };

  /**
   * Descarga métricas diarias de un rango de fechas (TODOS los riders)
   */
  /**
   * Descarga métricas diarias de un rango de fechas (TODOS los riders)
   */
  const downloadDailyMetrics = async (
    startDate,
    endDate,
    selectedCities = []
  ) => {
    setIsDownloading(true);
    setDownloadProgress({
      current: 0,
      total: 100,
      status: "Preparando descarga...",
    });

    try {
      // Pequeña pausa para mostrar el 0%
      await new Promise((resolve) => setTimeout(resolve, 200));

      // Paso 1: Obtener TODOS los datos paginados CON PROGRESO
      setDownloadProgress({
        current: 10,
        total: 100,
        status: "Obteniendo datos...",
      });

      let allData = [];
      let page = 0;
      let hasMore = true;
      const maxPages = 50;

      while (hasMore && page < maxPages) {
        const response = await fetch(
          `${apiUrl}/metrics/daily/date-range?startDate=${startDate}&endDate=${endDate}&page=${page}&size=100`,
          {
            headers: getAuthHeaders()
          }
        );

        if (!response.ok) {
          throw new Error("Error al obtener los datos");
        }

        const data = await response.json();
        const content = data.content || data;

        if (Array.isArray(content) && content.length > 0) {
          allData = [...allData, ...content];
          hasMore = !data.last;
          page++;

          // ACTUALIZAR PROGRESO: 10% a 70% según páginas descargadas
          const downloadProgress = 10 + Math.floor((page / maxPages) * 60);
          setDownloadProgress({
            current: downloadProgress,
            total: 100,
            status: `Descargando página ${page}...`,
          });
        } else {
          hasMore = false;
        }
      }

      let metrics = allData;

      // FILTRAR POR CIUDADES SI HAY FILTRO ACTIVO
      if (selectedCities.length > 0) {
        metrics = allData.filter((rider) =>
          selectedCities.includes(rider.city)
        );
      }

      if (!metrics || metrics.length === 0) {
        throw new Error("No hay datos disponibles para el rango seleccionado");
      }

      // Paso 2: Convertir a CSV
      setDownloadProgress({
        current: 80,
        total: 100,
        status: `Procesando ${metrics.length} riders...`,
      });
      await new Promise((resolve) => setTimeout(resolve, 300));

      const csvContent = convertDailyToCSV(metrics, startDate, endDate);

      // Paso 3: Descargar
      setDownloadProgress({
        current: 95,
        total: 100,
        status: "Generando archivo...",
      });
      await new Promise((resolve) => setTimeout(resolve, 200));

      const filename =
        selectedCities.length > 0
          ? `metricas_diarias_${startDate}_${endDate}_${selectedCities.join(
              "_"
            )}.csv`
          : `metricas_diarias_${startDate}_${endDate}.csv`;

      downloadCSV(csvContent, filename);

      setDownloadProgress({
        current: 100,
        total: 100,
        status: "✅ Descarga completada",
      });

      setTimeout(() => {
        setIsDownloading(false);
        setDownloadProgress({ current: 0, total: 0, status: "" });
      }, 2000);

      return true;
    } catch (error) {
      console.error("Error descargando métricas diarias:", error);
      setDownloadProgress({
        current: 0,
        total: 0,
        status: `❌ Error: ${error.message}`,
      });

      setTimeout(() => {
        setIsDownloading(false);
        setDownloadProgress({ current: 0, total: 0, status: "" });
      }, 3000);

      return false;
    }
  };

  /**
   * Descarga métricas semanales de una semana específica (TODOS los riders)
   */
  const downloadWeeklyMetrics = async (week, selectedCities = []) => {
    setIsDownloading(true);
    setDownloadProgress({
      current: 0,
      total: 100,
      status: "Preparando descarga...",
    });

    try {
      // Pequeña pausa para mostrar el 0%
      await new Promise((resolve) => setTimeout(resolve, 200));

      // Paso 1: Obtener TODOS los datos paginados CON PROGRESO
      setDownloadProgress({
        current: 10,
        total: 100,
        status: "Obteniendo datos semanales...",
      });

      let allData = [];
      let page = 0;
      let hasMore = true;
      const maxPages = 50;

      while (hasMore && page < maxPages) {
        const response = await fetch(
          `${apiUrl}/metrics/weekly/week/${week}?page=${page}&size=100`,
          {
            headers: getAuthHeaders()
          }
        );

        if (!response.ok) {
          throw new Error("Error al obtener los datos");
        }

        const data = await response.json();
        const content = data.content || data;

        if (Array.isArray(content) && content.length > 0) {
          allData = [...allData, ...content];
          hasMore = !data.last;
          page++;

          // ACTUALIZAR PROGRESO: 10% a 70% según páginas descargadas
          const downloadProgress = 10 + Math.floor((page / maxPages) * 60);
          setDownloadProgress({
            current: downloadProgress,
            total: 100,
            status: `Descargando página ${page}...`,
          });
        } else {
          hasMore = false;
        }
      }

      let metrics = allData;

      // FILTRAR POR CIUDADES SI HAY FILTRO ACTIVO
      if (selectedCities.length > 0) {
        metrics = allData.filter((rider) =>
          selectedCities.includes(rider.city)
        );
      }

      if (!metrics || metrics.length === 0) {
        throw new Error("No hay datos semanales disponibles");
      }

      // Paso 2: Convertir a CSV
      setDownloadProgress({
        current: 80,
        total: 100,
        status: `Procesando ${metrics.length} riders...`,
      });
      await new Promise((resolve) => setTimeout(resolve, 300));

      const csvContent = convertWeeklyToCSV(metrics);

      // Paso 3: Descargar
      setDownloadProgress({
        current: 95,
        total: 100,
        status: "Generando archivo...",
      });
      await new Promise((resolve) => setTimeout(resolve, 200));

      const filename =
        selectedCities.length > 0
          ? `metricas_semanales_${week}_${selectedCities.join("_")}.csv`
          : `metricas_semanales_${week}.csv`;

      downloadCSV(csvContent, filename);

      setDownloadProgress({
        current: 100,
        total: 100,
        status: "✅ Descarga completada",
      });

      setTimeout(() => {
        setIsDownloading(false);
        setDownloadProgress({ current: 0, total: 0, status: "" });
      }, 2000);

      return true;
    } catch (error) {
      console.error("Error descargando métricas semanales:", error);
      setDownloadProgress({
        current: 0,
        total: 0,
        status: `❌ Error: ${error.message}`,
      });

      setTimeout(() => {
        setIsDownloading(false);
        setDownloadProgress({ current: 0, total: 0, status: "" });
      }, 3000);

      return false;
    }
  };
  /**
   * Convierte métricas diarias a formato CSV
   */
  const convertDailyToCSV = (metrics, startDate, endDate) => {
    const headers = [
      "Start Date",
      "End Date",
      "City",
      "Vehicle",
      "Phone",
      "Rider ID",
      "Worked Hours",
      "Total Completed Deliveries",
      "Total Assigned",
      "Total Reassigned",
      "Total Cancelled Deliveries",
      "Total Cancelled Deliveries Near Customer",
      "UTR",
      "Efficiency",
      "Total Stacked Deliveries",
      "Total Stacked Deliveries - Intravendor",
      "Total Stacked Deliveries - Intervendor",
      "Driven Distance - Google (km)",
      "Total WTP (in min)",
      "Total WTD (in min)",
      "Booked Shifts",
      "Unbooked Shifts",
      "Balance at EoD",
      "Total CDT",
      "AVG CDT",
      "PD Speed (km/h)",
      "Tips",
    ];

    const rows = metrics.map((metric) => [
      startDate,
      endDate,
      metric.city || "",
      metric.vehicle || "",
      metric.phone || "-",
      metric.riderId || 0,
      metric.workedHours || 0,
      metric.totalCompletedDeliveries || 0,
      metric.totalAssigned || 0,
      metric.totalReassigned || 0,
      metric.totalCancelledDeliveries || 0,
      metric.totalCancelledDeliveriesNearCustomer || 0,
      metric.utr || 0,
      metric.efficiency || 0,
      metric.totalStackedDeliveries || 0,
      metric.totalStackedDeliveriesIntravendor || 0,
      metric.totalStackedDeliveriesIntervendor || 0,
      metric.drivenDistanceGoogle || 0,
      metric.totalWTP || 0,
      metric.totalWTD || 0,
      metric.bookedShifts || 0,
      metric.unbookedShifts || 0,
      metric.balanceEod || "-",
      metric.totalCDT || 0,
      metric.avgCDT || 0,
      metric.pdSpeed || 0,
      metric.tips || 0,
    ]);

    return [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");
  };

  /**
   * Convierte métricas semanales a formato CSV
   */
  const convertWeeklyToCSV = (metrics) => {
    const headers = [
      "Week",
      "City",
      "Vehicle",
      "Phone",
      "Rider ID",
      "Worked Hours",
      "Total Completed Deliveries",
      "Total Assigned",
      "Total Reassigned",
      "Total Cancelled Deliveries",
      "Total Cancelled Deliveries Near Customer",
      "UTR",
      "Efficiency",
      "Total Stacked Deliveries",
      "Total Stacked Deliveries - Intravendor",
      "Total Stacked Deliveries - Intervendor",
      "Driven Distance - Google (km)",
      "Total WTP (in min)",
      "Total WTD (in min)",
      "Booked Shifts",
      "Unbooked Shifts",
      "Balance at EoD",
      "Total CDT",
      "AVG CDT",
      "PD Speed (km/h)",
      "Tips",
    ];

    const formatValue = (value) => {
      if (value === null || value === undefined || value === "") return "";
      if (typeof value === "number") return value;
      return value;
    };

    const rows = metrics.map((metric) => [
      metric.week || "",
      metric.city || "",
      metric.vehicle || "",
      metric.phone || "-",
      metric.riderId || "",
      formatValue(metric.workedHours),
      metric.totalCompletedDeliveries || 0,
      metric.totalAssigned || 0,
      metric.totalReassigned || 0,
      metric.totalCancelledDeliveries || 0,
      metric.totalCancelledNearCustomer || 0,
      formatValue(metric.utr),
      formatValue(metric.efficiency),
      metric.totalStackedDeliveries || 0,
      metric.totalStackedIntravendor || 0,
      metric.totalStackedIntervendor || 0,
      formatValue(metric.drivenDistanceKm),
      formatValue(metric.totalWtpMin),
      formatValue(metric.totalWtdMin),
      metric.bookedShifts || 0,
      metric.unbookedShifts || 0,
      metric.balanceEod || "-",
      formatValue(metric.totalCdt),
      formatValue(metric.avgCdt),
      formatValue(metric.pdSpeedKmh),
      formatValue(metric.tips),
    ]);

    return [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");
  };

  /**
   * Descarga el contenido CSV como archivo
   */
  const downloadCSV = (csvContent, filename) => {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return {
    downloadDailyMetrics,
    downloadWeeklyMetrics,
    isDownloading,
    downloadProgress,
  };
};

export default useMetricsDownload;
