# Arquitectura de FlowAI Home

## Estructura del Proyecto

```
flowai-home/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes (Backend)
│   │   ├── recommendations/      # Endpoint de recomendaciones
│   │   ├── watch-history/        # Endpoint de historial
│   │   └── profile/              # Endpoint de perfil
│   ├── components/               # Componentes React
│   │   ├── ContentCard.tsx       # Tarjeta de contenido
│   │   ├── HeroSection.tsx       # Sección hero
│   │   ├── ProfileBar.tsx        # Barra de perfil
│   │   ├── LiveNowHighlight.tsx  # Destacado en vivo
│   │   ├── LiveChannelsRow.tsx   # Fila de canales
│   │   ├── ContinueWatching.tsx  # Seguir viendo
│   │   ├── RecommendedContent.tsx # Recomendaciones
│   │   ├── TrendingBar.tsx       # Barra de tendencias
│   │   └── SurpriseMeModal.tsx   # Modal de moods
│   ├── globals.css               # Estilos globales
│   ├── layout.tsx                # Layout raíz
│   └── page.tsx                  # Página principal
├── lib/                          # Lógica de negocio
│   ├── db/                       # Capa de datos
│   │   ├── client.ts             # Cliente PostgreSQL
│   │   ├── user-profile.ts       # Acceso a user_profile
│   │   ├── watch-history.ts      # Acceso a watch_history
│   │   └── migrations/           # Migraciones SQL
│   ├── kiro/                     # Cliente AWS Kiro
│   │   └── client.ts             # Integración con Bedrock
│   ├── types/                    # Tipos TypeScript
│   │   └── index.ts              # Definiciones de tipos
│   └── utils/                    # Utilidades
│       ├── mock-data.ts          # Datos mock
│       └── mood-reordering.ts    # Lógica de moods
├── public/                       # Archivos estáticos
├── .env.example                  # Template de variables
├── .env.local                    # Variables de entorno (local)
├── package.json                  # Dependencias
├── tailwind.config.ts            # Configuración Tailwind
└── tsconfig.json                 # Configuración TypeScript
```

## Flujo de Datos

### 1. Carga Inicial de la Página

```
Usuario → page.tsx → useState (mock data) → Componentes UI
```

**Modo Mock (Actual):**
- Los datos se cargan desde `lib/utils/mock-data.ts`
- No requiere base de datos ni APIs externas
- Funcionalidad completa con datos de prueba

**Modo Producción (Futuro):**
```
Usuario → page.tsx → API Routes → PostgreSQL/Kiro → Componentes UI
```

### 2. Funcionalidad "Sorpréndeme"

```
Usuario click "Sorpréndeme"
  ↓
SurpriseMeModal abre
  ↓
Usuario selecciona 1-3 moods
  ↓
Usuario click "Dejate sorprender"
  ↓
handleMoodConfirm() ejecuta
  ↓
reorderContentByMoods() reordena contenido
  ↓
setRecommended() actualiza estado
  ↓
Componentes re-renderizan con nuevo contenido
```

### 3. Reordenamiento por Mood

**Algoritmo:**

1. **Obtener contenido específico del mood:**
   - Si existe en `mockMoodRecommendations[moodId]`, usar ese contenido
   - Ejemplo: mood "action" → contenido de acción

2. **Fallback - Reordenar contenido existente:**
   - Si no hay contenido específico, reordenar el actual
   - Priorizar items que coincidan con keywords del mood
   - Actualizar explicaciones con el mood seleccionado

3. **Actualizar canales en vivo:**
   - Aplicar mismo algoritmo a canales
   - Reordenar según relevancia al mood

4. **Actualizar live highlight:**
   - Usar el primer canal reordenado como destacado

## Componentes Principales

### 1. page.tsx (Página Principal)

**Responsabilidades:**
- Gestión de estado global de la aplicación
- Coordinación entre componentes
- Manejo de eventos (modal, moods)
- Integración de todas las secciones

