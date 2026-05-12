# Mapeo de Moods a Emociones del Catálogo

## 📊 Emociones Disponibles en el Catálogo

Según `catalogo_flowIA.json`, estas son las emociones disponibles:

1. `alta_intensidad` - Contenido de acción, adrenalina
2. `relajado` - Contenido tranquilo, para desconectar
3. `nostalgico` - Contenido clásico, retro
4. `divertido` - Comedias, entretenimiento ligero
5. `tenso` - Suspenso, thrillers, drama intenso
6. `romantico` - Historias de amor
7. `inspirador` - Contenido motivacional, superación
8. `oscuro` - Terror, contenido dark
9. `informativo` - Documentales, noticias, educativo
10. `familiar` - Contenido para toda la familia

## 🎭 Mapeo Actual de Moods

### Emociones Directas (1:1)
Estos moods mapean directamente a una emoción del catálogo:

| Mood ID | Label UI | Emoción Catálogo |
|---------|----------|------------------|
| `alta_intensidad` | "Alta intensidad y adrenalina" 💥 | `alta_intensidad` |
| `relajado` | "Algo relajado para desconectar" 😌 | `relajado` |
| `nostalgico` | "Volver al videoclub" 🎬 | `nostalgico` |
| `divertido` | "Tengo ganas de reírme un rato" 😂 | `divertido` |
| `tenso` | "Suspenso y tensión" 😰 | `tenso` |
| `romantico` | "Historias de amor" 😍 | `romantico` |
| `inspirador` | "Algo que me inspire" ✨ | `inspirador` |
| `oscuro` | "Terror y contenido oscuro" 😨 | `oscuro` |
| `informativo` | "Documentales y contenido educativo" 📹 | `informativo` |
| `familiar` | "Para ver en familia" 👪 | `familiar` |

### Géneros (Mapeo Múltiple)
Estos moods mapean a múltiples emociones para mayor cobertura:

| Mood ID | Label UI | Emociones Catálogo |
|---------|----------|-------------------|
| `action` | "Una buena de acción" 🔥 | `alta_intensidad`, `tenso` |
| `comedy` | "Comedia ligera" 🤣 | `divertido`, `relajado` |
| `drama` | "Un buen drama" 🥺 | `tenso`, `inspirador` |
| `horror` | "Terror del bueno" 👻 | `oscuro`, `tenso` |
| `scifi` | "Ciencia ficción y futurismo" 🤖 | `alta_intensidad`, `tenso` |
| `crime` | "Policiales y crimen" 🕵️ | `tenso`, `oscuro` |
| `sports` | "Deportes en vivo" ⚽ | `alta_intensidad`, `tenso` |

### Actividades (Mapeo Múltiple)
Estos moods mapean a múltiples emociones según el contexto:

| Mood ID | Label UI | Emociones Catálogo |
|---------|----------|-------------------|
| `true-story` | "Basado en hechos reales" 🤯 | `informativo`, `inspirador`, `tenso` |
| `music` | "Música y musicales" 🎙️ | `inspirador`, `divertido` |
| `binge` | "Maratón de series" 📺 | `tenso`, `divertido`, `inspirador` |
| `quick` | "Algo corto (menos de 90 min)" ⏱️ | `divertido`, `relajado` |

## 🎯 Ejemplos de Uso

### Ejemplo 1: Usuario selecciona "Terror del bueno" (horror)
```
Mood: horror
Emociones: ['oscuro', 'tenso']

Contenido que se mostrará:
- Películas con emocion: 'oscuro' o 'tenso'
- Series con emocion: 'oscuro' o 'tenso'
- TV en vivo con emocion: 'oscuro' o 'tenso'

Canales en vivo de terror:
- HBO - Maratón de Terror (oscuro)
- Cinecanal - Noche de Terror (oscuro)
- AMC - The Walking Dead Marathon (oscuro)
- Space - Viernes de Terror (oscuro)
```

