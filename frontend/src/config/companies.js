// src/config/companies.js
/**
 * ⛔ DEPRECATED - DO NOT USE FOR NEW CODE ⛔
 *
 * 🚨 ESTE ARCHIVO ESTÁ COMPLETAMENTE DEPRECADO 🚨
 *
 * Este archivo contiene configuraciones HARDCODEADAS de empresas específicas
 * (arendel, entregalia, lapalma) que NO deben usarse en un sistema MULTI-TENANT.
 *
 * ❌ PROBLEMAS CON ESTE ARCHIVO:
 * - Hardcodea nombres de empresas específicas (Arendel, Entregalia, La Palma)
 * - No es escalable para múltiples tenants
 * - Viola la arquitectura multi-tenant del sistema
 * - Requiere modificar código para cada nuevo cliente
 *
 * ✅ NUEVA ARQUITECTURA MULTI-TENANT:
 * - Las ciudades se obtienen dinámicamente desde el backend por tenant
 * - Configuración de ciudades: src/utils/glovoCities.js
 * - Servicio de tenant: src/services/tenantService.js
 * - Hook de ciudades: src/hooks/useTenantCities.js
 *
 * ✅ MIGRACIONES COMPLETADAS:
 * - getCities(company) → getTenantActiveCities() de glovoCities.js
 * - getDefaultCenter(company) → getDefaultCenterForCities() de glovoCities.js
 * - getFilterCities(company) → useTenantCities() hook
 * - Map.jsx → 100% dinámico, no usa companies.js
 * - Metrics.jsx → Migrado a useTenantCities()
 *
 * ⚠️ FUNCIONES LEGACY (mantener solo para compatibilidad):
 * - getApiConfig(company) → Reemplazar con import.meta.env.VITE_API_URL
 * - getStartingPointIds(company) → Migrar a backend/tenant configuration
 *
 * 🔥 TODO: ELIMINAR ESTE ARCHIVO COMPLETAMENTE
 * Una vez que getApiConfig y getStartingPointIds estén migrados, este archivo
 * debe ser ELIMINADO del proyecto.
 */

console.warn(
  '⛔ DEPRECATED: companies.js está deprecado. Usa useTenantCities() para ciudades dinámicas por tenant.'
);

import BarcelonaGEOJSON from "/Barcelona/BCN.geo.json?url";
import IncaGEOJSON from "/Barcelona/INC.geo.json?url";
import PalmaGEOJSON from "/Barcelona/PAL.geo.json?url";

import GetafeLeganesGEOJSON from "/Madrid/GE-LE.geo.json?url";
import MaspalomaGEOJSON from "/Madrid/MPL.geo.json?url";
import RivasArgandaGEOJSON from "/Madrid/RV-AR.geo.json?url";
import MadridGEOJSON from "/Madrid/MAD.geo.json?url";
import TeldeGEOJSON from "/Madrid/TEL.geo.json?url";
import VillanuevaBruneteGEOJSON from "/Madrid/VL-BR.geo.json?url";
import ToledoGEOJSON from "/Madrid/TLD.geo.json?url";
import PueroricoMoganGEOJSON from "/Madrid/PR-MG.geo.json?url";
import ArucasGEOJSON from "/Madrid/ARU.geo.json?url";
import VecindarioGEOJSON from "/Madrid/VEC.geo.json?url";

