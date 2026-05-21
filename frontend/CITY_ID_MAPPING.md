# Mapeo de IDs de Ciudades (Zone ID ↔ City ID)

## Problema

Glovo utiliza **dos sistemas diferentes de IDs** para las ciudades:

1. **City ID** - Usado en contratos (`contracts[].city_id`)
2. **Zone ID** - Usado en ubicaciones (`zone.id`)

### Ejemplo: Brunete
```json
// En el contrato (City ID)
"city_id": 734

// En la zona (Zone ID)
"zone": {
  "id": 240,
  "name": "Bru"
}
```

Esto causaba que al editar riders de Brunete no se mostraran los **starting points** correctamente, porque la función buscaba por `city_id: 734` pero el rider tenía `zone.id: 240`.

## Solución

Se creó un **mapeo automático** en `src/utils/constants.js`:

### 1. Constante de Mapeo
```javascript
export const ZONE_TO_CITY_MAPPING = {
  240: 734,   // Bru -> Brunete
  402: 902,   // Madrid Capital
  382: 882,   // Getafe-Leganés
  // ... más mappings
};
```

### 2. Función Auxiliar
```javascript
export const getAllRelatedCityIds = (cityId) => {
  // Devuelve [240, 734] si recibe 240 o 734
  // Busca en ambas direcciones del mapeo
}
```

## Implementación

### Archivos Modificados

#### 1. `src/utils/constants.js`
- ✅ Agregado `ZONE_TO_CITY_MAPPING`
- ✅ Agregada función `getAllRelatedCityIds()`

#### 2. `src/components/application/riders/RiderDetailModal/RiderDetailModal.jsx`
```javascript
// ANTES
const filteredStartingPoints = allStartingPoints.filter(
  (sp) => sp.city_id === riderCityId
);

// DESPUÉS
const relatedCityIds = getAllRelatedCityIds(riderCityId);
const filteredStartingPoints = allStartingPoints.filter(
  (sp) => relatedCityIds.includes(sp.city_id)
);
```

#### 3. `src/components/application/riders/RiderCreateModal/RiderCreateModal.jsx`
- ✅ Mismo cambio al seleccionar ciudad
- ✅ Mismo cambio al mostrar starting points

## Beneficios

1. ✅ **No modifica `companies.js`** - La configuración de ciudades permanece intacta
2. ✅ **Automático** - Solo necesitas agregar el mapeo una vez en `constants.js`
3. ✅ **Bidireccional** - Funciona si el rider tiene zone_id o city_id
4. ✅ **Escalable** - Fácil agregar nuevas ciudades al mapeo
5. ✅ **Centralized** - Un solo lugar para mantener los mappings

## Cómo Agregar Nuevas Ciudades

Si encuentras una nueva combinación de zone_id ↔ city_id:

```javascript
// En src/utils/constants.js
export const ZONE_TO_CITY_MAPPING = {
  // ... mappings existentes

  999: 1999,  // NuevaZoneID: NuevaCityID
};
```

No necesitas cambiar nada más. El sistema lo detectará automáticamente.

## Testing

Para probar que funciona:

1. Abre un rider de Brunete (zone_id: 240 o city_id: 734)
2. Haz clic en "Modificar"
3. Verifica que se muestren los starting points:
   - Bru_3453
   - Bru_3348
   - Brunete

Si ves los starting points, ¡funciona! ✅

## Notas Técnicas

- La función `getAllRelatedCityIds()` usa un `Set` para evitar duplicados
- Busca en ambas direcciones del mapeo
- Siempre incluye el ID original en el resultado
- Ejemplo: `getAllRelatedCityIds(240)` → `[240, 734]`
