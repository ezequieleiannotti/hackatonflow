# Sistema de Categorías Dinámicas

## 🎯 Objetivo
Crear un sistema rico de categorías que aproveche todo el catálogo disponible y se adapte dinámicamente según el contexto (normal vs mood seleccionado).

## 📊 Categorías Implementadas

### Modo Normal (Sin Mood)
Cuando el usuario no ha seleccionado ningún mood, se muestran estas categorías:

1. **TV en vivo** (20 canales)
   - Todos los canales disponibles ordenados por popularidad
   - Subtítulo: "Todos los canales disponibles ahora"

2. **Top 10 películas más vistas hoy** (10 items)
   - Las películas más populares del catálogo
   - Subtítulo: "Las películas más populares del momento"

3. **Top 10 series más vistas hoy** (10 items)
   - Las series más populares (agrupadas por nombre de serie)
   - Subtítulo: "Las series más populares del momento"

4. **Recomendadas para vos** (10 items)
   - Contenido mixto (películas y series) ordenado por popularidad
   - Subtítulo: "Contenido seleccionado según tus gustos"

### Modo Mood (Con Mood Seleccionado)
Cuando el usuario selecciona uno o más moods, las categorías se adaptan:

1. **TV en vivo para tu mood** (15 canales)
   - Canales que coinciden con el mood seleccionado
   - Subtítulo: "Canales que coinciden con tu estado de ánimo"

2. **Películas para tu mood** (10 items)
   - Películas filtradas por el mood seleccionado
   - Subtítulo: "Las mejores películas según tu estado de ánimo"

3. **Series para tu mood** (10 items)
   - Series filtradas por el mood seleccionado
   - Subtítulo: "Las mejores series según tu estado de ánimo"

4. **Top [Género]** (10 items) - *Condicional*
   - Si hay un género dominante en el mood (≥5 items), se crea una categoría específica
   - Ejemplo: "Top Terror", "Top Acción", etc.
   - Subtítulo: "Lo mejor de [género] para vos"

## 🏗️ Arquitectura

### Archivos Nuevos

#### `lib/utils/dynamic-categories.ts`
Sistema completo de categorías dinámicas con funciones para:

- `getTopMovies()` - Top películas por popularidad
- `getTopSeries()` - Top series por popularidad (agrupadas)
- `getAllLiveChannels()` - Todos los canales en vivo
- `getContentByGenre()` - Contenido filtrado por género
- `getLiveByGenre()` - Canales en vivo por género
- `getAvailableGenres()` - Lista de géneros disponibles
- `buildHomeCategories()` - Construye categorías para modo normal
- `buildMoodCategories()` - Construye categorías para modo mood

#### `app/components/CategoryRow.tsx`
Componente reutilizable para mostrar cualquier categoría:

- Maneja tanto contenido en vivo como VOD
- Scroll horizontal con diseño consistente
- Muestra título y subtítulo de la categoría
- Adapta el diseño según el tipo de contenido

### Archivos Modificados

#### `app/api/content/route.ts`
- Ahora retorna `categories` en lugar de `recommended`
- Usa `buildHomeCategories()` para generar categorías dinámicas

#### `app/api/content/mood/route.ts`
- Ahora retorna `categories` en lugar de `recommended` y `liveChannels` separados
- Usa `buildMoodCategories()` para generar categorías específicas del mood

#### `app/page.tsx`
- Reemplaza `RecommendedContent` con múltiples `CategoryRow`
- Maneja el estado de `categories` en lugar de `recommended`
- Renderiza dinámicamente todas las categorías recibidas

## 🎨 Características

### 1. Deduplicación Integrada
Todas las funciones de categorías aceptan `ImageDeduplicationService`:
```typescript
const categories = await buildHomeCategories(deduplicationService);
```
Esto garantiza que **ninguna imagen se repite** en toda la página.

### 2. Agrupación Inteligente de Series
Las series se agrupan por nombre para evitar mostrar múltiples episodios de la misma serie:
```typescript
const seriesMap = new Map<string, CatalogItem>();
episodes.forEach(episode => {
  const seriesName = episode.serie || episode.titulo;
  if (!seriesMap.has(seriesName)) {
    seriesMap.set(seriesName, episode);
  }
});
```

### 3. Categorías Condicionales
Las categorías solo se muestran si tienen contenido:
```typescript
if (topMovies.length > 0) {
  categories.push({
    id: 'top-peliculas',
    title: 'Top 10 películas más vistas hoy',
    items: topMovies,
    type: 'movies',
  });
}
```