const COMPANY_CONFIG = {
  arendel: {
    cities: [
      {
        id: 902,
        name: "Madrid Capital",
        code: "MAD",
        coords: [40.4168, -3.7038],
        zoom: 11,
        geojson: MadridGEOJSON,
      },
      {
        id: 882,
        name: "Getafe-Leganés",
        code: "GE-LE",
        coords: [40.3167, -3.7492],
        zoom: 12,
        geojson: GetafeLeganesGEOJSON,
      },
      {
        id: 1006,
        name: "Toledo",
        code: "TLD",
        coords: [39.8628, -4.0273],
        zoom: 13,
        geojson: ToledoGEOJSON,
      },
      {
        id: 1014,
        name: "Rivas-Arganda",
        code: "RV-AR",
        coords: [40.35, -3.5167],
        zoom: 12,
        geojson: RivasArgandaGEOJSON,
      },
      {
        id: 734,
        name: "Villanueva-Brunete",
        code: "VL-BR",
        coords: [40.45, -3.9167],
        zoom: 12,
        geojson: VillanuevaBruneteGEOJSON,
      },
      {
        id: 749,
        name: "Telde",
        code: "TEL",
        coords: [27.9969, -15.4117],
        zoom: 13,
        geojson: TeldeGEOJSON,
      },
      {
        id: 992,
        name: "Maspalomas",
        code: "MPL",
        coords: [27.7444, -15.5867],
        zoom: 13,
        geojson: MaspalomaGEOJSON,
      },
      {
        id: 1026,
        name: "Arucas",
        code: "ARU",
        coords: [28.1206, -15.5269],
        zoom: 13,
        geojson: ArucasGEOJSON,
      },
      {
        id: 994,
        name: "Puerto Rico-Mogán",
        code: "PR-MG",
        coords: [27.7544, -15.7075],
        zoom: 12,
        geojson: PueroricoMoganGEOJSON,
      },
      {
        id: 739,
        name: "Vecindario",
        code: "VEC",
        coords: [27.8536, -15.4378],
        zoom: 13,
        geojson: VecindarioGEOJSON,
      },
    ],
    api: {
      base:
        import.meta.env.VITE_ARENDEL_API_URL || "http://localhost:8080/api/v1",
      ws:
        import.meta.env.VITE_ARENDEL_WS_URL ||
        "ws://localhost:8080/ws/rider-locations-native",
    },
    filterCities: [
      { id: 902, name: "Madrid Capital", code: "MAD" },
      { id: 882, name: "Getafe-Leganés", code: "SOM" },
      { id: 1006, name: "Toledo", code: "TLD" },
      { id: 1014, name: "Rivas-Arganda", code: "RAR" },
      { id: 734, name: "Villanueva-Brunete", code: "BRU" },
      { id: 749, name: "Telde", code: "TEL" },
      { id: 992, name: "Maspalomas", code: "MSP" },
      { id: 1026, name: "Arucas", code: "ARU" },
      { id: 994, name: "Puerto Rico-Mogán", code: "PRM" },
      { id: 739, name: "Vecindario", code: "VEC" },
    ],
    startingPointIds: [
      { id: 331, name: "Madrid", city_id: 902 },
      { id: 600, name: "Mad_3324", city_id: 902 },
      { id: 601, name: "Mad_3325", city_id: 902 },
      { id: 602, name: "Mad_3326", city_id: 902 },
      { id: 603, name: "Mad_3327", city_id: 902 },
      { id: 604, name: "Mad_3331", city_id: 902 },
      { id: 605, name: "Mad_3339", city_id: 902 },
      { id: 606, name: "Mad_3348", city_id: 902 },
      { id: 607, name: "Mad_3435", city_id: 902 },
      { id: 608, name: "Mad_3453", city_id: 902 },
      { id: 976, name: "Madf11", city_id: 902 },
      { id: 977, name: "Madf2", city_id: 902 },
      { id: 978, name: "Madf3", city_id: 902 },
      { id: 983, name: "Madf10", city_id: 902 },
      { id: 985, name: "Madf8", city_id: 902 },
      { id: 990, name: "Madf4", city_id: 902 },

      { id: 331, name: "Madrid", city_id: 402 },
      { id: 600, name: "Mad_3324", city_id: 402 },
      { id: 601, name: "Mad_3325", city_id: 402 },
      { id: 602, name: "Mad_3326", city_id: 402 },
      { id: 603, name: "Mad_3327", city_id: 402 },
      { id: 604, name: "Mad_3331", city_id: 402 },
      { id: 605, name: "Mad_3339", city_id: 402 },
      { id: 606, name: "Mad_3348", city_id: 402 },
      { id: 607, name: "Mad_3435", city_id: 402 },
      { id: 608, name: "Mad_3453", city_id: 402 },
      { id: 976, name: "Madf11", city_id: 402 },
      { id: 977, name: "Madf2", city_id: 402 },
      { id: 978, name: "Madf3", city_id: 402 },
      { id: 983, name: "Madf10", city_id: 402 },
      { id: 985, name: "Madf8", city_id: 402 },
      { id: 990, name: "Madf4", city_id: 402 },

      { id: 204, name: "Leganés - getafe", city_id: 882 },
      { id: 894, name: "Som_3348", city_id: 882 },
      { id: 895, name: "Som_3435", city_id: 882 },
      { id: 896, name: "Som_3453", city_id: 882 },

      { id: 204, name: "Leganés - getafe", city_id: 382 },
      { id: 894, name: "Som_3348", city_id: 382 },
      { id: 895, name: "Som_3435", city_id: 382 },
      { id: 896, name: "Som_3453", city_id: 382 },

      { id: 291, name: "Rivas - arganda", city_id: 1014 },
      { id: 824, name: "Rar_3339", city_id: 1014 },
      { id: 825, name: "Rar_3348", city_id: 1014 },
      { id: 826, name: "Rar_3435", city_id: 1014 },
      { id: 827, name: "Rar_3453", city_id: 1014 },

      { id: 291, name: "Rivas - arganda", city_id: 512 },
      { id: 824, name: "Rar_3339", city_id: 512 },
      { id: 825, name: "Rar_3348", city_id: 512 },
      { id: 826, name: "Rar_3435", city_id: 512 },
      { id: 827, name: "Rar_3453", city_id: 512 },

      { id: 283, name: "Toledo", city_id: 1006 },
      { id: 751, name: "Tld_3348", city_id: 1006 },
      { id: 752, name: "Tld_3435", city_id: 1006 },
      { id: 753, name: "Tld_3453", city_id: 1006 },
      { id: 754, name: "Tld_3546", city_id: 1006 },

      { id: 283, name: "Toledo", city_id: 506 },
      { id: 751, name: "Tld_3348", city_id: 506 },
      { id: 752, name: "Tld_3435", city_id: 506 },
      { id: 753, name: "Tld_3453", city_id: 506 },
      { id: 754, name: "Tld_3546", city_id: 506 },

      { id: 144, name: "Vec_3348", city_id: 739 },
      { id: 716, name: "Vec_3435", city_id: 739 },
      { id: 717, name: "Vec_3453", city_id: 739 },
      { id: 718, name: "Vec_3593", city_id: 739 },
      { id: 999, name: "Vec_3329", city_id: 739 },

      { id: 144, name: "Vec_3348", city_id: 239 },
      { id: 716, name: "Vec_3435", city_id: 239 },
      { id: 717, name: "Vec_3453", city_id: 239 },
      { id: 718, name: "Vec_3593", city_id: 239 },
      { id: 999, name: "Vec_3329", city_id: 239 },

      { id: 139, name: "Bru_3453", city_id: 734 },
      { id: 344, name: "Bru_3348", city_id: 734 },
      { id: 995, name: "Brunete", city_id: 734 },

      { id: 141, name: "Tfn_3370", city_id: 736 },
      { id: 890, name: "Tfn_3326", city_id: 736 },
      { id: 891, name: "Tfn_3329", city_id: 736 },
      { id: 892, name: "Tfn_3435", city_id: 736 },
      { id: 893, name: "Tfn_3453", city_id: 736 },

      { id: 141, name: "Tfn_3370", city_id: 236 },
      { id: 890, name: "Tfn_3326", city_id: 236 },
      { id: 891, name: "Tfn_3329", city_id: 236 },
      { id: 892, name: "Tfn_3435", city_id: 236 },
      { id: 893, name: "Tfn_3453", city_id: 236 },

      { id: 269, name: "Msp_3329", city_id: 992 },
      { id: 950, name: "Msp_3348", city_id: 992 },
      { id: 951, name: "Msp_3435", city_id: 992 },
      { id: 952, name: "Msp_3453", city_id: 992 },
      { id: 953, name: "Msp_3600", city_id: 992 },

      { id: 269, name: "Msp_3329", city_id: 492 },
      { id: 950, name: "Msp_3348", city_id: 492 },
      { id: 951, name: "Msp_3435", city_id: 492 },
      { id: 952, name: "Msp_3453", city_id: 492 },
      { id: 953, name: "Msp_3600", city_id: 492 },

      { id: 271, name: "Prm_3348", city_id: 994 },
      { id: 810, name: "Prm_3435", city_id: 994 },
      { id: 811, name: "Prm_3453", city_id: 994 },
      { id: 812, name: "Prm_3595", city_id: 994 },

      { id: 271, name: "Prm_3348", city_id: 494 },
      { id: 810, name: "Prm_3435", city_id: 494 },
      { id: 811, name: "Prm_3453", city_id: 494 },
      { id: 812, name: "Prm_3595", city_id: 494 },

      { id: 154, name: "Telde", city_id: 749 },
      { id: 757, name: "Tel_3329", city_id: 749 },
      { id: 758, name: "Tel_3348", city_id: 749 },
      { id: 759, name: "Tel_3435", city_id: 749 },
      { id: 760, name: "Tel_3453", city_id: 749 },
      { id: 761, name: "Tel_3588", city_id: 749 },

      { id: 154, name: "Telde", city_id: 249 },
      { id: 757, name: "Tel_3329", city_id: 249 },
      { id: 758, name: "Tel_3348", city_id: 249 },
      { id: 759, name: "Tel_3435", city_id: 249 },
      { id: 760, name: "Tel_3453", city_id: 249 },
      { id: 761, name: "Tel_3588", city_id: 249 },

      { id: 303, name: "Arucas", city_id: 1026 },
      { id: 372, name: "Aru_3329", city_id: 1026 },
      { id: 374, name: "Aru_3348", city_id: 1026 },
      { id: 376, name: "Aru_3435", city_id: 1026 },
      { id: 377, name: "Aru_3453", city_id: 1026 },
      { id: 378, name: "Aru_3594", city_id: 1026 },

      { id: 303, name: "Arucas", city_id: 526 },
      { id: 372, name: "Aru_3329", city_id: 526 },
      { id: 374, name: "Aru_3348", city_id: 526 },
      { id: 376, name: "Aru_3435", city_id: 526 },
      { id: 377, name: "Aru_3453", city_id: 526 },
      { id: 378, name: "Aru_3594", city_id: 526 },
    ],
    defaultContractId: 344,
    defaultCenter: [40.4168, -3.7038],
    theme: {
      primary: "#3b82f6",
      secondary: "#22c55e",
    },
  },
  entregalia: {
    cities: [
      {
        id: 804,
        name: "Barcelona",
        code: "BCN",
        coords: [41.3851, 2.1734],
        zoom: 11,
        geojson: BarcelonaGEOJSON,
      },
      {
        id: 978,
        name: "Inca",
        code: "INC",
        coords: [39.7213, 2.9112],
        zoom: 12,
        geojson: IncaGEOJSON,
      },
      {
        id: 748,
        name: "Ibiza",
        code: "IBZ",
        coords: [38.9067, 1.4206],
        zoom: 12,
        geojson: null,
      },
    ],
    api: {
      base:
        import.meta.env.VITE_ENTREGALIA_API_URL ||
        "http://localhost:8080/api/v1",
      ws:
        import.meta.env.VITE_ENTREGALIA_WS_URL ||
        "ws://localhost:8080/ws/rider-locations-native",
    },
    filterCities: [
      { id: 804, name: "Barcelona", code: "BCN" },
      { id: 978, name: "Inca", code: "INC" },
      { id: 748, name: "Ibiza", code: "IBZ" },
    ],
    startingPointIds: [
      { id: 171, name: "Bcn_3324", city_id: 804 },
      { id: 333, name: "Bcn_3325", city_id: 804 },
      { id: 334, name: "Bcn_3326", city_id: 804 },
      { id: 335, name: "Bcn_3327", city_id: 804 },
      { id: 336, name: "Bcn_3329", city_id: 804 },
      { id: 337, name: "Bcn_3331", city_id: 804 },
      { id: 338, name: "Bcn_3338", city_id: 804 },
      { id: 339, name: "Bcn_3339", city_id: 804 },
      { id: 340, name: "Bcn_3353", city_id: 804 },
      { id: 341, name: "Bcn_3435", city_id: 804 },
      { id: 342, name: "Bcn_3453", city_id: 804 },
      { id: 343, name: "Bcn_3677", city_id: 804 },
      { id: 979, name: "Bcnf2", city_id: 804 },
      { id: 980, name: "Bcnf1", city_id: 804 },
      { id: 981, name: "Bcnf5", city_id: 804 },
      { id: 982, name: "Bcnf4", city_id: 804 },
      { id: 988, name: "Bcnf11", city_id: 804 },
      { id: 994, name: "Barcelona", city_id: 804 },

      { id: 171, name: "Bcn_3324", city_id: 304 },
      { id: 333, name: "Bcn_3325", city_id: 304 },
      { id: 334, name: "Bcn_3326", city_id: 304 },
      { id: 335, name: "Bcn_3327", city_id: 304 },
      { id: 336, name: "Bcn_3329", city_id: 304 },
      { id: 337, name: "Bcn_3331", city_id: 304 },
      { id: 338, name: "Bcn_3338", city_id: 304 },
      { id: 339, name: "Bcn_3339", city_id: 304 },
      { id: 340, name: "Bcn_3353", city_id: 304 },
      { id: 341, name: "Bcn_3435", city_id: 304 },
      { id: 342, name: "Bcn_3453", city_id: 304 },
      { id: 343, name: "Bcn_3677", city_id: 304 },
      { id: 979, name: "Bcnf2", city_id: 304 },
      { id: 980, name: "Bcnf1", city_id: 304 },
      { id: 981, name: "Bcnf5", city_id: 304 },
      { id: 982, name: "Bcnf4", city_id: 304 },
      { id: 988, name: "Bcnf11", city_id: 304 },
      { id: 994, name: "Barcelona", city_id: 304 },

      { id: 256, name: "Inca", city_id: 978 },
      { id: 397, name: "Inc_3353", city_id: 978 },
      { id: 399, name: "Inc_3435", city_id: 978 },
      { id: 401, name: "Inc_3453", city_id: 978 },

      { id: 256, name: "Inca", city_id: 478 },
      { id: 397, name: "Inc_3353", city_id: 478 },
      { id: 399, name: "Inc_3435", city_id: 478 },
      { id: 401, name: "Inc_3453", city_id: 478 },

      { id: 153, name: "Ibiza", city_id: 748 },
      { id: 533, name: "Ibz_3329", city_id: 748 },
      { id: 534, name: "Ibz_3435", city_id: 748 },
      { id: 535, name: "Ibz_3453", city_id: 748 },

      { id: 153, name: "Ibiza", city_id: 248 },
      { id: 533, name: "Ibz_3329", city_id: 248 },
      { id: 534, name: "Ibz_3435", city_id: 248 },
      { id: 535, name: "Ibz_3453", city_id: 248 },
    ],

    defaultContractId: 378,
    defaultCenter: [41.3851, 2.1734],
    theme: {
      primary: "#ef4444",
      secondary: "#fbbf24",
    },
  },
  lapalma: {
    cities: [
      {
        id: 914,
        name: "Palma",
        code: "PAL",
        coords: [39.5696, 2.6502],
        zoom: 12,
        geojson: PalmaGEOJSON,
      },
    ],
    api: {
      base:
        import.meta.env.VITE_ENTREGALIA_API_URL ||
        "http://localhost:8080/api/v1",
      ws:
        import.meta.env.VITE_ENTREGALIA_WS_URL ||
        "ws://localhost:8080/ws/rider-locations-native",
    },
    filterCities: [
      { id: 914, name: "Palma", code: "PAL" },
    ],
    startingPointIds: [
      { id: 235, name: "Palma", city_id: 914 },
      { id: 943, name: "Pal_3326", city_id: 914 },
      { id: 944, name: "Pal_3329", city_id: 914 },
      { id: 945, name: "Pal_3342", city_id: 914 },
      { id: 946, name: "Pal_3353", city_id: 914 },
      { id: 947, name: "Pal_3435", city_id: 914 },
      { id: 948, name: "Pal_3453", city_id: 914 },
      { id: 949, name: "Pal_3630", city_id: 914 },
      { id: 989, name: "Palf1", city_id: 914 },

      { id: 235, name: "Palma", city_id: 414 },
      { id: 943, name: "Pal_3326", city_id: 414 },
      { id: 944, name: "Pal_3329", city_id: 414 },
      { id: 945, name: "Pal_3342", city_id: 414 },
      { id: 946, name: "Pal_3353", city_id: 414 },
      { id: 947, name: "Pal_3435", city_id: 414 },
      { id: 948, name: "Pal_3453", city_id: 414 },
      { id: 949, name: "Pal_3630", city_id: 414 },
      { id: 989, name: "Palf1", city_id: 414 },
    ],
    defaultContractId: 378,
    defaultCenter: [39.5696, 2.6502],
    theme: {
      primary: "#10b981",
      secondary: "#8b5cf6",
    },
  },
};

