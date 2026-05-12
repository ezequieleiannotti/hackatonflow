# Sistema de Categorías y Moods - FlowAI Home

## 📋 Resumen de Mejoras

Se implementó un sistema completo de categorías de contenido y moods mejorados que coinciden perfectamente con las emociones del catálogo JSON.

---

## 🎭 Moods Mejorados (Modal "Sorpréndeme")

### Emociones Directas del Catálogo
Estos moods mapean 1:1 con las emociones del `catalogo_flowIA.json`:

1. **💥 Alta intensidad y adrenalina** → `alta_intensidad`
2. **😌 Algo relajado para desconectar** → `relajado`
3. **🎬 Volver al videoclub** → `nostalgico`
4. **😂 Tengo ganas de reírme un rato** → `divertido`
5. **😰 Suspenso y tensión** → `tenso`
6. **😍 Historias de amor** → `romantico`
7. **✨ Algo que me inspire** → `inspirador`
8. **😨 Terror y contenido oscuro** → `oscuro`
9. **📹 Documentales y contenido educativo** → `informativo`
10. **👪 Para ver en familia** → `familiar`

### Géneros Específicos
Estos moods mapean a múltiples emociones:

11. **🔥 Una buena de acción** → `alta_intensidad` + `tenso`
12. **🤣 Comedia ligera** → `divertido` + `relajado`
13. **🥺 Un buen drama** → `tenso` + `inspirador`
14. **👻 Terror del bueno** → `oscuro` + `tenso`
15. **🤖 Ciencia ficción y futurismo** → `alta_intensidad` + `tenso`
16. **🕵️ Policiales y crimen** → `tenso` + `oscuro`
17. **⚽ Deportes en vivo** → `alta_intensidad` + `tenso`

### Actividades y Contextos

18. **🤯 Basado en hechos reales** → `informativo` + `inspirador` + `tenso`
19. **🎙️ Música y musicales** → `inspirador` + `divertido`
20. **📺 Maratón de series** → `tenso` + `divertido` + `inspirador`
21. **⏱️ Algo corto (menos de 90 min)** → `divertido` + `relajado`

---

## 📚 Categorías de Contenido

### 1. TV en vivo
- **Título**: "TV en vivo"
- **Subtítulo**: "Canales transmitiendo ahora"
- **Contenido**: Todos los canales en vivo ordenados por popularidad
- **Límite**: 10-20 canales
- **Tipo**: LiveContent

### 2. Mis canales
- **Título**: "Mis canales"
- **Subtítulo**: "Tus canales favoritos"
- **Contenido**: Canales favoritos del usuario (basado en historial)
- **Límite**: 8 canales
- **Tipo**: LiveContent

### 3. Reviví las últimas 24 h en la tele
- **Título**: "Reviví las últimas 24 h en la tele"
- **Subtítulo**: "Contenido disponible para replay"
- **Contenido**: Programas en vivo recientes disponibles para replay
- **Límite**: 10 items
- **Tipo**: RecommendedItem

### 4. Top 10 películas más vistas hoy
- **Título**: "Top 10 películas más vistas hoy"
- **Subtítulo**: "Las películas más populares del momento"
- **Contenido**: Top películas por popularidad
- **Límite**: 10 películas
- **Tipo**: RecommendedItem
- **Explicación**: "#1 más vista hoy", "#2 más vista hoy", etc.

### 5. Continuar viendo
- **Título**: "Continuar viendo"
- **Subtítulo**: "Retomá donde lo dejaste"
- **Contenido**: Historial de visualización del usuario
- **Límite**: Variable (según historial)
- **Tipo**: WatchHistoryItem

### 6. Top 10 series más vistas hoy
- **Título**: "Top 10 series más vistas hoy"
- **Subtítulo**: "Las series más populares del momento"
- **Contenido**: Top series por popularidad (una por serie)
- **Límite**: 10 series
- **Tipo**: RecommendedItem
- **Explicación**: "#1 más vista hoy", "#2 más vista hoy", etc.

