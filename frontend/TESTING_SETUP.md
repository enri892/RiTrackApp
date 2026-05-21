# 🧪 Testing Setup - Configuración Manual de Ciudades

Si quieres probar el mapa sin completar el onboarding, puedes configurar las ciudades manualmente.

## Opción 1: Cachear Ciudades en LocalStorage (Temporal)

Abre la consola del navegador (F12) y ejecuta este código:

```javascript
// Para Arendel (Madrid + Canarias)
localStorage.setItem('tenant_active_cities', JSON.stringify([902, 882, 1006, 1014, 734, 749, 992, 1026, 994, 739]));

// Para Barcelona + Baleares
localStorage.setItem('tenant_active_cities', JSON.stringify([804, 978, 748]));

// Para Palma solamente
localStorage.setItem('tenant_active_cities', JSON.stringify([914]));

// Solo Madrid Capital
localStorage.setItem('tenant_active_cities', JSON.stringify([902]));
```

Luego **recarga la página** (F5).

## Opción 2: Completar el Onboarding Correctamente

1. Ve a: `http://localhost:5173/onboarding/{orgName}`
   - Reemplaza `{orgName}` con tu organización (ej: `giinc`)

2. Completa el formulario:
   - Sube el archivo `.pem`
   - Ingresa Client ID y Key ID de Glovo
   - Configura email domain, email base, name base

3. Selecciona las ciudades que quieres monitorear

4. Click en "Finalizar Configuración"

5. Serás redirigido al mapa con tus ciudades configuradas

## IDs de Ciudades Disponibles

| ID   | Ciudad              | Código | Región          |
|------|---------------------|--------|-----------------|
| 902  | Madrid Capital      | MAD    | Madrid          |
| 882  | Getafe-Leganés      | GE-LE  | Madrid          |
| 1006 | Toledo              | TLD    | Castilla-La Mancha |
| 1014 | Rivas-Arganda       | RV-AR  | Madrid          |
| 734  | Villanueva-Brunete  | VL-BR  | Madrid          |
| 749  | Telde               | TEL    | Canarias        |
| 992  | Maspalomas          | MPL    | Canarias        |
| 1026 | Arucas              | ARU    | Canarias        |
| 994  | Puerto Rico-Mogán   | PR-MG  | Canarias        |
| 739  | Vecindario          | VEC    | Canarias        |
| 804  | Barcelona           | BCN    | Cataluña        |
| 978  | Inca                | INC    | Baleares        |
| 748  | Ibiza               | IBZ    | Baleares        |
| 914  | Palma               | PAL    | Baleares        |

## Verificar Configuración

Después de configurar las ciudades, verifica que se guardaron correctamente:

```javascript
// Ver ciudades cacheadas
const cities = localStorage.getItem('tenant_active_cities');
console.log('Ciudades configuradas:', JSON.parse(cities));

// Limpiar cache (si necesitas resetear)
localStorage.removeItem('tenant_active_cities');
```

## Problemas Comunes

### ❌ Sigo viendo botones MAD, GE-LE, TLD

**Causa:** Caché del navegador mostrando versión vieja

**Solución:**
1. Limpia caché: `Ctrl + Shift + R`
2. Abre consola (F12) y revisa los logs
3. Busca mensajes que digan `[Map] ✅ Active city IDs:`
4. Si no aparece, no hay ciudades configuradas

### ❌ Error 404 en /tenant/onboarding/status

**Causa:** Es normal, el endpoint del backend aún no existe

**Solución:** El sistema usa localStorage como fallback, está OK

### ❌ Alert dice "No hay ciudades configuradas"

**Causa:** No hay datos ni en localStorage ni en backend

**Solución:** Ejecuta uno de los comandos de "Opción 1" arriba o completa el onboarding

## Arquitectura Actual

```
┌─────────────────────────────────────────────────┐
│          ONBOARDING PROCESS                      │
│  Usuario selecciona ciudades → Backend + Cache  │
└─────────────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────┐
│          TENANT SERVICE                          │
│  1. Busca en localStorage (rápido)              │
│  2. Si no existe, intenta backend               │
│  3. Si ambos fallan, array vacío                │
└─────────────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────┐
│          MAP COMPONENT                           │
│  - Carga ciudades dinámicamente                 │
│  - Muestra botones según ciudades del tenant    │
│  - NO usa configuraciones hardcodeadas          │
└─────────────────────────────────────────────────┘
```

## Logs de Debugging

Abre la consola (F12) y busca estos mensajes:

✅ **Funcionando correctamente:**
```
[Map] 🏙️ Cargando ciudades activas del tenant...
[TenantService] ✅ Active cities loaded from cache: [902, 882, ...]
[Map] ✅ Active city IDs: [902, 882, ...]
[Map] ✅ Loaded tenant cities: [{id: 902, name: "Madrid Capital", ...}, ...]
```

❌ **Sin configuración:**
```
[Map] 🏙️ Cargando ciudades activas del tenant...
[TenantService] ⚠️ No active cities found for tenant
[Map] ❌ No se encontraron ciudades activas para este tenant.
```
