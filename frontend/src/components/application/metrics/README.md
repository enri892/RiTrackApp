# Módulo de Métricas - Documentación

## 📋 Descripción

Módulo refactorizado para análisis de métricas de riders. Completamente modular, mantenible y escalable.

## 🏗️ Arquitectura

```
metrics/
├── Metrics/
│   ├── Metrics.jsx (original - deprecated)
│   ├── MetricsRefactored.jsx (nueva versión)
│   └── Metrics.css
├── components/
│   ├── tabs/
│   │   ├── SpecificRiderTab.jsx
│   │   └── TotalRidersTab.jsx
│   ├── tables/
│   │   ├── TotalMetricsTable.jsx
│   │   └── SpecificMetricsTable.jsx
│   ├── forms/
│   │   ├── SpecificRiderForm.jsx
│   │   └── TotalRidersForm.jsx
│   ├── cards/
│   │   └── SummaryCards.jsx
│   └── shared/
│       ├── MetricsPagination.jsx
│       ├── MetricsLoading.jsx
│       ├── MetricsError.jsx
│       └── CityMultiSelect.jsx
├── hooks/
│   ├── useMetricsData.js
│   ├── useMetricsSort.js
│   ├── useMetricsFilter.js
│   ├── useMetricsPagination.js
│   └── useMetricsForms.js
├── utils/
│   ├── metricsConstants.js
│   ├── metricsFormatters.js
│   └── metricsUtils.js
├── index.js
└── README.md
```

## 🚀 Uso

### Importar el componente refactorizado

```jsx
import { Metrics } from './components/application/metrics';

function App() {
  return (
    <Metrics
      isOpen={isModalOpen}
      onClose={handleClose}
      apiUrl="http://localhost:8080/api/v1"
    />
  );
}
```

### Usar hooks individualmente

```jsx
import { useMetricsData, useMetricsSort } from './components/application/metrics';

function MyComponent() {
  const { loading, metricsData, fetchTotalDailyMetrics } = useMetricsData(apiUrl);
  const { sortConfig, handleSort, sortData } = useMetricsSort();

  // Tu lógica aquí
}
```

## 📦 Componentes Principales

### MetricsRefactored
Componente principal que gestiona el modal y los tabs.

**Props:**
- `isOpen` (boolean): Estado del modal
- `onClose` (function): Callback para cerrar
- `apiUrl` (string): URL base de la API

### SpecificRiderTab
Tab para métricas de un rider específico.

**Features:**
- Búsqueda por ID y rango de fechas
- Vista diaria detallada
- Sumatorio de período
- Paginación

### TotalRidersTab
Tab para métricas de todos los riders.

**Features:**
- Modo diario y semanal
- Filtrado por ciudades
- Ordenamiento por columnas
- Paginación
- Descarga CSV

## 🔧 Hooks Personalizados

### useMetricsData
Gestiona la carga de datos desde la API.

**Returns:**
- `loading`: Estado de carga
- `error`: Error actual
- `metricsData`: Datos de métricas (paginados)
- `allData`: Todos los datos (sin paginar)
- `summaryData`: Datos de sumatorio
- `fetchSpecificDailyMetrics()`: Función para cargar métricas específicas
- `fetchTotalDailyMetrics()`: Función para cargar métricas diarias
- `fetchTotalWeeklyMetrics()`: Función para cargar métricas semanales
- `fetchSummary()`: Función para cargar sumatorio
- `clearData()`: Limpiar datos
- `clearError()`: Limpiar error

### useMetricsSort
Gestiona el ordenamiento de datos.

**Returns:**
- `sortConfig`: Configuración actual de ordenamiento
- `handleSort(key)`: Función para cambiar ordenamiento
- `sortData(data)`: Función para ordenar datos
- `resetSort()`: Reset ordenamiento

### useMetricsFilter
Gestiona el filtrado por ciudades.

**Returns:**
- `selectedCities`: Ciudades seleccionadas
- `toggleCity(cityCode)`: Toggle de ciudad individual
- `toggleAllCities()`: Toggle de todas las ciudades
- `filterByCities(data)`: Función para filtrar datos
- `resetCityFilters()`: Reset filtros
- `isDropdownOpen`: Estado del dropdown
- `toggleDropdown()`: Toggle dropdown
- `closeDropdown()`: Cerrar dropdown

### useMetricsPagination
Gestiona la paginación de resultados.

**Returns:**
- `currentPage`: Página actual
- `getPaginationInfo(data)`: Información de paginación
- `paginateData(data)`: Función para paginar datos
- `nextPage()`: Ir a siguiente página
- `previousPage()`: Ir a página anterior
- `goToPage(page)`: Ir a página específica
- `resetPage()`: Reset a página 1

### useMetricsForms
Gestiona los formularios de búsqueda.

**Returns:**
- `specificFormData`: Datos del formulario específico
- `totalFormData`: Datos del formulario total
- `mode`: Modo actual (daily/weekly)
- `updateSpecificForm(field, value)`: Actualizar campo específico
- `updateTotalForm(field, value)`: Actualizar campo total
- `handleSpecificInputChange(e)`: Handler para inputs específico
- `handleTotalInputChange(e)`: Handler para inputs total
- `resetSpecificForm()`: Reset formulario específico
- `resetTotalForm()`: Reset formulario total
- `changeMode(mode)`: Cambiar modo
- `validateSpecificForm()`: Validar formulario específico
- `validateTotalForm()`: Validar formulario total