### 7. Mis pelis y series
- **Título**: "Mis pelis y series"
- **Subtítulo**: "Contenido seleccionado según tus gustos"
- **Contenido**: Películas y series que coinciden con géneros favoritos del usuario
- **Límite**: 15 items
- **Tipo**: RecommendedItem
- **Explicación**: "Basado en tus gustos"

### 8. Recomendadas para vos
- **Título**: "Recomendadas para vos"
- **Subtítulo**: "Basado en tu perfil · [géneros favoritos]"
- **Contenido**: Recomendaciones AI basadas en perfil completo
- **Límite**: 15 items
- **Tipo**: RecommendedItem
- **Explicación**: "85% match · Recomendado para vos"

### 9. Suscripciones que potencian tu experiencia
- **Título**: "Suscripciones que potencian tu experiencia"
- **Subtítulo**: "Descubrí más contenido con estos servicios"
- **Contenido**: Ofertas de suscripciones premium
- **Límite**: 6 suscripciones
- **Tipo**: Subscription (custom)
- **Incluye**:
  - Flow Premium
  - ESPN+
  - HBO Max
  - Paramount+
  - Star+
  - Flow Kids

---

## 🔧 Archivos Creados/Modificados

### Nuevos Archivos

1. **`lib/utils/content-categories.ts`**
   - Sistema completo de categorías
   - Funciones para cada categoría
   - `getAllCategories()` para obtener todas las categorías

2. **`lib/utils/sports-image-service.ts`**
   - Servicio de imágenes para deportes
   - Mapeo de equipos y eventos a imágenes temáticas
   - Logos de canales deportivos

### Archivos Modificados

1. **`lib/types/index.ts`**
   - 21 moods nuevos (vs 13 anteriores)
   - Categorización de moods (emotion, genre, activity)
   - Mejor alineación con emociones del catálogo

2. **`lib/utils/catalog-loader.ts`**
   - Mapeo mejorado de moods a emociones
   - Soporte para emociones directas del catálogo
   - Integración con servicio de imágenes deportivas

3. **`lib/utils/surprise-me-engine.ts`**
   - Ya existía, compatible con nuevos moods
   - Algoritmo de scoring mejorado

---

## 📊 Algoritmo de Recomendación

### Scoring Weights

```typescript
const SCORING_WEIGHTS = {
  emotion: 0.4,      // 40% - Coincidencia de emoción
  popularity: 0.3,   // 30% - Popularidad del contenido
  genre: 0.2,        // 20% - Coincidencia de género
  freshness: 0.1,    // 10% - Contenido reciente
};
```

### Bonificaciones

- **+10%**: Coincidencia de tags específicos
- **+15%**: Coincidencia con múltiples moods seleccionados
- **+30%**: Coincidencia con géneros favoritos del usuario
- **+5-10%**: Contenido reciente (últimos 2-5 años)

### Diversidad

El sistema asegura diversidad en las recomendaciones:
- Prioriza combinaciones únicas de género + emoción
- Evita repetir el mismo género consecutivamente
- Balancea popularidad con variedad

---

## 🎯 Uso del Sistema

### Obtener Todas las Categorías

```typescript
import { getAllCategories } from '@/lib/utils/content-categories';

const categories = await getAllCategories(
  ['Fútbol', 'Drama', 'Thriller'], // Géneros favoritos
  watchHistory // Historial del usuario
);

// Renderizar cada categoría
categories.forEach(category => {
  console.log(category.title);
  console.log(category.subtitle);
  console.log(category.items);
});
```

### Obtener Categoría Específica

```typescript
import { 
  getTopMoviesToday,
  getTopSeriesToday,
  getMyChannels,
  getRecommendedForYou 
} from '@/lib/utils/content-categories';

// Top películas
const topMovies = await getTopMoviesToday(10);

// Top series
const topSeries = await getTopSeriesToday(10);

// Mis canales
const myChannels = await getMyChannels(8);

// Recomendadas
const recommended = await getRecommendedForYou(
  favoriteGenres,
  watchHistory,
  15
);
```

