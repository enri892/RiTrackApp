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

  709: { id: 709, name: "Massamagrell - pobla de farnals", code: "MSM", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  710: { id: 710, name: "Fuenlabrada", code: "FUE", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  711: { id: 711, name: "Talavera", code: "TLV", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  712: { id: 712, name: "Murcia", code: "MUR", coords: null, zoom: 12, geojson: null, region: "Murcia", configured: false },
  713: { id: 713, name: "Puerto del rosario", code: "PDR", coords: null, zoom: 12, geojson: null, region: "Canarias", configured: false },
  714: { id: 714, name: "El puerto de santamaría", code: "EPS", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  715: { id: 715, name: "Villajoyosa", code: "VJY", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  716: { id: 716, name: "Linares", code: "LIN", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  717: { id: 717, name: "Mostoles - alcorcon - arroyomolinos", code: "MAA", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  718: { id: 718, name: "Tortosa", code: "TOR", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  719: { id: 719, name: "Plasencia", code: "PLA", coords: null, zoom: 12, geojson: null, region: "Extremadura", configured: false },
  720: { id: 720, name: "Donostia - san sebastián", code: "SSE", coords: null, zoom: 12, geojson: null, region: "País Vasco", configured: false },
  721: { id: 721, name: "A coruña", code: "COR", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  722: { id: 722, name: "Cangas", code: "CAN", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  723: { id: 723, name: "Carballo", code: "CAR", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  724: { id: 724, name: "Salou", code: "SAL", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  725: { id: 725, name: "Ronda", code: "RON", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  726: { id: 726, name: "Avila", code: "AVI", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  727: { id: 727, name: "Quesada", code: "QUE", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  728: { id: 728, name: "Vilanova i la geltru", code: "VIG", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  729: { id: 729, name: "Alhaurin de la torre", code: "ALH", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  730: { id: 730, name: "Huelva", code: "HUE", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  731: { id: 731, name: "Lleida", code: "LLE", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  732: { id: 732, name: "Petrer", code: "PET", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  733: { id: 733, name: "Gava - viladecans - sant boi", code: "GVS", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  735: { id: 735, name: "Azuqueca de henares", code: "AZU", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  736: { id: 736, name: "Tenerife (santa cruz - la laguna)", code: "TFN", coords: null, zoom: 12, geojson: null, region: "Canarias", configured: false },
  737: { id: 737, name: "Masnou", code: "MAS", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  738: { id: 738, name: "Alcalá de henares y torrejón de ardoz", code: "ALC", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  740: { id: 740, name: "Playa de aro", code: "PDA", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  741: { id: 741, name: "Rincon de la victoria", code: "RDV", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  742: { id: 742, name: "Teruel", code: "TER", coords: null, zoom: 12, geojson: null, region: "Aragón", configured: false },
  743: { id: 743, name: "Sanlúcar de barrameda", code: "SDB", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  744: { id: 744, name: "Reus", code: "REU", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  745: { id: 745, name: "Ubeda", code: "UBE", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  746: { id: 746, name: "Martorell - sant andreu de la barca", code: "MAR", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  747: { id: 747, name: "Almería", code: "ALM", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  750: { id: 750, name: "Ponferrada", code: "PON", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  751: { id: 751, name: "Montcada i reixach", code: "MIR", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  752: { id: 752, name: "Javea", code: "JAV", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  753: { id: 753, name: "Sabadell", code: "SAB", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  754: { id: 754, name: "Alzira", code: "ALZ", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  755: { id: 755, name: "Terrassa", code: "TER", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  756: { id: 756, name: "Huesca", code: "HUE", coords: null, zoom: 12, geojson: null, region: "Aragón", configured: false },
  757: { id: 757, name: "Estepona", code: "EST", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  758: { id: 758, name: "Albolote", code: "ALB", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  759: { id: 759, name: "Venta de baños", code: "VDB", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  761: { id: 761, name: "Aljaraque", code: "ALJ", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  762: { id: 762, name: "Almunecar", code: "ALM", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  763: { id: 763, name: "Arteixo", code: "ART", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  764: { id: 764, name: "Ayamonte", code: "AYA", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  765: { id: 765, name: "Baena", code: "BAE", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  766: { id: 766, name: "Cambados", code: "CAM", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  768: { id: 768, name: "Benicasim", code: "BEN", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  769: { id: 769, name: "Barbastro", code: "BAR", coords: null, zoom: 12, geojson: null, region: "Aragón", configured: false },
  770: { id: 770, name: "Carmona", code: "CAR", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  771: { id: 771, name: "Coin", code: "COI", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  772: { id: 772, name: "Calatayud", code: "CAL", coords: null, zoom: 12, geojson: null, region: "Aragón", configured: false },
  773: { id: 773, name: "Archena", code: "ARC", coords: null, zoom: 12, geojson: null, region: "Murcia", configured: false },
  774: { id: 774, name: "Espartinas - umbrete", code: "ESU", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  775: { id: 775, name: "Fuensalida", code: "FUE", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  777: { id: 777, name: "Gernika", code: "GER", coords: null, zoom: 12, geojson: null, region: "País Vasco", configured: false },
  778: { id: 778, name: "Huércal-overa", code: "HUO", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  779: { id: 779, name: "Jaca", code: "JAC", coords: null, zoom: 12, geojson: null, region: "Aragón", configured: false },
  780: { id: 780, name: "Llucmajor", code: "LLU", coords: null, zoom: 12, geojson: null, region: "Baleares", configured: false },
  781: { id: 781, name: "Loeches", code: "LOE", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  782: { id: 782, name: "Mejorada del campo", code: "MJD", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  783: { id: 783, name: "Manzanares ", code: "MNZ", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  784: { id: 784, name: "Moron de la frontera", code: "MRN", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  787: { id: 787, name: "Nijar", code: "NIJ", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  788: { id: 788, name: "Onteniente", code: "ONT", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  790: { id: 790, name: "Soria", code: "SOR", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  791: { id: 791, name: "Torre del mar", code: "TDM", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  792: { id: 792, name: "Tarifa", code: "TAR", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  793: { id: 793, name: "Utrera", code: "UTR", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  794: { id: 794, name: "Villarobledo", code: "VRB", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  796: { id: 796, name: "Magaluf + palma nova", code: "MGF", coords: null, zoom: 12, geojson: null, region: "Baleares", configured: false },
  797: { id: 797, name: "Riveira", code: "RIV", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  798: { id: 798, name: "Badajoz", code: "BAD", coords: null, zoom: 12, geojson: null, region: "Extremadura", configured: false },
  799: { id: 799, name: "Santiago de compostela", code: "SCQ", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  800: { id: 800, name: "Sitges", code: "SIT", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  801: { id: 801, name: "Xativa", code: "XAT", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  802: { id: 802, name: "Torremolinos - benalmadena - churriana", code: "TBC", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  803: { id: 803, name: "Sevilla", code: "SEV", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  805: { id: 805, name: "Madrid norte (majadahonda - las rozas - boadilla - torrelodones - galapagar)", code: "MNO", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  806: { id: 806, name: "Igualada", code: "IGU", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  807: { id: 807, name: "Castelldefels", code: "CDF", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  808: { id: 808, name: "Torrelavega", code: "TLV", coords: null, zoom: 12, geojson: null, region: "Cantabria", configured: false },
  809: { id: 809, name: "Molina de segura", code: "MDS", coords: null, zoom: 12, geojson: null, region: "Murcia", configured: false },
  810: { id: 810, name: "Vilafranca del penedes", code: "VDP", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  811: { id: 811, name: "Malaga", code: "AGP", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  812: { id: 812, name: "Vigo", code: "VIG", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  813: { id: 813, name: "Bilbao", code: "BIO", coords: null, zoom: 12, geojson: null, region: "País Vasco", configured: false },
  814: { id: 814, name: "Lloret de mar", code: "LDM", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  815: { id: 815, name: "Andujar", code: "AND", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  816: { id: 816, name: "Aranjuez", code: "ARN", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  817: { id: 817, name: "Roquetas de mar", code: "RQM", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  818: { id: 818, name: "Oviedo", code: "OVD", coords: null, zoom: 12, geojson: null, region: "Asturias", configured: false },
  819: { id: 819, name: "Jaen", code: "JAE", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  820: { id: 820, name: "Santa pola", code: "SPO", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  821: { id: 821, name: "Motril", code: "MOT", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  822: { id: 822, name: "Gijon", code: "GIJ", coords: null, zoom: 12, geojson: null, region: "Asturias", configured: false },
  823: { id: 823, name: "Parla - pinto", code: "PPO", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  824: { id: 824, name: "Alcazar de san juan", code: "ASJ", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  825: { id: 825, name: "Las chafiras", code: "LCH", coords: null, zoom: 12, geojson: null, region: "Canarias", configured: false },
  826: { id: 826, name: "Velez-malaga", code: "VLZ", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  827: { id: 827, name: "Villagarcia de arosa", code: "VGA", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  828: { id: 828, name: "Logroño", code: "LOG", coords: null, zoom: 12, geojson: null, region: "La Rioja", configured: false },
  829: { id: 829, name: "Castro urdiales", code: "CST", coords: null, zoom: 12, geojson: null, region: "Cantabria", configured: false },
  830: { id: 830, name: "Molins de rei - sant vicenç del horts", code: "MRE", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  831: { id: 831, name: "Castellón de la plana", code: "CAS", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  832: { id: 832, name: "Nueva andalucia", code: "NAD", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  833: { id: 833, name: "Arrecife", code: "ACE", coords: null, zoom: 12, geojson: null, region: "Canarias", configured: false },
  834: { id: 834, name: "Alcala de guadaira", code: "ALC", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  835: { id: 835, name: "Barakaldo", code: "BRK", coords: null, zoom: 12, geojson: null, region: "País Vasco", configured: false },
  836: { id: 836, name: "Jerez de la frontera", code: "XRY", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  837: { id: 837, name: "Laredo", code: "LAR", coords: null, zoom: 12, geojson: null, region: "Cantabria", configured: false },
  838: { id: 838, name: "Puerto de andratx", code: "PDA", coords: null, zoom: 12, geojson: null, region: "Baleares", configured: false },
  839: { id: 839, name: "Águilas", code: "AGU", coords: null, zoom: 12, geojson: null, region: "Murcia", configured: false },
  840: { id: 840, name: "Alamo", code: "ALA", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  841: { id: 841, name: "Almansa", code: "ALM", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  842: { id: 842, name: "Aranda de duero", code: "ARD", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  843: { id: 843, name: "Los alcázares ", code: "LAL", coords: null, zoom: 12, geojson: null, region: "Murcia", configured: false },
  844: { id: 844, name: "Baeza", code: "BAE", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  845: { id: 845, name: "Benicarló", code: "BEN", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  846: { id: 846, name: "Betanzos", code: "BET", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  847: { id: 847, name: "Benavente", code: "BEN", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  848: { id: 848, name: "Sentmenat + caldes de montbui", code: "SCM", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  849: { id: 849, name: "Chipiona", code: "CHI", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  850: { id: 850, name: "Conil de la frontera", code: "CON", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  851: { id: 851, name: "Carrizal", code: "CRZ", coords: null, zoom: 12, geojson: null, region: "Canarias", configured: false },
  852: { id: 852, name: "Miranda de ebro", code: "MDE", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  853: { id: 853, name: "El casar", code: "ECS", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  854: { id: 854, name: "Redondela", code: "RED", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  855: { id: 855, name: "Tordera", code: "TRD", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  858: { id: 858, name: "Galdar", code: "GLD", coords: null, zoom: 12, geojson: null, region: "Canarias", configured: false },
  859: { id: 859, name: "Jumilla", code: "JUM", coords: null, zoom: 12, geojson: null, region: "Murcia", configured: false },
  860: { id: 860, name: "Olot", code: "OLO", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  861: { id: 861, name: "Manacor", code: "MAN", coords: null, zoom: 12, geojson: null, region: "Baleares", configured: false },
  862: { id: 862, name: "Montijo", code: "MTJ", coords: null, zoom: 12, geojson: null, region: "Extremadura", configured: false },
  863: { id: 863, name: "Ocaña", code: "OCA", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  864: { id: 864, name: "Puerto de alcudia", code: "PDA", coords: null, zoom: 12, geojson: null, region: "Baleares", configured: false },
  865: { id: 865, name: "Plentzia", code: "PLT", coords: null, zoom: 12, geojson: null, region: "País Vasco", configured: false },
  866: { id: 866, name: "Porrino", code: "POR", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  868: { id: 868, name: "Pozoblanco", code: "POZ", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  870: { id: 870, name: "Palafrugell + mont-ras", code: "PAL", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  871: { id: 871, name: "Requena", code: "REQ", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  872: { id: 872, name: "La roda ", code: "LRO", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  873: { id: 873, name: "Sant antoni de portmany", code: "SAP", coords: null, zoom: 12, geojson: null, region: "Baleares", configured: false },
  874: { id: 874, name: "Sant celoni", code: "SCE", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  875: { id: 875, name: "Seseña", code: "SES", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  876: { id: 876, name: "Sanxenxo", code: "SXX", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  881: { id: 881, name: "Zarauz", code: "ZAR", coords: null, zoom: 12, geojson: null, region: "País Vasco", configured: false },
  883: { id: 883, name: "San fernando", code: "SFE", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  884: { id: 884, name: "Valdemoro + ciempozuelos", code: "VDM", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  885: { id: 885, name: "Sant cugat del vallès y rubí", code: "SCV", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  886: { id: 886, name: "Arenys de mar", code: "ADM", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  887: { id: 887, name: "Manresa", code: "MAN", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  888: { id: 888, name: "Calpe", code: "CLP", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  889: { id: 889, name: "Gandia", code: "GAN", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  890: { id: 890, name: "San antonio de benageber", code: "SAB", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  891: { id: 891, name: "Ferrol y naron", code: "FER", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  892: { id: 892, name: "Ceuta", code: "CEU", coords: null, zoom: 12, geojson: null, region: "Ceuta", configured: false },
  893: { id: 893, name: "Lorca", code: "LOR", coords: null, zoom: 12, geojson: null, region: "Murcia", configured: false },
  894: { id: 894, name: "Puerto de la cruz", code: "PLC", coords: null, zoom: 12, geojson: null, region: "Canarias", configured: false },
  895: { id: 895, name: "Cadiz", code: "CAD", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  896: { id: 896, name: "Zaragoza", code: "ZAR", coords: null, zoom: 12, geojson: null, region: "Aragón", configured: false },
  897: { id: 897, name: "Esparreguera", code: "ESP", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  898: { id: 898, name: "El ejido", code: "EEJ", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  899: { id: 899, name: "Vitoria", code: "VIT", coords: null, zoom: 12, geojson: null, region: "País Vasco", configured: false },
  900: { id: 900, name: "San javier", code: "SJA", coords: null, zoom: 12, geojson: null, region: "Murcia", configured: false },
  901: { id: 901, name: "Palencia", code: "PAL", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  903: { id: 903, name: "Valdepenas", code: "VDP", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  904: { id: 904, name: "Valencia", code: "VLC", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  905: { id: 905, name: "Dos hermanas", code: "DOH", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  906: { id: 906, name: "Segovia", code: "SEG", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  907: { id: 907, name: "Linea de la concepcion", code: "LDC", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  908: { id: 908, name: "Martos", code: "MAR", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  909: { id: 909, name: "Novelda", code: "NOV", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  910: { id: 910, name: "Mahon", code: "MAH", coords: null, zoom: 12, geojson: null, region: "Baleares", configured: false },
  911: { id: 911, name: "Calella - malgrat de mar - santa susanna", code: "CAL", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  912: { id: 912, name: "León", code: "LEO", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  913: { id: 913, name: "Cullera", code: "CUL", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  915: { id: 915, name: "Arcos de la frontera", code: "ARF", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  916: { id: 916, name: "Alicante", code: "ALC", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  917: { id: 917, name: "Guadalajara", code: "GDL", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  918: { id: 918, name: "Costa de adeje", code: "ADE", coords: null, zoom: 12, geojson: null, region: "Canarias", configured: false },
  919: { id: 919, name: "Córdoba", code: "COR", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  920: { id: 920, name: "Ourense", code: "OUR", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  921: { id: 921, name: "Tres cantos", code: "TRC", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  922: { id: 922, name: "Benidorm - altea", code: "BEN", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  923: { id: 923, name: "Chiclana de la frontera", code: "CHC", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  924: { id: 924, name: "Lucena", code: "LUC", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  925: { id: 925, name: "Alcoy", code: "ALC", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  926: { id: 926, name: "Mairena del alcor", code: "MDA", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  927: { id: 927, name: "Pontevedra", code: "PON", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  928: { id: 928, name: "Figueras", code: "FIG", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  929: { id: 929, name: "Salamanca", code: "SAL", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  930: { id: 930, name: "Torredembarra", code: "TOR", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  931: { id: 931, name: "Langreo", code: "LAN", coords: null, zoom: 12, geojson: null, region: "Asturias", configured: false },
  932: { id: 932, name: "Corralejo", code: "COR", coords: null, zoom: 12, geojson: null, region: "Canarias", configured: false },
  933: { id: 933, name: "Fuengirola", code: "FUE", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  934: { id: 934, name: "Cardedeu i llinars", code: "CDL", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  935: { id: 935, name: "Alcañiz", code: "ALC", coords: null, zoom: 12, geojson: null, region: "Aragón", configured: false },
  937: { id: 937, name: "Almendralejo", code: "ALM", coords: null, zoom: 12, geojson: null, region: "Extremadura", configured: false },
  938: { id: 938, name: "Capdepera + artá", code: "CPD", coords: null, zoom: 12, geojson: null, region: "Baleares", configured: false },
  939: { id: 939, name: "Almonte", code: "ALM", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  940: { id: 940, name: "Antequera", code: "ANT", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  943: { id: 943, name: "Ciudadela", code: "CIU", coords: null, zoom: 12, geojson: null, region: "Baleares", configured: false },
  944: { id: 944, name: "Campanillas", code: "CAM", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  945: { id: 945, name: "Crevillente", code: "CRE", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  946: { id: 946, name: "Durango", code: "DUR", coords: null, zoom: 12, geojson: null, region: "País Vasco", configured: false },
  947: { id: 947, name: "Ecija", code: "ECI", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  948: { id: 948, name: "Adra + berja", code: "ADR", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  949: { id: 949, name: "Foz", code: "FOZ", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  950: { id: 950, name: "Fraga", code: "FRA", coords: null, zoom: 12, geojson: null, region: "Aragón", configured: false },
  952: { id: 952, name: "Illescas", code: "ILL", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  954: { id: 954, name: "Lebrija", code: "LEB", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  955: { id: 955, name: "Manlleu", code: "MAN", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  957: { id: 957, name: "Llanes", code: "LLA", coords: null, zoom: 12, geojson: null, region: "Asturias", configured: false },
  958: { id: 958, name: "Gozon - luanco ", code: "GOZ", coords: null, zoom: 12, geojson: null, region: "Asturias", configured: false },
  959: { id: 959, name: "Mazarrón", code: "MAZ", coords: null, zoom: 12, geojson: null, region: "Murcia", configured: false },
  960: { id: 960, name: "Monforte de lemos", code: "MFL", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  961: { id: 961, name: "Naquera", code: "NAQ", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  962: { id: 962, name: "Olias del rey", code: "OLI", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  963: { id: 963, name: "Onda", code: "OND", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  964: { id: 964, name: "Picasent -alcacer - silla", code: "PIC", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  965: { id: 965, name: "Playa blanca", code: "PLB", coords: null, zoom: 12, geojson: null, region: "Canarias", configured: false },
  966: { id: 966, name: "Peniscola", code: "PEN", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  967: { id: 967, name: "Paracuellos del jarama", code: "PDJ", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  968: { id: 968, name: "San luis de sabinillas", code: "SLS", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  969: { id: 969, name: "Sada", code: "SAD", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  971: { id: 971, name: "Totana", code: "TOT", coords: null, zoom: 12, geojson: null, region: "Murcia", configured: false },
  972: { id: 972, name: "Utebo", code: "UTE", coords: null, zoom: 12, geojson: null, region: "Aragón", configured: false },
  973: { id: 973, name: "Valls", code: "VAL", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  975: { id: 975, name: "San martin de la vega", code: "SMV", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  976: { id: 976, name: "Villena", code: "VIL", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  977: { id: 977, name: "Zafra", code: "ZAF", coords: null, zoom: 12, geojson: null, region: "Extremadura", configured: false },
  979: { id: 979, name: "Marbella", code: "MAR", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  980: { id: 980, name: "Pamplona", code: "PAM", coords: null, zoom: 12, geojson: null, region: "Navarra", configured: false },
  981: { id: 981, name: "Girona", code: "GRO", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  982: { id: 982, name: "Colmenar viejo", code: "COL", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  983: { id: 983, name: "Roses", code: "ROS", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  984: { id: 984, name: "Calafell", code: "CAL", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  985: { id: 985, name: "Vic", code: "VIC", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  986: { id: 986, name: "Puerto de sagunto", code: "PDS", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  987: { id: 987, name: "Zamora", code: "ZAM", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  988: { id: 988, name: "Denia", code: "DEN", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  989: { id: 989, name: "Tudela", code: "TUD", coords: null, zoom: 12, geojson: null, region: "Navarra", configured: false },
  990: { id: 990, name: "Getxo", code: "GET", coords: null, zoom: 12, geojson: null, region: "País Vasco", configured: false },
  991: { id: 991, name: "Orihuela", code: "ORI", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  993: { id: 993, name: "Melilla", code: "MLN", coords: null, zoom: 12, geojson: null, region: "Melilla", configured: false },
  995: { id: 995, name: "Merida", code: "MER", coords: null, zoom: 12, geojson: null, region: "Extremadura", configured: false },
  996: { id: 996, name: "Algeciras", code: "ALG", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  997: { id: 997, name: "Bayona", code: "BAY", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  998: { id: 998, name: "Mataró", code: "MAT", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  999: { id: 999, name: "Mijas", code: "MIJ", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1000: { id: 1000, name: "Puertollano", code: "PUE", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  1001: { id: 1001, name: "Burgos", code: "BUR", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  1002: { id: 1002, name: "Valladolid", code: "VLL", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  1003: { id: 1003, name: "Rota", code: "ROT", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1004: { id: 1004, name: "Albacete", code: "ALB", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  1005: { id: 1005, name: "Elche", code: "ELC", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  1007: { id: 1007, name: "Candelaria", code: "CAN", coords: null, zoom: 12, geojson: null, region: "Canarias", configured: false },
  1008: { id: 1008, name: "Aviles", code: "AVI", coords: null, zoom: 12, geojson: null, region: "Asturias", configured: false },
  1009: { id: 1009, name: "Irun", code: "IRU", coords: null, zoom: 12, geojson: null, region: "País Vasco", configured: false },
  1010: { id: 1010, name: "Cambrils", code: "CAM", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  1011: { id: 1011, name: "Lugo", code: "LUG", coords: null, zoom: 12, geojson: null, region: "Galicia", configured: false },
  1012: { id: 1012, name: "Las palmas de gran canaria", code: "LPA", coords: null, zoom: 12, geojson: null, region: "Canarias", configured: false },
  1013: { id: 1013, name: "Caceres", code: "CAC", coords: null, zoom: 12, geojson: null, region: "Extremadura", configured: false },
  1015: { id: 1015, name: "Granada", code: "GRX", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1016: { id: 1016, name: "Santander", code: "SDR", coords: null, zoom: 12, geojson: null, region: "Cantabria", configured: false },
  1017: { id: 1017, name: "Cuenca", code: "CUE", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  1018: { id: 1018, name: "Santa cruz de la palma", code: "SCP", coords: null, zoom: 12, geojson: null, region: "Canarias", configured: false },
  1019: { id: 1019, name: "Collado villalba", code: "CVL", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  1020: { id: 1020, name: "Cartagena", code: "CTG", coords: null, zoom: 12, geojson: null, region: "Murcia", configured: false },
  1021: { id: 1021, name: "Granollers", code: "GRA", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  1022: { id: 1022, name: "Tarragona", code: "TAR", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  1023: { id: 1023, name: "Aguadulce", code: "AGD", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1024: { id: 1024, name: "Puerto del carmen", code: "PDC", coords: null, zoom: 12, geojson: null, region: "Canarias", configured: false },
  1025: { id: 1025, name: "Torrevieja", code: "TOR", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  1027: { id: 1027, name: "Villanueva de la serena", code: "VLS", coords: null, zoom: 12, geojson: null, region: "Extremadura", configured: false },
  1028: { id: 1028, name: "Ciudad real", code: "CRE", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  1030: { id: 1030, name: "Amposta", code: "AMP", coords: null, zoom: 12, geojson: null, region: "Cataluña", configured: false },
  1031: { id: 1031, name: "Astorga", code: "AST", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  1032: { id: 1032, name: "Bejar", code: "BEJ", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  1034: { id: 1034, name: "Cabo de palos - la manga", code: "CPM", coords: null, zoom: 12, geojson: null, region: "Murcia", configured: false },
  1035: { id: 1035, name: "Callosa de segura", code: "CDS", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  1036: { id: 1036, name: "Cerceda", code: "CER", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  1037: { id: 1037, name: "Calahorra", code: "CAL", coords: null, zoom: 12, geojson: null, region: "La Rioja", configured: false },
  1038: { id: 1038, name: "Cala millor", code: "CAM", coords: null, zoom: 12, geojson: null, region: "Baleares", configured: false },
  1039: { id: 1039, name: "Pilar de la horadada", code: "PLH", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  1040: { id: 1040, name: "Ciudad rodrigo", code: "CDR", coords: null, zoom: 12, geojson: null, region: "Castilla y León", configured: false },
  1041: { id: 1041, name: "Eibar", code: "EIB", coords: null, zoom: 12, geojson: null, region: "País Vasco", configured: false },
  1042: { id: 1042, name: "Abarán+ blanca+  cieza", code: "ABC", coords: null, zoom: 12, geojson: null, region: "Murcia", configured: false },
  1043: { id: 1043, name: " vera - garrucha", code: "VER", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1044: { id: 1044, name: "Guadix", code: "GUA", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1045: { id: 1045, name: "Griñon", code: "GRI", coords: null, zoom: 12, geojson: null, region: "Madrid", configured: false },
  1046: { id: 1046, name: "Hellin", code: "HEL", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  1047: { id: 1047, name: "Lepe", code: "LEP", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1050: { id: 1050, name: "Nerja", code: "NER", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1051: { id: 1051, name: "Navalmoral de la mata ", code: "NAV", coords: null, zoom: 12, geojson: null, region: "Extremadura", configured: false },
  1053: { id: 1053, name: "Oliva", code: "OLI", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  1054: { id: 1054, name: "Olivenza", code: "OLI", coords: null, zoom: 12, geojson: null, region: "Extremadura", configured: false },
  1055: { id: 1055, name: "Puente genil", code: "PGE", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1056: { id: 1056, name: "Puerto real", code: "PRE", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1057: { id: 1057, name: "San jose de la rinconada ", code: "SJR", coords: null, zoom: 12, geojson: null, region: "Andalucía", configured: false },
  1059: { id: 1059, name: "Tarancon", code: "TAR", coords: null, zoom: 12, geojson: null, region: "Castilla-La Mancha", configured: false },
  1060: { id: 1060, name: "Vall de uxo", code: "VDU", coords: null, zoom: 12, geojson: null, region: "Valencia", configured: false },
  1061: { id: 1061, name: "Fakespain", code: "FAK", coords: null, zoom: 12, geojson: null, region: "Test", configured: false },
  1062: { id: 1062, name: "Pola de siero", code: "PDS", coords: null, zoom: 12, geojson: null, region: "Asturias", configured: false },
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

console.log(`[GlovoCities] 🏙️ Total de ciudades Glovo: ${CITY_STATS.total}`);
console.log(`[GlovoCities] ✅ Configuradas (con GeoJSON): ${CITY_STATS.configured}`);
console.log(`[GlovoCities] ⚠️ Sin configurar: ${CITY_STATS.unconfigured}`);
