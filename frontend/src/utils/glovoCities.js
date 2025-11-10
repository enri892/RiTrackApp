/**
 * ⚠️ ARCHIVO GENERADO AUTOMÁTICAMENTE DESDE GLOVO API ⚠️
 *
 * Este archivo contiene TODAS las ciudades disponibles en Glovo España.
 * Total: 325 ciudades
 *
 * NOTA: Este archivo contiene SOLO los IDs y nombres de las ciudades.
 * Las coordenadas y archivos GeoJSON deben ser configurados manualmente
 * para las ciudades que se vayan a usar.
 *
 * Fuente: Obtenido desde /api/v1/tenant/onboarding/validate-credentials
 * Fecha: 2025-11-02
 */

/**
 * Base de datos completa de TODAS las ciudades de Glovo en España
 */
export const ALL_GLOVO_CITIES_RAW = {
  // ============ CIUDADES PRINCIPALES (Con GeoJSON configurado) ============

  902: {
    id: 902,
    name: "Madrid",
    code: "MAD",
    coords: [40.4168, -3.7038],
    zoom: 11,
    geojson: "/Madrid/MAD.geo.json",
    region: "Madrid",
    configured: true
  },

  882: {
    id: 882,
    name: "Leganés - getafe",
    code: "GE-LE",
    coords: [40.3167, -3.7492],
    zoom: 12,
    geojson: "/Madrid/GE-LE.geo.json",
    region: "Madrid",
    configured: true
  },

  1006: {
    id: 1006,
    name: "Toledo",
    code: "TLD",
    coords: [39.8628, -4.0273],
    zoom: 13,
    geojson: "/Madrid/TLD.geo.json",
    region: "Castilla-La Mancha",
    configured: true
  },

  1014: {
    id: 1014,
    name: "Rivas - arganda",
    code: "RV-AR",
    coords: [40.35, -3.5167],
    zoom: 12,
    geojson: "/Madrid/RV-AR.geo.json",
    region: "Madrid",
    configured: true
  },

  734: {
    id: 734,
    name: "Brunete",
    code: "VL-BR",
    coords: [40.45, -3.9167],
    zoom: 12,
    geojson: "/Madrid/VL-BR.geo.json",
    region: "Madrid",
    configured: true
  },

  749: {
    id: 749,
    name: "Telde",
    code: "TEL",
    coords: [27.9969, -15.4117],
    zoom: 13,
    geojson: "/Madrid/TEL.geo.json",
    region: "Canarias",
    configured: true
  },

  992: {
    id: 992,
    name: "Maspalomas",
    code: "MPL",
    coords: [27.7444, -15.5867],
    zoom: 13,
    geojson: "/Madrid/MPL.geo.json",
    region: "Canarias",
    configured: true
  },

  1026: {
    id: 1026,
    name: "Arucas",
    code: "ARU",
    coords: [28.1206, -15.5269],
    zoom: 13,
    geojson: "/Madrid/ARU.geo.json",
    region: "Canarias",
    configured: true
  },

  994: {
    id: 994,
    name: "Puerto rico - mogan",
    code: "PR-MG",
    coords: [27.7544, -15.7075],
    zoom: 12,
    geojson: "/Madrid/PR-MG.geo.json",
    region: "Canarias",
    configured: true
  },

  739: {
    id: 739,
    name: "Vecindario",
    code: "VEC",
    coords: [27.8536, -15.4378],
    zoom: 13,
    geojson: "/Madrid/VEC.geo.json",
    region: "Canarias",
    configured: true
  },

  804: {
    id: 804,
    name: "Barcelona",
    code: "BCN",
    coords: [41.3851, 2.1734],
    zoom: 11,
    geojson: "/Barcelona/BCN.geo.json",
    region: "Cataluña",
    configured: true
  },

  978: {
    id: 978,
    name: "Inca",
    code: "INC",
    coords: [39.7213, 2.9112],
    zoom: 12,
    geojson: "/Barcelona/INC.geo.json",
    region: "Baleares",
    configured: true
  },

  748: {
    id: 748,
    name: "Ibiza",
    code: "IBZ",
    coords: [38.9067, 1.4206],
    zoom: 12,
    geojson: null,
    region: "Baleares",
    configured: true
  },

  914: {
    id: 914,
    name: "Palma",
    code: "PAL",
    coords: [39.5696, 2.6502],
    zoom: 12,
    geojson: "/Barcelona/PAL.geo.json",
    region: "Baleares",
    configured: true
  },

  // ============ TODAS LAS DEMÁS CIUDADES (325 total) ============
  // Pendientes de configuración de coordenadas y GeoJSON

  709: { id: 709, name: "Massamagrell - pobla de farnals", code: "MSM", coords: [39.5667, -0.3233], zoom: 13, geojson: null, region: "Valencia", configured: false },
  710: { id: 710, name: "Fuenlabrada", code: "FUE", coords: [40.2842, -3.7944], zoom: 12, geojson: null, region: "Madrid", configured: false },
  711: { id: 711, name: "Talavera", code: "TLV", coords: [39.9636, -4.8309], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  712: { id: 712, name: "Murcia", code: "MUR", coords: [37.9922, -1.1307], zoom: 12, geojson: null, region: "Murcia", configured: false },
  713: { id: 713, name: "Puerto del rosario", code: "PDR", coords: [28.5004, -13.8627], zoom: 12, geojson: null, region: "Canarias", configured: false },
  714: { id: 714, name: "El puerto de santamaría", code: "EPS", coords: [36.5989, -6.2289], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  715: { id: 715, name: "Villajoyosa", code: "VJY", coords: [38.5087, -0.2320], zoom: 12, geojson: null, region: "Valencia", configured: false },
  716: { id: 716, name: "Linares", code: "LIN", coords: [38.0956, -3.6346], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  717: { id: 717, name: "Mostoles - alcorcon - arroyomolinos", code: "MAA", coords: [40.3229, -3.8655], zoom: 11, geojson: null, region: "Madrid", configured: false },
  718: { id: 718, name: "Tortosa", code: "TOR", coords: [40.8125, 0.5208], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  719: { id: 719, name: "Plasencia", code: "PLA", coords: [40.0305, -6.0883], zoom: 12, geojson: null, region: "Extremadura", configured: false },
  720: { id: 720, name: "Donostia - san sebastián", code: "SSE", coords: [43.3183, -1.9812], zoom: 12, geojson: null, region: "País Vasco", configured: false },
  721: { id: 721, name: "A coruña", code: "COR", coords: [43.3623, -8.4115], zoom: 12, geojson: null, region: "Galicia", configured: false },
  722: { id: 722, name: "Cangas", code: "CAN", coords: [42.2626, -8.7825], zoom: 12, geojson: null, region: "Galicia", configured: false },
  723: { id: 723, name: "Carballo", code: "CAR", coords: [43.2133, -8.6911], zoom: 12, geojson: null, region: "Galicia", configured: false },
  724: { id: 724, name: "Salou", code: "SAL", coords: [41.0775, 1.1393], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  725: { id: 725, name: "Ronda", code: "RON", coords: [36.7424, -5.1671], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  726: { id: 726, name: "Avila", code: "AVI", coords: [40.6569, -4.6982], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  727: { id: 727, name: "Quesada", code: "QUE", coords: [37.8428, -3.0681], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  728: { id: 728, name: "Vilanova i la geltru", code: "VIG", coords: [41.2239, 1.7236], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  729: { id: 729, name: "Alhaurin de la torre", code: "ALH", coords: [36.6742, -4.5574], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  730: { id: 730, name: "Huelva", code: "HUE", coords: [37.2613, -6.9447], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  731: { id: 731, name: "Lleida", code: "LLE", coords: [41.6176, 0.62], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  732: { id: 732, name: "Petrer", code: "PET", coords: [38.4822, -0.7607], zoom: 12, geojson: null, region: "Valencia", configured: false },
  733: { id: 733, name: "Gava - viladecans - sant boi", code: "GVS", coords: [41.3133, 2.0067], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  735: { id: 735, name: "Azuqueca de henares", code: "AZU", coords: [40.5753, -3.2675], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  736: { id: 736, name: "Tenerife (santa cruz - la laguna)", code: "TFN", coords: [28.4636, -16.2518], zoom: 12, geojson: null, region: "Canarias", configured: false },
  737: { id: 737, name: "Masnou", code: "MAS", coords: [41.4813, 2.3242], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  738: { id: 738, name: "Alcalá de henares y torrejón de ardoz", code: "ALC", coords: [40.4818, -3.3664], zoom: 12, geojson: null, region: "Madrid", configured: false },
  740: { id: 740, name: "Playa de aro", code: "PDA", coords: [41.8172, 3.0636], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  741: { id: 741, name: "Rincon de la victoria", code: "RDV", coords: [36.7133, -4.2736], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  742: { id: 742, name: "Teruel", code: "TER", coords: [40.3456, -1.1065], zoom: 12, geojson: null, region: "Aragón", configured: false },
  743: { id: 743, name: "Sanlúcar de barrameda", code: "SDB", coords: [36.778, -6.3526], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  744: { id: 744, name: "Reus", code: "REU", coords: [41.1557, 1.1074], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  745: { id: 745, name: "Ubeda", code: "UBE", coords: [38.0136, -3.3708], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  746: { id: 746, name: "Martorell - sant andreu de la barca", code: "MAR", coords: [41.472, 1.929], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  747: { id: 747, name: "Almería", code: "ALM", coords: [36.8406, -2.4679], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  750: { id: 750, name: "Ponferrada", code: "PON", coords: [42.5486, -6.5958], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  751: { id: 751, name: "Montcada i reixach", code: "MIR", coords: [41.4827, 2.1792], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  752: { id: 752, name: "Javea", code: "JAV", coords: [38.7892, 0.1781], zoom: 12, geojson: null, region: "Valencia", configured: false },
  753: { id: 753, name: "Sabadell", code: "SAB", coords: [41.5431, 2.1094], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  754: { id: 754, name: "Alzira", code: "ALZ", coords: [39.1517, -0.4384], zoom: 12, geojson: null, region: "Valencia", configured: false },
  755: { id: 755, name: "Terrassa", code: "TER", coords: [41.5633, 2.0099], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  756: { id: 756, name: "Huesca", code: "HUE", coords: [42.14, -0.408], zoom: 12, geojson: null, region: "Aragón", configured: false },
  757: { id: 757, name: "Estepona", code: "EST", coords: [36.4277, -5.1448], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  758: { id: 758, name: "Albolote", code: "ALB", coords: [37.2207, -3.6528], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  759: { id: 759, name: "Venta de baños", code: "VDB", coords: [42.0058, -4.6014], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  761: { id: 761, name: "Aljaraque", code: "ALJ", coords: [37.2727, -7.0122], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  762: { id: 762, name: "Almunecar", code: "ALM", coords: [36.7343, -3.6909], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  763: { id: 763, name: "Arteixo", code: "ART", coords: [43.3009, -8.5092], zoom: 12, geojson: null, region: "Galicia", configured: false },
  764: { id: 764, name: "Ayamonte", code: "AYA", coords: [37.2114, -7.4001], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  765: { id: 765, name: "Baena", code: "BAE", coords: [37.618, -4.324], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  766: { id: 766, name: "Cambados", code: "CAM", coords: [42.5375, -8.8111], zoom: 12, geojson: null, region: "Galicia", configured: false },
  768: { id: 768, name: "Benicasim", code: "BEN", coords: [39.9861, -0.0611], zoom: 12, geojson: null, region: "Valencia", configured: false },
  769: { id: 769, name: "Barbastro", code: "BAR", coords: [42.0356, 0.1271], zoom: 12, geojson: null, region: "Aragón", configured: false },
  770: { id: 770, name: "Carmona", code: "CAR", coords: [37.4713, -5.9041], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  771: { id: 771, name: "Coin", code: "COI", coords: [36.6587, -4.745], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  772: { id: 772, name: "Calatayud", code: "CAL", coords: [41.3522, -1.6436], zoom: 12, geojson: null, region: "Aragón", configured: false },
  773: { id: 773, name: "Archena", code: "ARC", coords: [38.1061, -1.3158], zoom: 12, geojson: null, region: "Murcia", configured: false },
  774: { id: 774, name: "Espartinas - umbrete", code: "ESU", coords: [37.3989, -6.0772], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  775: { id: 775, name: "Fuensalida", code: "FUE", coords: [40.0522, -4.2967], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  777: { id: 777, name: "Gernika", code: "GER", coords: [43.3179, -2.6824], zoom: 12, geojson: null, region: "País Vasco", configured: false },
  778: { id: 778, name: "Huércal-overa", code: "HUO", coords: [37.3906, -1.9493], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  779: { id: 779, name: "Jaca", code: "JAC", coords: [42.5707, -0.5508], zoom: 12, geojson: null, region: "Aragón", configured: false },
  780: { id: 780, name: "Llucmajor", code: "LLU", coords: [39.4903, 2.8825], zoom: 12, geojson: null, region: "Baleares", configured: false },
  781: { id: 781, name: "Loeches", code: "LOE", coords: [40.3878, -3.3775], zoom: 12, geojson: null, region: "Madrid", configured: false },
  782: { id: 782, name: "Mejorada del campo", code: "MJD", coords: [40.3972, -3.4856], zoom: 12, geojson: null, region: "Madrid", configured: false },
  783: { id: 783, name: "Manzanares ", code: "MNZ", coords: [38.9965, -3.3682], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  784: { id: 784, name: "Moron de la frontera", code: "MRN", coords: [37.1219, -5.4536], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  787: { id: 787, name: "Nijar", code: "NIJ", coords: [36.9672, -2.2048], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  788: { id: 788, name: "Onteniente", code: "ONT", coords: [38.8208, -0.6069], zoom: 12, geojson: null, region: "Valencia", configured: false },
  790: { id: 790, name: "Soria", code: "SOR", coords: [41.7667, -2.4667], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  791: { id: 791, name: "Torre del mar", code: "TDM", coords: [36.7447, -4.0972], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  792: { id: 792, name: "Tarifa", code: "TAR", coords: [36.0134, -5.601], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  793: { id: 793, name: "Utrera", code: "UTR", coords: [37.1851, -5.7771], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  794: { id: 794, name: "Villarobledo", code: "VRB", coords: [39.2683, -2.6037], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  796: { id: 796, name: "Magaluf + palma nova", code: "MGF", coords: [39.5217, 2.5356], zoom: 12, geojson: null, region: "Baleares", configured: false },
  797: { id: 797, name: "Riveira", code: "RIV", coords: [42.557, -8.9975], zoom: 12, geojson: null, region: "Galicia", configured: false },
  798: { id: 798, name: "Badajoz", code: "BAD", coords: [38.8794, -6.9707], zoom: 12, geojson: null, region: "Extremadura", configured: false },
  799: { id: 799, name: "Santiago de compostela", code: "SCQ", coords: [42.8782, -8.5448], zoom: 12, geojson: null, region: "Galicia", configured: false },
  800: { id: 800, name: "Sitges", code: "SIT", coords: [41.2373, 1.8056], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  801: { id: 801, name: "Xativa", code: "XAT", coords: [38.9878, -0.5183], zoom: 12, geojson: null, region: "Valencia", configured: false },
  802: { id: 802, name: "Torremolinos - benalmadena - churriana", code: "TBC", coords: [36.6198, -4.4966], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  803: { id: 803, name: "Sevilla", code: "SEV", coords: [37.3891, -5.9845], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  805: { id: 805, name: "Madrid norte (majadahonda - las rozas - boadilla - torrelodones - galapagar)", code: "MNO", coords: [40.4536, -3.8748], zoom: 12, geojson: null, region: "Madrid", configured: false },
  806: { id: 806, name: "Igualada", code: "IGU", coords: [41.58, 1.6178], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  807: { id: 807, name: "Castelldefels", code: "CDF", coords: [41.2819, 1.9742], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  808: { id: 808, name: "Torrelavega", code: "TLV", coords: [43.3563, -4.0456], zoom: 12, geojson: null, region: "Cantabria", configured: false },
  809: { id: 809, name: "Molina de segura", code: "MDS", coords: [38.0514, -1.2122], zoom: 12, geojson: null, region: "Murcia", configured: false },
  810: { id: 810, name: "Vilafranca del penedes", code: "VDP", coords: [41.3474, 1.6975], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  811: { id: 811, name: "Malaga", code: "AGP", coords: [36.7213, -4.4214], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  812: { id: 812, name: "Vigo", code: "VIG", coords: [42.2406, -8.7207], zoom: 12, geojson: null, region: "Galicia", configured: false },
  813: { id: 813, name: "Bilbao", code: "BIO", coords: [43.2627, -2.9253], zoom: 12, geojson: null, region: "País Vasco", configured: false },
  814: { id: 814, name: "Lloret de mar", code: "LDM", coords: [41.6991, 2.8456], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  815: { id: 815, name: "Andujar", code: "AND", coords: [38.0382, -4.0508], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  816: { id: 816, name: "Aranjuez", code: "ARN", coords: [40.0334, -3.6023], zoom: 12, geojson: null, region: "Madrid", configured: false },
  817: { id: 817, name: "Roquetas de mar", code: "RQM", coords: [36.8177, -2.6142], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  818: { id: 818, name: "Oviedo", code: "OVD", coords: [43.3614, -5.8593], zoom: 12, geojson: null, region: "Asturias", configured: false },
  819: { id: 819, name: "Jaen", code: "JAE", coords: [37.7796, -3.7849], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  820: { id: 820, name: "Santa pola", code: "SPO", coords: [38.1917, -0.5614], zoom: 12, geojson: null, region: "Valencia", configured: false },
  821: { id: 821, name: "Motril", code: "MOT", coords: [36.7451, -3.5253], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  822: { id: 822, name: "Gijon", code: "GIJ", coords: [43.5451, -5.6615], zoom: 12, geojson: null, region: "Asturias", configured: false },
  823: { id: 823, name: "Parla - pinto", code: "PPO", coords: [40.2236, -3.7672], zoom: 12, geojson: null, region: "Madrid", configured: false },
  824: { id: 824, name: "Alcazar de san juan", code: "ASJ", coords: [39.3897, -3.6373], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  825: { id: 825, name: "Las chafiras", code: "LCH", coords: [28.0597, -16.6314], zoom: 12, geojson: null, region: "Canarias", configured: false },
  826: { id: 826, name: "Velez-malaga", code: "VLZ", coords: [36.7825, -4.1031], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  827: { id: 827, name: "Villagarcia de arosa", code: "VGA", coords: [42.5978, -8.7712], zoom: 12, geojson: null, region: "Galicia", configured: false },
  828: { id: 828, name: "Logroño", code: "LOG", coords: [42.4627, -2.445], zoom: 12, geojson: null, region: "La Rioja", configured: false },
  829: { id: 829, name: "Castro urdiales", code: "CST", coords: [43.3855, -3.2154], zoom: 12, geojson: null, region: "Cantabria", configured: false },
  830: { id: 830, name: "Molins de rei - sant vicenç del horts", code: "MRE", coords: [41.4126, 2.0178], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  831: { id: 831, name: "Castellón de la plana", code: "CAS", coords: [39.9864, -0.0513], zoom: 12, geojson: null, region: "Valencia", configured: false },
  832: { id: 832, name: "Nueva andalucia", code: "NAD", coords: [36.4914, -4.9533], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  833: { id: 833, name: "Arrecife", code: "ACE", coords: [28.9636, -13.5475], zoom: 12, geojson: null, region: "Canarias", configured: false },
  834: { id: 834, name: "Alcala de guadaira", code: "ALC", coords: [37.3394, -5.8413], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  835: { id: 835, name: "Barakaldo", code: "BRK", coords: [43.2983, -2.9889], zoom: 12, geojson: null, region: "País Vasco", configured: false },
  836: { id: 836, name: "Jerez de la frontera", code: "XRY", coords: [36.6868, -6.1369], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  837: { id: 837, name: "Laredo", code: "LAR", coords: [43.4164, -3.4206], zoom: 12, geojson: null, region: "Cantabria", configured: false },
  838: { id: 838, name: "Puerto de andratx", code: "PDA", coords: [39.5439, 2.3925], zoom: 12, geojson: null, region: "Baleares", configured: false },
  839: { id: 839, name: "Águilas", code: "AGU", coords: [37.3986, -1.5817], zoom: 12, geojson: null, region: "Murcia", configured: false },
  840: { id: 840, name: "Alamo", code: "ALA", coords: [40.2403, -4.0347], zoom: 12, geojson: null, region: "Madrid", configured: false },
  841: { id: 841, name: "Almansa", code: "ALM", coords: [38.8533, -1.0977], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  842: { id: 842, name: "Aranda de duero", code: "ARD", coords: [41.6722, -3.6911], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  843: { id: 843, name: "Los alcázares ", code: "LAL", coords: [37.7453, -0.8453], zoom: 12, geojson: null, region: "Murcia", configured: false },
  844: { id: 844, name: "Baeza", code: "BAE", coords: [37.9928, -3.4675], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  845: { id: 845, name: "Benicarló", code: "BEN", coords: [40.4214, 0.4231], zoom: 12, geojson: null, region: "Valencia", configured: false },
  846: { id: 846, name: "Betanzos", code: "BET", coords: [43.2908, -8.2144], zoom: 12, geojson: null, region: "Galicia", configured: false },
  847: { id: 847, name: "Benavente", code: "BEN", coords: [42.0028, -5.6775], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  848: { id: 848, name: "Sentmenat + caldes de montbui", code: "SCM", coords: [41.6314, 2.1314], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  849: { id: 849, name: "Chipiona", code: "CHI", coords: [36.7392, -6.1892], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  850: { id: 850, name: "Conil de la frontera", code: "CON", coords: [36.2795, -6.0886], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  851: { id: 851, name: "Carrizal", code: "CRZ", coords: [27.9397, -15.4117], zoom: 12, geojson: null, region: "Canarias", configured: false },
  852: { id: 852, name: "Miranda de ebro", code: "MDE", coords: [42.6861, -2.9519], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  853: { id: 853, name: "El casar", code: "ECS", coords: [40.6339, -3.3703], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  854: { id: 854, name: "Redondela", code: "RED", coords: [42.2842, -8.6097], zoom: 12, geojson: null, region: "Galicia", configured: false },
  855: { id: 855, name: "Tordera", code: "TRD", coords: [41.6992, 2.7111], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  858: { id: 858, name: "Galdar", code: "GLD", coords: [28.1472, -15.6506], zoom: 12, geojson: null, region: "Canarias", configured: false },
  859: { id: 859, name: "Jumilla", code: "JUM", coords: [38.4756, -1.3311], zoom: 12, geojson: null, region: "Murcia", configured: false },
  860: { id: 860, name: "Olot", code: "OLO", coords: [42.1822, 2.4889], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  861: { id: 861, name: "Manacor", code: "MAN", coords: [39.5695, 3.2096], zoom: 12, geojson: null, region: "Baleares", configured: false },
  862: { id: 862, name: "Montijo", code: "MTJ", coords: [38.9153, -6.6178], zoom: 12, geojson: null, region: "Extremadura", configured: false },
  863: { id: 863, name: "Ocaña", code: "OCA", coords: [39.9564, -3.5], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  864: { id: 864, name: "Puerto de alcudia", code: "PDA", coords: [39.8506, 3.1178], zoom: 12, geojson: null, region: "Baleares", configured: false },
  865: { id: 865, name: "Plentzia", code: "PLT", coords: [43.4053, -2.9467], zoom: 12, geojson: null, region: "País Vasco", configured: false },
  866: { id: 866, name: "Porrino", code: "POR", coords: [42.1631, -8.6153], zoom: 12, geojson: null, region: "Galicia", configured: false },
  868: { id: 868, name: "Pozoblanco", code: "POZ", coords: [38.3786, -4.8744], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  870: { id: 870, name: "Palafrugell + mont-ras", code: "PAL", coords: [41.9192, 3.165], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  871: { id: 871, name: "Requena", code: "REQ", coords: [39.4889, -1.0997], zoom: 12, geojson: null, region: "Valencia", configured: false },
  872: { id: 872, name: "La roda ", code: "LRO", coords: [39.205, -2.1683], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  873: { id: 873, name: "Sant antoni de portmany", code: "SAP", coords: [38.9811, 1.3014], zoom: 12, geojson: null, region: "Baleares", configured: false },
  874: { id: 874, name: "Sant celoni", code: "SCE", coords: [41.6864, 2.4906], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  875: { id: 875, name: "Seseña", code: "SES", coords: [40.1031, -3.6992], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  876: { id: 876, name: "Sanxenxo", code: "SXX", coords: [42.4008, -8.8056], zoom: 12, geojson: null, region: "Galicia", configured: false },
  881: { id: 881, name: "Zarauz", code: "ZAR", coords: [43.3172, -2.1728], zoom: 12, geojson: null, region: "País Vasco", configured: false },
  883: { id: 883, name: "San fernando", code: "SFE", coords: [36.5411, -6.1947], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  884: { id: 884, name: "Valdemoro + ciempozuelos", code: "VDM", coords: [40.1856, -3.6789], zoom: 12, geojson: null, region: "Madrid", configured: false },
  885: { id: 885, name: "Sant cugat del vallès y rubí", code: "SCV", coords: [41.4719, 2.0856], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  886: { id: 886, name: "Arenys de mar", code: "ADM", coords: [41.5792, 2.5506], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  887: { id: 887, name: "Manresa", code: "MAN", coords: [41.7283, 1.8242], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  888: { id: 888, name: "Calpe", code: "CLP", coords: [38.6431, 0.0422], zoom: 12, geojson: null, region: "Valencia", configured: false },
  889: { id: 889, name: "Gandia", code: "GAN", coords: [38.9669, -0.1667], zoom: 12, geojson: null, region: "Valencia", configured: false },
  890: { id: 890, name: "San antonio de benageber", code: "SAB", coords: [39.5556, -0.3653], zoom: 12, geojson: null, region: "Valencia", configured: false },
  891: { id: 891, name: "Ferrol y naron", code: "FER", coords: [43.4833, -8.2358], zoom: 12, geojson: null, region: "Galicia", configured: false },
  892: { id: 892, name: "Ceuta", code: "CEU", coords: [35.8894, -5.3213], zoom: 12, geojson: null, region: "Ceuta", configured: false },
  893: { id: 893, name: "Lorca", code: "LOR", coords: [37.6775, -1.7006], zoom: 12, geojson: null, region: "Murcia", configured: false },
  894: { id: 894, name: "Puerto de la cruz", code: "PLC", coords: [28.4139, -16.5447], zoom: 12, geojson: null, region: "Canarias", configured: false },
  895: { id: 895, name: "Cadiz", code: "CAD", coords: [36.527, -6.2886], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  896: { id: 896, name: "Zaragoza", code: "ZAR", coords: [41.6488, -0.8891], zoom: 12, geojson: null, region: "Aragón", configured: false },
  897: { id: 897, name: "Esparreguera", code: "ESP", coords: [41.5389, 1.8658], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  898: { id: 898, name: "El ejido", code: "EEJ", coords: [36.7764, -2.8142], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  899: { id: 899, name: "Vitoria", code: "VIT", coords: [42.8467, -2.6719], zoom: 12, geojson: null, region: "País Vasco", configured: false },
  900: { id: 900, name: "San javier", code: "SJA", coords: [37.8058, -0.8364], zoom: 12, geojson: null, region: "Murcia", configured: false },
  901: { id: 901, name: "Palencia", code: "PAL", coords: [42.0095, -4.5288], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  903: { id: 903, name: "Valdepenas", code: "VDP", coords: [38.7642, -3.3889], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  904: { id: 904, name: "Valencia", code: "VLC", coords: [39.4699, -0.3763], zoom: 12, geojson: null, region: "Valencia", configured: false },
  905: { id: 905, name: "Dos hermanas", code: "DOH", coords: [37.2903, -5.9222], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  906: { id: 906, name: "Segovia", code: "SEG", coords: [40.9429, -4.1088], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  907: { id: 907, name: "Linea de la concepcion", code: "LDC", coords: [36.1656, -5.3475], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  908: { id: 908, name: "Martos", code: "MAR", coords: [37.7211, -3.9739], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  909: { id: 909, name: "Novelda", code: "NOV", coords: [38.3861, -0.7697], zoom: 12, geojson: null, region: "Valencia", configured: false },
  910: { id: 910, name: "Mahon", code: "MAH", coords: [39.8886, 4.2658], zoom: 12, geojson: null, region: "Baleares", configured: false },
  911: { id: 911, name: "Calella - malgrat de mar - santa susanna", code: "CAL", coords: [41.6114, 2.6597], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  912: { id: 912, name: "León", code: "LEO", coords: [42.5987, -5.5671], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  913: { id: 913, name: "Cullera", code: "CUL", coords: [39.1667, -0.2333], zoom: 12, geojson: null, region: "Valencia", configured: false },
  915: { id: 915, name: "Arcos de la frontera", code: "ARF", coords: [36.7514, -5.8086], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  916: { id: 916, name: "Alicante", code: "ALC", coords: [38.3459, -0.4831], zoom: 12, geojson: null, region: "Valencia", configured: false },
  917: { id: 917, name: "Guadalajara", code: "GDL", coords: [40.6333, -3.1697], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  918: { id: 918, name: "Costa de adeje", code: "ADE", coords: [28.0936, -16.7275], zoom: 12, geojson: null, region: "Canarias", configured: false },
  919: { id: 919, name: "Córdoba", code: "COR", coords: [37.8882, -4.7794], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  920: { id: 920, name: "Ourense", code: "OUR", coords: [42.3406, -7.8647], zoom: 12, geojson: null, region: "Galicia", configured: false },
  921: { id: 921, name: "Tres cantos", code: "TRC", coords: [40.5928, -3.7131], zoom: 12, geojson: null, region: "Madrid", configured: false },
  922: { id: 922, name: "Benidorm - altea", code: "BEN", coords: [38.5387, -0.1314], zoom: 12, geojson: null, region: "Valencia", configured: false },
  923: { id: 923, name: "Chiclana de la frontera", code: "CHC", coords: [36.4171, -6.1431], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  924: { id: 924, name: "Lucena", code: "LUC", coords: [37.4103, -4.4839], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  925: { id: 925, name: "Alcoy", code: "ALC", coords: [38.7064, -0.4747], zoom: 12, geojson: null, region: "Valencia", configured: false },
  926: { id: 926, name: "Mairena del alcor", code: "MDA", coords: [37.3686, -5.7467], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  927: { id: 927, name: "Pontevedra", code: "PON", coords: [42.4322, -8.6444], zoom: 12, geojson: null, region: "Galicia", configured: false },
  928: { id: 928, name: "Figueras", code: "FIG", coords: [42.2667, 2.9647], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  929: { id: 929, name: "Salamanca", code: "SAL", coords: [40.9701, -5.6635], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  930: { id: 930, name: "Torredembarra", code: "TOR", coords: [41.1411, 1.3847], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  931: { id: 931, name: "Langreo", code: "LAN", coords: [43.3058, -5.6889], zoom: 12, geojson: null, region: "Asturias", configured: false },
  932: { id: 932, name: "Corralejo", code: "COR", coords: [28.5389, -13.8669], zoom: 12, geojson: null, region: "Canarias", configured: false },
  933: { id: 933, name: "Fuengirola", code: "FUE", coords: [36.5397, -4.6281], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  934: { id: 934, name: "Cardedeu i llinars", code: "CDL", coords: [41.6214, 2.3542], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  935: { id: 935, name: "Alcañiz", code: "ALC", coords: [41.0525, -0.1392], zoom: 12, geojson: null, region: "Aragón", configured: false },
  937: { id: 937, name: "Almendralejo", code: "ALM", coords: [38.6825, -6.4103], zoom: 12, geojson: null, region: "Extremadura", configured: false },
  938: { id: 938, name: "Capdepera + artá", code: "CPD", coords: [39.7111, 3.4319], zoom: 12, geojson: null, region: "Baleares", configured: false },
  939: { id: 939, name: "Almonte", code: "ALM", coords: [37.2558, -6.5925], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  940: { id: 940, name: "Antequera", code: "ANT", coords: [37.0192, -4.5597], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  943: { id: 943, name: "Ciudadela", code: "CIU", coords: [40.0025, 3.8392], zoom: 12, geojson: null, region: "Baleares", configured: false },
  944: { id: 944, name: "Campanillas", code: "CAM", coords: [36.7414, -4.5344], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  945: { id: 945, name: "Crevillente", code: "CRE", coords: [38.2467, -0.81], zoom: 12, geojson: null, region: "Valencia", configured: false },
  946: { id: 946, name: "Durango", code: "DUR", coords: [43.1714, -2.6311], zoom: 12, geojson: null, region: "País Vasco", configured: false },
  947: { id: 947, name: "Ecija", code: "ECI", coords: [37.5425, -5.0814], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  948: { id: 948, name: "Adra + berja", code: "ADR", coords: [36.7506, -3.0189], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  949: { id: 949, name: "Foz", code: "FOZ", coords: [43.5686, -7.2564], zoom: 12, geojson: null, region: "Galicia", configured: false },
  950: { id: 950, name: "Fraga", code: "FRA", coords: [41.5228, 0.3508], zoom: 12, geojson: null, region: "Aragón", configured: false },
  952: { id: 952, name: "Illescas", code: "ILL", coords: [40.1206, -3.8478], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  954: { id: 954, name: "Lebrija", code: "LEB", coords: [36.9194, -5.9314], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  955: { id: 955, name: "Manlleu", code: "MAN", coords: [42.0086, 2.2839], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  957: { id: 957, name: "Llanes", code: "LLA", coords: [43.4203, -4.755], zoom: 12, geojson: null, region: "Asturias", configured: false },
  958: { id: 958, name: "Gozon - luanco ", code: "GOZ", coords: [43.5939, -5.85], zoom: 12, geojson: null, region: "Asturias", configured: false },
  959: { id: 959, name: "Mazarrón", code: "MAZ", coords: [37.5994, -1.3158], zoom: 12, geojson: null, region: "Murcia", configured: false },
  960: { id: 960, name: "Monforte de lemos", code: "MFL", coords: [42.5253, -7.5081], zoom: 12, geojson: null, region: "Galicia", configured: false },
  961: { id: 961, name: "Naquera", code: "NAQ", coords: [39.6317, -0.4194], zoom: 12, geojson: null, region: "Valencia", configured: false },
  962: { id: 962, name: "Olias del rey", code: "OLI", coords: [39.9236, -4.0175], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  963: { id: 963, name: "Onda", code: "OND", coords: [39.9614, -0.2675], zoom: 12, geojson: null, region: "Valencia", configured: false },
  964: { id: 964, name: "Picasent -alcacer - silla", code: "PIC", coords: [39.3614, -0.4544], zoom: 12, geojson: null, region: "Valencia", configured: false },
  965: { id: 965, name: "Playa blanca", code: "PLB", coords: [28.8617, -13.8303], zoom: 12, geojson: null, region: "Canarias", configured: false },
  966: { id: 966, name: "Peniscola", code: "PEN", coords: [40.3578, 0.4064], zoom: 12, geojson: null, region: "Valencia", configured: false },
  967: { id: 967, name: "Paracuellos del jarama", code: "PDJ", coords: [40.5072, -3.5328], zoom: 12, geojson: null, region: "Madrid", configured: false },
  968: { id: 968, name: "San luis de sabinillas", code: "SLS", coords: [36.3653, -5.2744], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  969: { id: 969, name: "Sada", code: "SAD", coords: [43.3494, -8.2486], zoom: 12, geojson: null, region: "Galicia", configured: false },
  971: { id: 971, name: "Totana", code: "TOT", coords: [37.7694, -1.5014], zoom: 12, geojson: null, region: "Murcia", configured: false },
  972: { id: 972, name: "Utebo", code: "UTE", coords: [41.6894, -0.9928], zoom: 12, geojson: null, region: "Aragón", configured: false },
  973: { id: 973, name: "Valls", code: "VAL", coords: [41.2908, 1.2489], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  975: { id: 975, name: "San martin de la vega", code: "SMV", coords: [40.2056, -3.5719], zoom: 12, geojson: null, region: "Madrid", configured: false },
  976: { id: 976, name: "Villena", code: "VIL", coords: [38.6356, -0.8656], zoom: 12, geojson: null, region: "Valencia", configured: false },
  977: { id: 977, name: "Zafra", code: "ZAF", coords: [38.4214, -6.4181], zoom: 12, geojson: null, region: "Extremadura", configured: false },
  979: { id: 979, name: "Marbella", code: "MAR", coords: [36.5106, -4.8842], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  980: { id: 980, name: "Pamplona", code: "PAM", coords: [42.8125, -1.6458], zoom: 12, geojson: null, region: "Navarra", configured: false },
  981: { id: 981, name: "Girona", code: "GRO", coords: [41.9794, 2.8214], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  982: { id: 982, name: "Colmenar viejo", code: "COL", coords: [40.6594, -3.7667], zoom: 12, geojson: null, region: "Madrid", configured: false },
  983: { id: 983, name: "Roses", code: "ROS", coords: [42.2631, 3.1761], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  984: { id: 984, name: "Calafell", code: "CAL", coords: [41.1975, 1.57], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  985: { id: 985, name: "Vic", code: "VIC", coords: [41.9306, 2.2531], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  986: { id: 986, name: "Puerto de sagunto", code: "PDS", coords: [39.6211, -0.2103], zoom: 12, geojson: null, region: "Valencia", configured: false },
  987: { id: 987, name: "Zamora", code: "ZAM", coords: [41.5036, -5.7447], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  988: { id: 988, name: "Denia", code: "DEN", coords: [38.8406, 0.1056], zoom: 12, geojson: null, region: "Valencia", configured: false },
  989: { id: 989, name: "Tudela", code: "TUD", coords: [42.0667, -1.6], zoom: 12, geojson: null, region: "Navarra", configured: false },
  990: { id: 990, name: "Getxo", code: "GET", coords: [43.3486, -3.0103], zoom: 12, geojson: null, region: "País Vasco", configured: false },
  991: { id: 991, name: "Orihuela", code: "ORI", coords: [38.0858, -0.9392], zoom: 12, geojson: null, region: "Valencia", configured: false },
  993: { id: 993, name: "Melilla", code: "MLN", coords: [35.2923, -2.9381], zoom: 12, geojson: null, region: "Melilla", configured: false },
  995: { id: 995, name: "Merida", code: "MER", coords: [38.9163, -6.337], zoom: 12, geojson: null, region: "Extremadura", configured: false },
  996: { id: 996, name: "Algeciras", code: "ALG", coords: [36.127, -5.4526], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  997: { id: 997, name: "Bayona", code: "BAY", coords: [42.1192, -8.8506], zoom: 12, geojson: null, region: "Galicia", configured: false },
  998: { id: 998, name: "Mataró", code: "MAT", coords: [41.5403, 2.444], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  999: { id: 999, name: "Mijas", code: "MIJ", coords: [36.5947, -4.6369], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1000: { id: 1000, name: "Puertollano", code: "PUE", coords: [38.6883, -4.0906], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  1001: { id: 1001, name: "Burgos", code: "BUR", coords: [42.3439, -3.6969], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  1002: { id: 1002, name: "Valladolid", code: "VLL", coords: [41.6521, -4.7286], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  1003: { id: 1003, name: "Rota", code: "ROT", coords: [36.6258, -6.3608], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1004: { id: 1004, name: "Albacete", code: "ALB", coords: [38.9942, -1.8585], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  1005: { id: 1005, name: "Elche", code: "ELC", coords: [38.2622, -0.697], zoom: 12, geojson: null, region: "Valencia", configured: false },
  1007: { id: 1007, name: "Candelaria", code: "CAN", coords: [28.3553, -16.3869], zoom: 12, geojson: null, region: "Canarias", configured: false },
  1008: { id: 1008, name: "Aviles", code: "AVI", coords: [43.5561, -5.925], zoom: 12, geojson: null, region: "Asturias", configured: false },
  1009: { id: 1009, name: "Irun", code: "IRU", coords: [43.3408, -1.7892], zoom: 12, geojson: null, region: "País Vasco", configured: false },
  1010: { id: 1010, name: "Cambrils", code: "CAM", coords: [41.0689, 1.0628], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  1011: { id: 1011, name: "Lugo", code: "LUG", coords: [43.0097, -7.5567], zoom: 12, geojson: null, region: "Galicia", configured: false },
  1012: { id: 1012, name: "Las palmas de gran canaria", code: "LPA", coords: [28.1236, -15.4366], zoom: 12, geojson: null, region: "Canarias", configured: false },
  1013: { id: 1013, name: "Caceres", code: "CAC", coords: [39.4753, -6.3724], zoom: 12, geojson: null, region: "Extremadura", configured: false },
  1015: { id: 1015, name: "Granada", code: "GRX", coords: [37.1773, -3.5986], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1016: { id: 1016, name: "Santander", code: "SDR", coords: [43.4623, -3.81], zoom: 12, geojson: null, region: "Cantabria", configured: false },
  1017: { id: 1017, name: "Cuenca", code: "CUE", coords: [40.0704, -2.1374], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  1018: { id: 1018, name: "Santa cruz de la palma", code: "SCP", coords: [28.6839, -17.7647], zoom: 12, geojson: null, region: "Canarias", configured: false },
  1019: { id: 1019, name: "Collado villalba", code: "CVL", coords: [40.6244, -4.0064], zoom: 12, geojson: null, region: "Madrid", configured: false },
  1020: { id: 1020, name: "Cartagena", code: "CTG", coords: [37.6256, -0.9956], zoom: 12, geojson: null, region: "Murcia", configured: false },
  1021: { id: 1021, name: "Granollers", code: "GRA", coords: [41.6075, 2.2875], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  1022: { id: 1022, name: "Tarragona", code: "TAR", coords: [41.1189, 1.2445], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  1023: { id: 1023, name: "Aguadulce", code: "AGD", coords: [36.8108, -2.5578], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1024: { id: 1024, name: "Puerto del carmen", code: "PDC", coords: [28.9264, -13.6597], zoom: 12, geojson: null, region: "Canarias", configured: false },
  1025: { id: 1025, name: "Torrevieja", code: "TOR", coords: [37.9787, -0.6817], zoom: 12, geojson: null, region: "Valencia", configured: false },
  1027: { id: 1027, name: "Villanueva de la serena", code: "VLS", coords: [38.9833, -5.7833], zoom: 12, geojson: null, region: "Extremadura", configured: false },
  1028: { id: 1028, name: "Ciudad real", code: "CRE", coords: [38.9848, -3.9275], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  1030: { id: 1030, name: "Amposta", code: "AMP", coords: [40.7069, 0.5806], zoom: 12, geojson: null, region: "Cataluña", configured: false },
  1031: { id: 1031, name: "Astorga", code: "AST", coords: [42.4569, -6.0561], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  1032: { id: 1032, name: "Bejar", code: "BEJ", coords: [40.3847, -5.7622], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  1034: { id: 1034, name: "Cabo de palos - la manga", code: "CPM", coords: [37.6333, -0.7], zoom: 12, geojson: null, region: "Murcia", configured: false },
  1035: { id: 1035, name: "Callosa de segura", code: "CDS", coords: [38.0933, -0.8667], zoom: 12, geojson: null, region: "Valencia", configured: false },
  1036: { id: 1036, name: "Cerceda", code: "CER", coords: [40.7244, -3.9369], zoom: 12, geojson: null, region: "Madrid", configured: false },
  1037: { id: 1037, name: "Calahorra", code: "CAL", coords: [42.305, -1.9653], zoom: 12, geojson: null, region: "La Rioja", configured: false },
  1038: { id: 1038, name: "Cala millor", code: "CAM", coords: [39.5917, 3.3897], zoom: 12, geojson: null, region: "Baleares", configured: false },
  1039: { id: 1039, name: "Pilar de la horadada", code: "PLH", coords: [37.8667, -0.7833], zoom: 12, geojson: null, region: "Valencia", configured: false },
  1040: { id: 1040, name: "Ciudad rodrigo", code: "CDR", coords: [40.5967, -6.5319], zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  1041: { id: 1041, name: "Eibar", code: "EIB", coords: [43.185, -2.4711], zoom: 12, geojson: null, region: "País Vasco", configured: false },
  1042: { id: 1042, name: "Abarán+ blanca+  cieza", code: "ABC", coords: [38.1833, -1.4167], zoom: 12, geojson: null, region: "Murcia", configured: false },
  1043: { id: 1043, name: " vera - garrucha", code: "VER", coords: [37.2464, -1.8686], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1044: { id: 1044, name: "Guadix", code: "GUA", coords: [37.3047, -3.1397], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1045: { id: 1045, name: "Griñon", code: "GRI", coords: [40.2122, -3.8533], zoom: 12, geojson: null, region: "Madrid", configured: false },
  1046: { id: 1046, name: "Hellin", code: "HEL", coords: [38.5094, -1.5033], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  1047: { id: 1047, name: "Lepe", code: "LEP", coords: [37.2564, -7.2086], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1050: { id: 1050, name: "Nerja", code: "NER", coords: [36.7514, -3.8736], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1051: { id: 1051, name: "Navalmoral de la mata ", code: "NAV", coords: [39.8894, -5.5311], zoom: 12, geojson: null, region: "Extremadura", configured: false },
  1053: { id: 1053, name: "Oliva", code: "OLI", coords: [38.9225, -0.1236], zoom: 12, geojson: null, region: "Valencia", configured: false },
  1054: { id: 1054, name: "Olivenza", code: "OLI", coords: [38.685, -7.0986], zoom: 12, geojson: null, region: "Extremadura", configured: false },
  1055: { id: 1055, name: "Puente genil", code: "PGE", coords: [37.395, -4.7689], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1056: { id: 1056, name: "Puerto real", code: "PRE", coords: [36.5333, -6.2], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1057: { id: 1057, name: "San jose de la rinconada ", code: "SJR", coords: [37.4778, -5.855], zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1059: { id: 1059, name: "Tarancon", code: "TAR", coords: [40.0086, -3.0089], zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  1060: { id: 1060, name: "Vall de uxo", code: "VDU", coords: [39.8103, -0.2281], zoom: 12, geojson: null, region: "Valencia", configured: false },
  1061: { id: 1061, name: "Fakespain", code: "FAK", coords: [40.0, -4.0], zoom: 12, geojson: null, region: "Test", configured: false },
  1062: { id: 1062, name: "Pola de siero", code: "PDS", coords: [43.3939, -5.6561], zoom: 12, geojson: null, region: "Asturias", configured: false },
};

/**
 * Obtiene la configuración de una ciudad por su ID
 * @param {number} cityId - ID de la ciudad
 * @returns {object|null} - Configuración de la ciudad o null si no existe
 */
export const getCityById = (cityId) => {
  return ALL_GLOVO_CITIES_RAW[cityId] || null;
};

/**
 * Obtiene las configuraciones de múltiples ciudades por sus IDs
 * @param {number[]} cityIds - Array de IDs de ciudades
 * @returns {object[]} - Array de configuraciones de ciudades
 */
export const getCitiesByIds = (cityIds) => {
  if (!cityIds || !Array.isArray(cityIds)) {
    return [];
  }

  return cityIds
    .map((id) => getCityById(id))
    .filter((city) => city !== null);
};

/**
 * Obtiene todas las ciudades disponibles
 * @returns {object[]} - Array con todas las configuraciones de ciudades
 */
export const getAllCities = () => {
  return Object.values(ALL_GLOVO_CITIES_RAW);
};

/**
 * Obtiene ciudades filtradas por región
 * @param {string} region - Nombre de la región
 * @returns {object[]} - Array de ciudades de esa región
 */
export const getCitiesByRegion = (region) => {
  return getAllCities().filter((city) => city.region === region);
};

/**
 * Obtiene solo las ciudades configuradas (con coordenadas y GeoJSON)
 * @returns {object[]} - Array de ciudades configuradas
 */
export const getConfiguredCities = () => {
  return getAllCities().filter((city) => city.configured === true);
};

/**
 * Calcula el centro geográfico de un conjunto de ciudades
 * @param {number[]} cityIds - Array de IDs de ciudades
 * @returns {[number, number]} - Coordenadas [lat, lng] del centro
 */
export const getDefaultCenterForCities = (cityIds) => {
  const cities = getCitiesByIds(cityIds).filter(city => city.coords !== null);

  if (cities.length === 0) {
    // Default: Centro de España
    return [40.4168, -3.7038];
  }

  if (cities.length === 1) {
    return cities[0].coords;
  }

  // Calcular centro promedio
  const avgLat = cities.reduce((sum, city) => sum + city.coords[0], 0) / cities.length;
  const avgLng = cities.reduce((sum, city) => sum + city.coords[1], 0) / cities.length;

  return [avgLat, avgLng];
};

/**
 * Obtiene la configuración completa para ciudades activas de un tenant
 * Combina los IDs activos con la configuración completa de cada ciudad
 *
 * @param {number[]} activeCityIds - IDs de ciudades activas del tenant
 * @returns {object[]} - Array de configuraciones completas de ciudades activas
 */
export const getTenantActiveCities = (activeCityIds) => {
  return getCitiesByIds(activeCityIds);
};

/**
 * Estadísticas del sistema
 */
export const CITY_STATS = {
  total: Object.keys(ALL_GLOVO_CITIES_RAW).length,
  configured: Object.values(ALL_GLOVO_CITIES_RAW).filter(c => c.configured).length,
  unconfigured: Object.values(ALL_GLOVO_CITIES_RAW).filter(c => !c.configured).length,
};

