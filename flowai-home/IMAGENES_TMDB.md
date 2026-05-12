# Configuración de Imágenes con TMDB

Este proyecto usa **The Movie Database (TMDB)** para obtener imágenes reales de películas, series y programas de TV.

## ¿Por qué TMDB?

TMDB es una base de datos gratuita y completa de contenido audiovisual que proporciona:
- Imágenes de alta calidad (posters, backdrops)
- Información actualizada de películas y series
- API gratuita con límite generoso (hasta 1,000 requests por día)
- Soporte para múltiples idiomas

## Cómo obtener tu API Key de TMDB

### Paso 1: Crear una cuenta
1. Ve a [https://www.themoviedb.org/signup](https://www.themoviedb.org/signup)
2. Completa el formulario de registro
3. Verifica tu email

### Paso 2: Solicitar una API Key
1. Inicia sesión en TMDB
2. Ve a tu perfil (click en tu avatar arriba a la derecha)
3. Selecciona **Settings** (Configuración)
4. En el menú lateral, selecciona **API**
5. Click en **Create** o **Request an API Key**
6. Selecciona **Developer** (para uso personal/desarrollo)
7. Acepta los términos de uso
8. Completa el formulario:
   - **Application Name**: FlowAI Home (o el nombre que prefieras)
   - **Application URL**: http://localhost:3000 (o tu URL)
   - **Application Summary**: Aplicación de recomendaciones de contenido audiovisual
9. Click en **Submit**

### Paso 3: Copiar tu API Key
1. Una vez aprobada (es instantáneo), verás tu **API Key (v3 auth)**
2. Copia la clave completa

### Paso 4: Configurar en el proyecto
1. Abre el archivo `.env.local` en la raíz del proyecto `flowai-home/`
2. Agrega tu API key:
   ```
   TMDB_API_KEY=tu-api-key-aqui
   ```
3. Guarda el archivo
4. Reinicia el servidor de desarrollo si está corriendo

## Ejemplo de .env.local

```bash
# TMDB API Configuration
TMDB_API_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6

# Otras configuraciones...
DATABASE_URL=postgresql://user:password@localhost:5432/flowai_home
```

## ¿Qué pasa si no configuro TMDB_API_KEY?

Si no configuras la API key:
- La aplicación seguirá funcionando normalmente
- Se mostrarán imágenes placeholder (placeholders de colores) en lugar de posters reales
- Verás un warning en la consola: `TMDB_API_KEY not configured, using placeholder images`

## Límites de la API

La API gratuita de TMDB tiene los siguientes límites:
- **1,000 requests por día** (más que suficiente para desarrollo)
- **40 requests por 10 segundos**

El proyecto implementa caché en memoria para minimizar las llamadas a la API.

## Cómo funciona

1. Cuando se carga contenido, el sistema busca en TMDB usando el título original de la película/serie
2. Si encuentra un match, descarga la URL del poster
3. La URL se cachea en memoria para evitar búsquedas repetidas
4. Si no encuentra match o no hay API key, usa un placeholder

## Troubleshooting

### No veo imágenes
1. Verifica que tu API key esté correctamente configurada en `.env.local`
2. Revisa la consola del navegador y del servidor para errores
3. Asegúrate de haber reiniciado el servidor después de agregar la API key

### Error 401 Unauthorized
- Tu API key es inválida o expiró
- Genera una nueva API key en TMDB

### Error 429 Too Many Requests
- Has excedido el límite de requests
- Espera unos minutos antes de volver a intentar
- El caché debería prevenir esto en uso normal

## Recursos adicionales

- [Documentación oficial de TMDB API](https://developers.themoviedb.org/3)
- [Términos de uso de TMDB](https://www.themoviedb.org/terms-of-use)
- [Foro de soporte de TMDB](https://www.themoviedb.org/talk)