## 🎨 Componentes Reutilizables

### MetricsPagination
Componente de paginación.

**Props:**
- `currentPage` (number)
- `totalPages` (number)
- `onPrevious` (function)
- `onNext` (function)
- `disabled` (boolean)

### MetricsLoading
Componente de loading con spinner.

**Props:**
- `message` (string): Mensaje a mostrar

### MetricsError
Componente para mostrar errores.

**Props:**
- `error` (string): Mensaje de error
- `onRetry` (function): Callback para reintentar
- `onDismiss` (function): Callback para cerrar

### CityMultiSelect
Selector múltiple de ciudades.

**Props:**
- `cities` (array): Array de ciudades
- `selectedCities` (array): Ciudades seleccionadas
- `onToggleCity` (function)
- `onToggleAll` (function)
- `isOpen` (boolean)
- `onToggle` (function)
- `onClose` (function)

### TotalMetricsTable
Tabla para métricas totales.

**Props:**
- `data` (array): Datos a mostrar
- `mode` (string): 'daily' o 'weekly'
- `sortConfig` (object)
- `onSort` (function)

### SpecificMetricsTable
Tabla para métricas específicas con diseño de dos filas.

**Props:**
- `data` (array): Datos a mostrar

### SummaryCards
Tarjetas de resumen para métricas.

**Props:**
- `summaryData` (object): Datos de sumatorio

## 🛠️ Utilidades

### metricsConstants.js
Constantes y configuraciones:
- `METRIC_MODES`: Modos de métricas
- `TABS`: Tabs disponibles
- `PAGE_SIZE`: Tamaño de página
- `DAILY_COLUMNS`: Columnas para modo diario
- `WEEKLY_COLUMNS`: Columnas para modo semanal
- `STORAGE_KEYS`: Keys de localStorage
- `SORT_DIRECTIONS`: Direcciones de ordenamiento

### metricsFormatters.js
Funciones de formateo:
- `formatValue(value, type)`: Formatea valores
- `formatDate(dateString)`: Formatea fechas
- `formatWeekday(dateString)`: Formatea día de la semana
- `getFormattedCellValue(row, column)`: Obtiene valor formateado de celda

### metricsUtils.js
Utilidades varias:
- `saveFiltersToStorage(filters)`: Guarda filtros en localStorage
- `loadFiltersFromStorage()`: Carga filtros desde localStorage
- `saveFavoritesToStorage(favorites)`: Guarda favoritos
- `loadFavoritesFromStorage()`: Carga favoritos
- `toggleFavorite(riderId)`: Toggle favorito
- `isFavorite(riderId)`: Verifica si es favorito
- `generateExportFilename(prefix, mode, dates)`: Genera nombre de archivo
- `validateMetricsForm(formData, mode)`: Valida formularios
- `calculateAggregateStats(metrics)`: Calcula estadísticas agregadas
- `debounce(func, wait)`: Debounce function
- `compareValues(a, b, key)`: Compara valores para ordenamiento

## ✨ Mejoras Implementadas

### Performance
- ✅ React.memo en componentes hijos
- ✅ useCallback para funciones que se pasan como props
- ✅ useMemo para cálculos costosos
- ✅ Carga eficiente de todas las páginas

### UX/UI
- ✅ Loading indicators con spinners
- ✅ Gestión de errores mejorada
- ✅ Paginación optimizada
- ✅ Ordenamiento de columnas
- ✅ Filtrado por ciudades
- ✅ Descarga CSV

### Código
- ✅ Separación de responsabilidades
- ✅ Hooks personalizados reutilizables
- ✅ Componentes modulares
- ✅ Utilidades centralizadas
- ✅ Constantes organizadas
- ✅ Documentación completa (JSDoc)

## 🔄 Migración desde la versión anterior

### Antes (Metrics.jsx original - 2115 líneas)
```jsx
import { Metrics } from './components/application/metrics/Metrics/Metrics';
```

### Después (MetricsRefactored.jsx - modular)
```jsx
import { Metrics } from './components/application/metrics';
```

La API es idéntica, por lo que no requiere cambios en el código que usa el componente.

## 📝 Notas de Desarrollo

- El componente original se mantiene como `Metrics.jsx` para referencia
- La nueva versión se exporta por defecto en `index.js`
- Todos los hooks y utilidades son exportados para reutilización
- Los estilos CSS se mantienen sin cambios

## 🐛 Debugging

Para debug, puedes importar el hook `useMetricsData` y monitorear el estado:

```jsx
import { useMetricsData } from './components/application/metrics';

const { loading, error, metricsData } = useMetricsData(apiUrl);

console.log('Loading:', loading);
console.log('Error:', error);
console.log('Data:', metricsData);
```

## 📄 Licencia

Este código es parte del proyecto RITRACK2 - HargosAppWeb.