### 4. Género Dominante Automático
En modo mood, si hay un género con ≥5 items, se crea una categoría específica:
```typescript
if (topGenre && maxCount >= 5) {
  const genreContent = await getContentByGenre(topGenre, 10, deduplicationService);
  categories.push({
    id: `top-${topGenre.toLowerCase()}`,
    title: `Top ${topGenre}`,
    items: genreContent,
    type: 'mixed',
  });
}
```

## 📈 Escalabilidad

### Fácil Agregar Nuevas Categorías
Para agregar una nueva categoría, simplemente:

1. Crea una función en `dynamic-categories.ts`:
```typescript
export async function getNewCategory(
  limit: number = 10,
  deduplicationService?: ImageDeduplicationService
): Promise<RecommendedItem[]> {
  // Tu lógica aquí
}
```

2. Agrégala a `buildHomeCategories()` o `buildMoodCategories()`:
```typescript
const newCategory = await getNewCategory(10, deduplicationService);
if (newCategory.length > 0) {
  categories.push({
    id: 'new-category',
    title: 'Nueva Categoría',
    subtitle: 'Descripción',
    items: newCategory,
    type: 'mixed',
  });
}
```

### Ejemplos de Categorías Futuras

- **Estrenos de la semana** - Filtrar por `fecha_publicacion` reciente
- **Clásicos imperdibles** - Filtrar por `anio_produccion` antiguo y alta popularidad
- **Documentales destacados** - Filtrar por género "Documental"
- **Para ver en familia** - Filtrar por emoción "familiar"
- **Maratón de [Serie]** - Todos los episodios de una serie popular
- **Deportes en vivo** - Filtrar contenido vivo por subtipo "deportes"
- **Noticias y actualidad** - Filtrar por género "Noticias"

## 🔄 Flujo de Datos

```
Usuario carga página
    ↓
GET /api/content
    ↓
createImageDeduplicationService()
    ↓
getLiveHighlight() → marca contenido usado
    ↓
getLiveChannels() → marca contenido usado
    ↓
getMockContinueWatching() → marca contenido usado
    ↓
buildHomeCategories() → genera 4 categorías
    ├─ TV en vivo (20 items)
    ├─ Top películas (10 items)
    ├─ Top series (10 items)
    └─ Recomendadas (10 items)
    ↓
Retorna JSON con categories[]
    ↓
Frontend renderiza CategoryRow por cada categoría
```

## 🎯 Beneficios

1. **Más contenido visible**: De ~15 items a ~50+ items en la home
2. **Mejor organización**: Contenido agrupado por tipo y contexto
3. **Experiencia personalizada**: Categorías que cambian según el mood
4. **Sin duplicados**: Sistema de deduplicación integrado
5. **Escalable**: Fácil agregar nuevas categorías
6. **Responsive**: Todas las categorías usan scroll horizontal
7. **Consistente**: Mismo componente para todas las categorías

## 🧪 Pruebas

### Modo Normal
1. Abre http://localhost:3000
2. Verifica que aparecen 4 categorías:
   - TV en vivo
   - Top 10 películas más vistas hoy
   - Top 10 series más vistas hoy
   - Recomendadas para vos
3. Verifica que cada categoría tiene contenido único

### Modo Mood
1. Haz clic en "Sorpréndeme"
2. Selecciona un mood (ej: "Terror")
3. Verifica que aparecen categorías específicas:
   - TV en vivo para tu mood
   - Películas para tu mood
   - Series para tu mood
   - Top Terror (si hay suficiente contenido)
4. Verifica que el contenido es relevante al mood

### Deduplicación
1. Revisa toda la página de arriba a abajo
2. Verifica que **ninguna imagen se repite**
3. Prueba con diferentes moods
4. Verifica que siempre hay contenido único

## 📝 Notas Técnicas

- Las categorías se generan **server-side** en cada request
- El orden de las categorías es fijo pero el contenido es dinámico
- La deduplicación es **por request**, no global
- Las series se agrupan por nombre para evitar duplicados
- El género dominante requiere mínimo 5 items para crear categoría

## 🚀 Próximos Pasos

- [ ] Agregar más categorías (estrenos, clásicos, etc.)
- [ ] Implementar filtros por país de origen
- [ ] Agregar categorías por estudio/distribuidor
- [ ] Implementar "Porque viste X" (recomendaciones relacionadas)
- [ ] Agregar categorías temporales (Navidad, Halloween, etc.)
- [ ] Implementar lazy loading para categorías
- [ ] Agregar analytics de qué categorías son más populares
