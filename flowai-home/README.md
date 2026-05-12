# FlowAI Home 🎬

> Plataforma de streaming personalizada con IA que utiliza AWS Kiro para generar recomendaciones inteligentes de contenido.

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8)](https://tailwindcss.com/)

## 🌟 Características

- **🤖 IA Personalizada**: Recomendaciones inteligentes con AWS Kiro
- **🎭 21 Moods**: Sistema de estados de ánimo para descubrir contenido
- **📺 TV en Vivo**: 15 canales con imágenes variadas y recomendaciones
- **🖼️ Imágenes Reales**: Integración con TMDB para posters de películas/series
- **⚡ Performance**: ISR caching para carga sub-2 segundos
- **📱 Mobile-First**: Diseño responsive optimizado para todos los dispositivos
- **🎨 20 Imágenes Deportivas**: Pool variado para eventos en vivo

## 📋 Requisitos Previos

- Node.js 18+ 
- npm o yarn
- PostgreSQL 14+
- Cuenta de AWS con acceso a Kiro (opcional)
- API Key de TMDB (opcional, para imágenes reales)

## 🛠️ Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/flowai-home.git
cd flowai-home
```

### 2. Instalar dependencias

```bash
npm install
# o
yarn install
```

### 3. Configurar variables de entorno

Copia el archivo de ejemplo y configura tus credenciales:

```bash
cp .env.example .env.local
```

Edita `.env.local` con tus credenciales:

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/flowai_home

# AWS Kiro (opcional)
AWS_REGION=us-east-1
AWS_KIRO_ENDPOINT=https://your-kiro-endpoint.amazonaws.com
AWS_KIRO_API_KEY=your-api-key-here

# TMDB (opcional - para imágenes reales)
TMDB_API_KEY=your-tmdb-api-key-here
```

### 4. Configurar la base de datos

```bash
# Crear la base de datos
createdb flowai_home

# Ejecutar migraciones
npm run migrate
```

### 5. Iniciar el servidor de desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 📚 Documentación

- [📖 Guía de Instalación](INSTALACION.md)
- [🏗️ Arquitectura](ARQUITECTURA.md)
- [🎭 Sistema de Moods y Categorías](SISTEMA_CATEGORIAS_MOODS.md)
- [🖼️ Sistema de Imágenes](IMAGENES_TMDB.md)
- [📺 Mejoras de TV en Vivo](MEJORA_TV_EN_VIVO.md)
- [🎨 Pool de Imágenes Variadas](MEJORA_IMAGENES_VARIADAS.md)
- [🔧 Cómo Funciona el Pool](COMO_FUNCIONA_POOL_IMAGENES.md)
- [📝 Resumen de Mejoras](RESUMEN_FINAL_MEJORAS.md)

## 🎯 Características Principales

### Sistema de Moods

21 moods organizados en 3 categorías:

**Emociones** (10):
- 💥 Alta intensidad
- 😌 Relajado
- 🎬 Nostálgico
- 😂 Divertido
- 😰 Tenso
- 😍 Romántico
- ✨ Inspirador
- 😨 Oscuro
- 📹 Informativo
- 👪 Familiar

**Géneros** (7):
- 🔥 Acción
- 🤣 Comedia
- 🥺 Drama
- 👻 Terror
- 🤖 Sci-Fi
- 🕵️ Crimen
- ⚽ Deportes

**Actividades** (4):
- 🤯 Hechos reales
- 🎙️ Música
- 📺 Maratón
- ⏱️ Corto

### Sistema de Imágenes

- **TMDB Integration**: Imágenes reales de películas y series
- **Sports Images**: 20 imágenes variadas para eventos deportivos
- **Placeholders**: Imágenes generadas automáticamente cuando no hay disponibles
- **Caching**: Sistema de caché en memoria para optimizar rendimiento

### TV en Vivo

- 15 canales recomendados basados en moods seleccionados
- Imágenes variadas con rotación consistente
- Cobertura de múltiples deportes
- Información en tiempo real

## 🏗️ Arquitectura

```
flowai-home/
├── app/                      # Next.js App Router
│   ├── api/                  # API Routes
│   │   ├── content/          # Endpoints de contenido
│   │   ├── profile/          # Perfil de usuario
│   │   ├── recommendations/  # Recomendaciones IA
│   │   └── watch-history/    # Historial
│   ├── components/           # Componentes React
│   └── page.tsx              # Página principal
├── lib/                      # Lógica de negocio
│   ├── db/                   # Acceso a base de datos
│   ├── kiro/                 # Cliente AWS Kiro
│   ├── types/                # TypeScript types
│   └── utils/                # Utilidades
│       ├── catalog-loader.ts
│       ├── content-categories.ts
│       ├── image-service.ts
│       ├── sports-image-service.ts
│       └── surprise-me-engine.ts
└── public/                   # Archivos estáticos
```

## 🔧 Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Inicia servidor de desarrollo

# Producción
npm run build        # Construye para producción
npm start            # Inicia servidor de producción

# Base de datos
npm run migrate      # Ejecuta migraciones

# Linting
npm run lint         # Ejecuta ESLint
```

## 🌐 Deployment

### Vercel (Recomendado)

1. Conecta tu repositorio de GitHub con Vercel
2. Configura las variables de entorno en el dashboard de Vercel
3. Deploy automático en cada push a main

### Docker

```bash
# Construir imagen
docker build -t flowai-home .

# Ejecutar contenedor
docker run -p 3000:3000 --env-file .env.local flowai-home
```

### AWS App Runner

Ver [README-DEPLOYMENT.md](README-DEPLOYMENT.md) para instrucciones detalladas.

## 🔐 Seguridad

- ✅ Variables de entorno para credenciales
- ✅ `.env.local` excluido de Git
- ✅ API keys nunca expuestas al cliente
- ✅ Validación de entrada en API routes
- ✅ Rate limiting en endpoints públicos

## 🤝 Contribuir

Las contribuciones son bienvenidas! Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Changelog

Ver [RESUMEN_FINAL_MEJORAS.md](RESUMEN_FINAL_MEJORAS.md) para el historial completo de cambios.

### Versión 1.1.0 (2026-05-12)

- ✨ Pool de 20 imágenes variadas para TV en vivo
- ✨ Sistema de rotación consistente basado en hash
- ✨ 15 canales de TV en vivo con moods
- ✨ 21 moods organizados en categorías
- ✨ Integración con TMDB para imágenes reales
- ✨ Sistema de categorías de contenido

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## 🙏 Agradecimientos

- [Next.js](https://nextjs.org/) - Framework React
- [TMDB](https://www.themoviedb.org/) - API de imágenes de películas
- [Unsplash](https://unsplash.com/) - Imágenes deportivas
- [AWS Kiro](https://aws.amazon.com/) - Motor de recomendaciones IA
- [Tailwind CSS](https://tailwindcss.com/) - Framework CSS

---

⭐ Si este proyecto te fue útil, considera darle una estrella en GitHub!