**Estado:**
```typescript
- isModalOpen: boolean          // Modal abierto/cerrado
- activeMoods: MoodOption[]     // Moods seleccionados
- currentTime: Date             // Hora actual
- profile: ProfileResponse      // Perfil del usuario
- liveHighlight: LiveContent    // Destacado en vivo
- liveChannels: LiveContent[]   // Canales en vivo
- continueWatching: WatchHistoryItem[]  // Seguir viendo
- recommended: RecommendedItem[]        // Recomendaciones
- trending: TrendingItem        // Tendencia
```

### 2. HeroSection

**Props:**
- `userName`: Nombre del usuario
- `currentTime`: Hora actual para saludo
- `activeMoods`: Moods activos (opcional)
- `onSurpriseMeClick`: Callback para abrir modal
- `onClearMoods`: Callback para limpiar moods

**Lógica:**
- Determina saludo según hora (Buenos días/tardes/noches)
- Muestra moods activos si existen
- Botón para limpiar moods

### 3. SurpriseMeModal

**Props:**
- `isOpen`: Estado del modal
- `onClose`: Callback para cerrar
- `onConfirm`: Callback con moods seleccionados

**Estado interno:**
- `selectedMoods`: Array de moods seleccionados

**Lógica:**
- Límite de 3 moods
- Deshabilita opciones no seleccionadas cuando se alcanza el límite
- Valida que haya al menos 1 mood antes de confirmar

### 4. ContentCard

**Props:**
- `title`: Título del contenido
- `thumbnailUrl`: URL de thumbnail (opcional)
- `explanation`: Explicación de recomendación
- `contentType`: Tipo de contenido
- `progressPercentage`: Progreso (opcional)
- `isLive`: Si es contenido en vivo

**Características:**
- Muestra icono si no hay thumbnail
- Barra de progreso para contenido incompleto
- Badge "EN VIVO" para contenido live
- Hover effect con borde accent

## API Routes

### POST /api/recommendations

**Request:**
```typescript
{
  userId: string;
  moods?: string[];  // IDs de moods seleccionados
}
```

**Response:**
```typescript
{
  liveNowHighlight: LiveContent;
  liveChannels: LiveContent[];
  recommendedContent: RecommendedItem[];
  trendingContent?: TrendingItem;
}
```

**Flujo:**
1. Validar userId
2. Obtener perfil y historial de PostgreSQL
3. Construir request para Kiro con contexto temporal
4. Llamar a Kiro con timeout de 1500ms
5. Formatear respuesta
6. Retornar JSON

### GET /api/watch-history

**Query Params:**
- `userId`: ID del usuario
- `limit`: Cantidad de items (default: 3)

**Response:**
```typescript
{
  items: WatchHistoryItem[];
}
```

### POST /api/watch-history

**Request:**
```typescript
{
  userId: string;
  contentId: string;
  contentType: string;
  progressPercentage: number;
  remainingMinutes: number;
}
```

**Response:**
```typescript
{
  success: boolean;
  updatedItem: WatchHistoryItem;
}
```

**Lógica adicional:**
- Si progreso >= 90%, marca como completado
- Si era recomendado y se completó, recalcula accuracy score

### GET /api/profile

**Query Params:**
- `userId`: ID del usuario

**Response:**
```typescript
{
  userId: string;
  name: string;
  favoriteGenres: string[];
  accuracyScore?: number;
  isNewUser: boolean;
}
```

**Lógica:**
- Usuario nuevo si < 3 items en historial
- Accuracy score solo si >= 10 interacciones con recomendaciones

## Base de Datos

### Tabla: user_profile

```sql
user_id VARCHAR(255) PRIMARY KEY
name VARCHAR(255) NOT NULL
favorite_genres TEXT[]
accuracy_score DECIMAL(5,2)
created_at TIMESTAMP
updated_at TIMESTAMP
```

### Tabla: watch_history

```sql
id SERIAL PRIMARY KEY
user_id VARCHAR(255) FOREIGN KEY
content_id VARCHAR(255)
content_type VARCHAR(50)
progress_percentage DECIMAL(5,2)
remaining_minutes INTEGER
last_watched_at TIMESTAMP
was_recommended BOOLEAN
was_completed BOOLEAN
```