### Filtrar por Moods

```typescript
import { getEnhancedContentByMoods } from '@/lib/utils/surprise-me-engine';

const selectedMoods = [
  { id: 'alta_intensidad', label: 'Alta intensidad', emoji: '💥' },
  { id: 'tenso', label: 'Suspenso', emoji: '😰' }
];

const content = getEnhancedContentByMoods(selectedMoods, 10);
```

---

## 🚀 Próximos Pasos

### Para Implementar en la UI

1. **Crear componente `CategoryRow`**
   ```tsx
   <CategoryRow
     title={category.title}
     subtitle={category.subtitle}
     items={category.items}
     type={category.type}
   />
   ```

2. **Actualizar `page.tsx`**
   - Cargar categorías con `getAllCategories()`
   - Renderizar cada categoría en orden
   - Agregar scroll horizontal por categoría

3. **Mejorar modal "Sorpréndeme"**
   - Mostrar 21 moods en lugar de 13
   - Agrupar por categoría (Emociones, Géneros, Actividades)
   - Permitir selección múltiple

4. **Agregar sección de Suscripciones**
   - Componente `SubscriptionCard`
   - Mostrar beneficios y precios
   - Call-to-action para suscribirse

---

## 📈 Métricas y Analytics

### Datos a Trackear

- **Moods más seleccionados**: Para mejorar recomendaciones
- **Categorías más visitadas**: Para priorizar contenido
- **Tasa de conversión por categoría**: Clicks → Reproducciones
- **Tiempo de permanencia por mood**: Engagement por tipo de contenido

### KPIs Sugeridos

- **Match Score Accuracy**: % de contenido con >70% match que se reproduce
- **Category Engagement**: Tiempo promedio en cada categoría
- **Mood Diversity**: Variedad de moods seleccionados por usuario
- **Subscription Conversion**: % de usuarios que ven suscripciones → suscriben

---

## 🎨 Diseño Visual Sugerido

### Layout de Categorías

```
┌─────────────────────────────────────────┐
│ [Título de Categoría]                   │
│ [Subtítulo descriptivo]                 │
│                                         │
│ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ →       │
│ │ 1 │ │ 2 │ │ 3 │ │ 4 │ │ 5 │         │
│ └───┘ └───┘ └───┘ └───┘ └───┘         │
└─────────────────────────────────────────┘
```

### Modal de Moods

```
┌─────────────────────────────────────────┐
│ ¿Qué te gustaría ver hoy?               │
│                                         │
│ 🎭 Emociones                            │
│ [💥] [😌] [🎬] [😂] [😰]              │
│ [😍] [✨] [😨] [📹] [👪]              │
│                                         │
│ 🎬 Géneros                              │
│ [🔥] [🤣] [🥺] [👻] [🤖]              │
│ [🕵️] [⚽]                              │
│                                         │
│ 🎯 Actividades                          │
│ [🤯] [🎙️] [📺] [⏱️]                  │
│                                         │
│ [Confirmar] [Cancelar]                  │
└─────────────────────────────────────────┘
```

---

## ✅ Checklist de Implementación

- [x] Sistema de categorías creado
- [x] Moods mejorados y alineados con catálogo
- [x] Servicio de imágenes deportivas
- [x] Algoritmo de recomendación mejorado
- [x] Documentación completa
- [ ] Componente CategoryRow
- [ ] Actualizar page.tsx con categorías
- [ ] Mejorar modal Sorpréndeme
- [ ] Componente de Suscripciones
- [ ] Tests unitarios
- [ ] Analytics y tracking

---

## 🔗 Referencias

- **Catálogo**: `catalogo_flowIA.json`
- **Emociones**: `alta_intensidad`, `relajado`, `nostalgico`, `divertido`, `tenso`, `romantico`, `inspirador`, `oscuro`, `informativo`, `familiar`
- **Tipos de contenido**: `pelicula`, `episodio`, `vivo`
- **Géneros**: Extraídos dinámicamente del catálogo