### Ejemplo 2: Usuario selecciona "Alta intensidad y adrenalina"
```
Mood: alta_intensidad
Emociones: ['alta_intensidad']

Contenido que se mostrará:
- Películas con emocion: 'alta_intensidad'
- Series con emocion: 'alta_intensidad'
- TV en vivo con emocion: 'alta_intensidad'

Canales en vivo de acción:
- TNT - Acción sin límites (alta_intensidad)
- Deportes varios (alta_intensidad)
```

### Ejemplo 3: Usuario selecciona "Comedia ligera"
```
Mood: comedy
Emociones: ['divertido', 'relajado']

Contenido que se mostrará:
- Películas con emocion: 'divertido' o 'relajado'
- Series con emocion: 'divertido' o 'relajado'
- TV en vivo con emocion: 'divertido' o 'relajado'

Canales en vivo de comedia:
- FX - Comedias de culto (divertido)
- Programas de entretenimiento (divertido/relajado)
```

## 🔍 Verificación del Mapeo

### Contenido en Vivo Agregado

He agregado estos canales en vivo al catálogo para cubrir diferentes moods:

1. **LIVE0051** - HBO - Maratón de Terror
   - Género: Terror, Suspenso
   - Emoción: `oscuro`
   - Mood: `horror`, `oscuro`

2. **LIVE0052** - Cinecanal - Noche de Terror
   - Género: Terror, Thriller
   - Emoción: `oscuro`
   - Mood: `horror`, `oscuro`, `crime`

3. **LIVE0053** - AMC - The Walking Dead Marathon
   - Género: Terror, Drama
   - Emoción: `oscuro`
   - Mood: `horror`, `oscuro`, `drama`

4. **LIVE0054** - Space - Viernes de Terror
   - Género: Terror, Ciencia Ficción
   - Emoción: `oscuro`
   - Mood: `horror`, `oscuro`, `scifi`

5. **LIVE0055** - TNT - Acción sin límites
   - Género: Acción, Aventura
   - Emoción: `alta_intensidad`
   - Mood: `action`, `alta_intensidad`

6. **LIVE0056** - FX - Comedias de culto
   - Género: Comedia
   - Emoción: `divertido`
   - Mood: `comedy`, `divertido`

## ✅ Validación

Para validar que el mapeo funciona correctamente:

1. **Selecciona "Terror del bueno" (horror)**
   - Deberías ver: HBO, Cinecanal, AMC, Space en "TV en vivo para tu mood"
   - Deberías ver: Películas de terror en "Películas para tu mood"
   - Deberías ver: Series de terror en "Series para tu mood"

2. **Selecciona "Una buena de acción" (action)**
   - Deberías ver: TNT, canales deportivos en "TV en vivo para tu mood"
   - Deberías ver: Películas de acción en "Películas para tu mood"

3. **Selecciona "Comedia ligera" (comedy)**
   - Deberías ver: FX en "TV en vivo para tu mood"
   - Deberías ver: Películas/series de comedia en las categorías

## 🐛 Troubleshooting

### No aparece "TV en vivo para tu mood"
**Causa**: No hay contenido en vivo con las emociones del mood seleccionado.

**Solución**: 
- Verifica que el mood esté en `MOOD_TO_EMOTION_MAP`
- Verifica que exista contenido en vivo con esas emociones en el catálogo
- Revisa la consola del servidor para errores

### Aparece contenido incorrecto
**Causa**: El mapeo de mood a emoción no es correcto.

**Solución**:
- Revisa `MOOD_TO_EMOTION_MAP` en `catalog-loader.ts`
- Verifica que las emociones del catálogo coincidan con el schema
- Ajusta el mapeo según sea necesario

## 📝 Notas

- Un mood puede mapear a múltiples emociones para mayor cobertura
- Las emociones del catálogo son fijas (definidas en `schema_emociones`)
- Los moods de la UI son flexibles y se pueden agregar más
- El mapeo es configurable en `catalog-loader.ts`