**Índices:**
- `idx_watch_history_user_id` en `user_id`
- `idx_watch_history_last_watched` en `(user_id, last_watched_at DESC)`
- `idx_watch_history_incomplete` en `(user_id, was_completed)` WHERE `was_completed = FALSE`

## Integración con AWS Kiro

### Cliente Kiro

**Ubicación:** `lib/kiro/client.ts`

**Funciones:**
- `getRecommendations()`: Obtiene recomendaciones con timeout
- `invokeKiro()`: Invoca modelo Bedrock
- `formatKiroPrompt()`: Formatea request como prompt
- `parseKiroResponse()`: Parsea respuesta JSON

**Timeout:**
- 1500ms configurado
- Si timeout, lanza `KiroError`
- API route maneja error y retorna fallback

**Prompt Format:**
```
You are a content recommendation AI for Flow streaming platform.

User ID: {userId}
Time of Day: {timeOfDay}
Day of Week: {dayOfWeek}
Favorite Genres: {genres}

Watch History:
- {contentId} ({contentType}): {completionRate}% completed

Current Mood Selection: {moods}
Please prioritize content matching these moods.

Provide personalized recommendations in JSON format...
```

## Estilos y Diseño

### Tailwind Configuration

**Colores personalizados:**
```typescript
'flow-dark': '#0d0d0d'      // Fondo principal
'flow-accent': '#00e5a0'     // Color accent (verde)
'flow-gray': {
  100: '#1a1a1a',            // Fondo cards
  200: '#2a2a2a',
  300: '#3a3a3a',
  400: '#555555',
  500: '#666666',            // Texto secundario
  600: '#888888',
  700: '#aaaaaa',
  800: '#cccccc',            // Texto claro
}
```

### Responsive Breakpoints

- **Mobile:** < 768px
  - Single column layout
  - Horizontal scroll en secciones
  - Touch targets 44px mínimo
  - Font size 12px

- **Tablet:** 768px - 1024px
  - Layout adaptativo
  - Más items visibles en rows

- **Desktop:** > 1024px
  - Layout completo
  - Múltiples columnas donde aplique

### Clases Utility Personalizadas

```css
.scrollbar-hide          // Oculta scrollbar pero mantiene scroll
.horizontal-scroll       // Scrollbar personalizado
```

## Performance

### Optimizaciones Implementadas

1. **React Hooks:**
   - `useState` para estado local
   - Evita re-renders innecesarios

2. **Componentes:**
   - Componentes pequeños y enfocados
   - Props tipadas con TypeScript

3. **CSS:**
   - Tailwind CSS (purge en producción)
   - Clases utility reutilizables

4. **Imágenes:**
   - Placeholders con iconos
   - Lazy loading (futuro)

### Optimizaciones Futuras

1. **ISR (Incremental Static Regeneration):**
   - Revalidación cada 300-600 segundos
   - Cache de recomendaciones

2. **Image Optimization:**
   - Next.js Image component
   - Preload de primeras 3 imágenes

3. **Code Splitting:**
   - Dynamic imports para modal
   - Lazy load de secciones below-the-fold

4. **API Caching:**
   - Redis para cache de Kiro
   - Stale-while-revalidate

## Testing (Futuro)

### Unit Tests

- Componentes individuales
- Funciones de utilidad
- Lógica de reordenamiento

### Integration Tests

- API routes
- Flujo completo de moods
- Interacción con base de datos

### E2E Tests

- Flujo de usuario completo
- Navegación
- Modal de moods

## Deployment

### Variables de Entorno Requeridas

```bash
DATABASE_URL=postgresql://...
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_KIRO_MODEL_ID=anthropic.claude-v2
```

### Build

```bash
npm run build
npm start
```

### Docker (Futuro)

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

## Monitoreo y Logs

### Logs Implementados

- Errores de API routes
- Timeouts de Kiro
- Errores de base de datos

### Métricas Futuras

- Tiempo de respuesta de APIs
- Tasa de éxito de Kiro
- Uso de moods
- Accuracy score promedio

## Seguridad

### Implementado

- Validación de inputs en API routes
- TypeScript para type safety
- Environment variables para secrets

### Futuro

- Rate limiting
- CSRF protection
- Input sanitization
- SQL injection prevention (prepared statements)
