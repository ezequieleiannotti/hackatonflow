# Integración del Catálogo Real - FlowAI Home

## Resumen de Cambios

Se ha integrado el catálogo real de contenido (`catalogo_flowIA.json`) con 150 items (50 películas, 50 episodios, 50 canales en vivo) para reemplazar los datos mock y hacer funcionar el botón "Sorpréndeme" con contenido real.

## Archivos Creados

### 1. `lib/utils/catalog-loader.ts`
Utilidad principal para cargar y procesar el catálogo real:

**Funciones principales:**
- `getAllCatalogItems()` - Obtiene todos los items del catálogo
- `getCatalogItemsByType(tipo)` - Filtra por tipo (pelicula, episodio, vivo)
- `getCatalogItemsByEmotion(emotion)` - Filtra por emoción
- `getCatalogItemsByMood(moodId)` - Filtra por mood usando el mapeo mood→emoción
- `getLiveHighlight()` - Obtiene el canal en vivo más popular
- `getLiveChannels(limit)` - Obtiene canales en vivo ordenados por popularidad
- `getRecommendedContent(limit)` - Obtiene contenido recomendado (películas y episodios)
- `getRecommendedContentByMood(moodId, limit)` - Obtiene contenido filtrado por mood
- `getLiveChannelsByMood(moodId, limit)` - Obtiene canales en vivo filtrados por mood

**Mapeo Mood → Emoción:**
```typescript
{
  action: ['alta_intensidad', 'tenso'],
  comedy: ['divertido', 'relajado'],
  classic: ['nostalgico'],
  family: ['familiar', 'relajado'],
  drama: ['tenso', 'oscuro'],
  horror: ['tenso', 'oscuro'],
  'true-story': ['informativo', 'tenso'],
  mystery: ['tenso', 'oscuro'],
  romance: ['romantico', 'relajado'],
  music: ['inspirador', 'relajado'],
  crime: ['tenso', 'oscuro'],
  scifi: ['alta_intensidad', 'tenso'],
  documentary: ['informativo', 'inspirador'],
}
```

## Archivos Modificados

### 2. `lib/utils/mock-data.ts`
Actualizado para usar el catálogo real en lugar de datos hardcodeados:

**Antes:**
- Datos mock hardcodeados para canales, películas, series

**Después:**
- `mockLiveHighlight` - Cargado desde el catálogo (canal más popular)
- `mockLiveChannels` - Top 5 canales en vivo del catálogo
- `mockContinueWatching` - 3 items aleatorios del catálogo
- `mockRecommended` - Top 5 contenidos más populares del catálogo
- `mockTrending` - Item más popular del catálogo
- `mockMoodRecommendations` - Contenido filtrado por cada mood usando emociones del catálogo

### 3. `lib/utils/mood-reordering.ts`
Actualizado para usar el sistema de emociones del catálogo:

**Nuevas funciones:**
- `getContentByMoods(moods, limit)` - Obtiene contenido del catálogo filtrado por moods
- `getLiveChannelsByMoods(moods, limit)` - Obtiene canales del catálogo filtrados por moods
- `getEmotionsForMood(moodId)` - Obtiene las emociones asociadas a un mood

**Funciones legacy (mantenidas para compatibilidad):**
- `reorderContentByMoods()` - Ahora llama a `getContentByMoods()`
- `reorderLiveChannelsByMoods()` - Ahora llama a `getLiveChannelsByMoods()`

### 4. `app/page.tsx`
Actualizado para usar las explicaciones completas de mood:

**Cambio principal:**
- Cuando se selecciona un mood, la explicación ahora muestra el emoji y el label completo
- Ejemplo: "Porque elegiste 🤯 Basado en hechos reales" (antes mostraba solo "🤯 reales")

## Estructura del Catálogo

El archivo `catalogo_flowIA.json` contiene:

```json
{
  "version": "1.0",
  "total": 150,
  "resumen": {
    "peliculas": 50,
    "episodios": 50,
    "vivo": 50
  },
  "schema_emociones": [
    "alta_intensidad",
    "relajado",
    "nostalgico",
    "divertido",
    "tenso",
    "romantico",
    "inspirador",
    "oscuro",
    "informativo",
    "familiar"
  ],
  "catalogo": [...]
}
```

**Cada item del catálogo incluye:**
- `id` - Identificador único
- `tipo` - pelicula, episodio, o vivo
- `titulo` - Título del contenido
- `genero` - Array de géneros
- `emocion` - Una de las 10 emociones del schema
- `popularidad` - Score de popularidad (0-100)
- `sinopsis_corta` - Descripción breve
- `poster` - URL del poster
- `duracion_min` - Duración en minutos
- `canal` - Nombre del canal (para contenido en vivo)
- `emision` - Información de emisión (para contenido en vivo)
- Y muchos más campos...

## Funcionamiento del Botón "Sorpréndeme"

1. Usuario hace clic en "Sorpréndeme"
2. Se abre el modal con 13 opciones de mood
3. Usuario selecciona uno o más moods
4. El sistema:
   - Mapea el mood seleccionado a emociones del catálogo
   - Filtra el catálogo por esas emociones
   - Ordena por popularidad
   - Actualiza la home con el contenido filtrado
   - Actualiza las explicaciones con el emoji y label completo del mood

## Ejemplo de Flujo

**Usuario selecciona:** "🤯 Basado en hechos reales"

**Sistema:**
1. Mapea `true-story` → `['informativo', 'tenso']`
2. Filtra catálogo por items con `emocion: 'informativo'` o `emocion: 'tenso'`
3. Ordena por popularidad descendente
4. Toma top 5 para contenido recomendado
5. Toma top 5 para canales en vivo
6. Actualiza explicaciones: "Porque elegiste 🤯 Basado en hechos reales"

## Verificación

Para verificar que todo funciona:

1. Abrir http://localhost:3000
2. Hacer clic en "Sorpréndeme"
3. Seleccionar un mood (ej: "🤯 Basado en hechos reales")
4. Verificar que:
   - El contenido cambia
   - Las explicaciones muestran el emoji y texto completo
   - Los canales en vivo se actualizan
   - El highlight principal cambia

## Datos del Catálogo

- **Total de items:** 150
- **Películas:** 50
- **Episodios:** 50
- **Canales en vivo:** 50
- **Emociones disponibles:** 10

**Ejemplos de contenido:**
- Películas: "El viento que arrasa", "Wicked", "Conclave", "Flow"
- Canales en vivo: "Boca Juniors vs River Plate", "TN Central", "ESPN"
- Emociones: alta_intensidad, relajado, nostalgico, divertido, tenso, romantico, inspirador, oscuro, informativo, familiar

## Próximos Pasos (Opcional)

1. Agregar más filtros (por género, año, rating)
2. Implementar búsqueda en el catálogo
3. Agregar paginación para catálogos más grandes
4. Implementar caché para mejorar performance
5. Agregar analytics para tracking de moods seleccionados