export const getCompanyConfig = (company) => {
  return COMPANY_CONFIG[company?.toLowerCase()] || COMPANY_CONFIG.arendel;
};

/**
 * @deprecated Ya no se usa en Map.jsx dinámico. Usar getTenantActiveCities() de glovoCities.js
 */
export const getCities = (company) => getCompanyConfig(company).cities;

/**
 * ✅ TODAVÍA EN USO - Obtiene URLs de API para el backend
 * TODO: Migrar a configuración basada en tenant
 */
export const getApiConfig = (company) => getCompanyConfig(company).api;

/**
 * @deprecated Ya no se usa en Map.jsx dinámico. Usar tenantCities desde tenantService.js
 */
export const getFilterCities = (company) =>
  getCompanyConfig(company).filterCities;

/**
 * @deprecated Ya no se usa en Map.jsx dinámico. Usar getDefaultCenterForCities() de glovoCities.js
 */
export const getDefaultCenter = (company) =>
  getCompanyConfig(company).defaultCenter;

/**
 * ✅ TODAVÍA EN USO - Tema visual (puede ser usado en otros componentes)
 */
export const getTheme = (company) => getCompanyConfig(company).theme;

/**
 * ✅ TODAVÍA EN USO - Usado por Filter component para puntos de partida
 * TODO: Migrar a configuración basada en tenant
 */
export const getStartingPointIds = (company) =>
  getCompanyConfig(company).startingPointIds;