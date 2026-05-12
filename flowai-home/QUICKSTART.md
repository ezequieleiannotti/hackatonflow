# 🚀 Inicio Rápido

Guía de 5 minutos para tener FlowAI Home corriendo localmente.

## Prerequisitos

- Node.js 18+ instalado
- PostgreSQL 14+ instalado y corriendo
- Git instalado

## Pasos

### 1. Clonar y Entrar al Proyecto

```bash
git clone https://github.com/tu-usuario/flowai-home.git
cd flowai-home
```

### 2. Instalar Dependencias

```bash
npm install
```

### 3. Configurar Variables de Entorno

```bash
# Copiar archivo de ejemplo
cp .env.example .env.local

# Editar con tus credenciales (mínimo requerido)
# DATABASE_URL=postgresql://user:password@localhost:5432/flowai_home
```

### 4. Configurar Base de Datos

```bash
# Crear base de datos
createdb flowai_home

# Ejecutar migraciones
npm run migrate
```

### 5. Iniciar Servidor

```bash
npm run dev
```

### 6. Abrir en el Navegador

Abre [http://localhost:3000](http://localhost:3000)

## 🎉 ¡Listo!

Deberías ver la home de FlowAI con contenido de ejemplo.

## Próximos Pasos

### Configurar TMDB (Opcional)

Para imágenes reales de películas/series:

1. Crea una cuenta en [TMDB](https://www.themoviedb.org/)
2. Obtén tu API key en [Settings > API](https://www.themoviedb.org/settings/api)
3. Agrega a `.env.local`:
   ```env
   TMDB_API_KEY=tu-api-key-aqui
   ```
4. Reinicia el servidor

### Configurar AWS Kiro (Opcional)

Para recomendaciones con IA:

1. Configura AWS Kiro en tu cuenta de AWS
2. Obtén las credenciales
3. Agrega a `.env.local`:
   ```env
   AWS_REGION=us-east-1
   AWS_KIRO_ENDPOINT=https://your-endpoint.amazonaws.com
   AWS_KIRO_API_KEY=your-api-key
   ```
4. Reinicia el servidor

## Probar Funcionalidades

### 1. Sistema de Moods

1. Click en el botón "Sorpréndeme"
2. Selecciona 1-3 moods (ej: 💥 Alta intensidad + ⚽ Deportes)
3. Click en "Dejate sorprender"
4. Verás contenido filtrado por tus moods

### 2. TV en Vivo

- Scroll hasta la sección "TV en Vivo"
- Verás 15 canales con imágenes variadas
- Cada canal muestra información del programa actual

### 3. Continuar Viendo

- La sección muestra contenido con progreso
- Cada item tiene una barra de progreso
- Click para continuar desde donde lo dejaste

## Solución de Problemas

### Error: "Cannot connect to database"

```bash
# Verifica que PostgreSQL esté corriendo
pg_isready

# Verifica la URL de conexión en .env.local
DATABASE_URL=postgresql://user:password@localhost:5432/flowai_home
```

### Error: "Port 3000 already in use"

```bash
# Usa otro puerto
PORT=3001 npm run dev
```

### Error: "Module not found"

```bash
# Reinstala dependencias
rm -rf node_modules package-lock.json
npm install
```

### Las imágenes no cargan

- Verifica que `TMDB_API_KEY` esté configurado
- Si no tienes API key, el sistema usará placeholders automáticamente

## Comandos Útiles

```bash
# Desarrollo
npm run dev              # Inicia servidor de desarrollo
npm run build            # Construye para producción
npm start                # Inicia servidor de producción

# Base de datos
npm run migrate          # Ejecuta migraciones
npm run db:reset         # Resetea base de datos

# Linting
npm run lint             # Ejecuta ESLint
npm run lint:fix         # Corrige errores automáticamente

# Testing
npm test                 # Ejecuta tests
npm test -- --watch      # Tests en modo watch
```

## Estructura del Proyecto

```
flowai-home/
├── app/                 # Next.js App Router
│   ├── api/            # API endpoints
│   ├── components/     # Componentes React
│   └── page.tsx        # Página principal
├── lib/                # Lógica de negocio
│   ├── db/            # Base de datos
│   ├── types/         # TypeScript types
│   └── utils/         # Utilidades
├── public/            # Assets estáticos
└── .env.local         # Variables de entorno (no commitear)
```

## Recursos

- [📖 README completo](README.md)
- [📚 Documentación](INSTALACION.md)
- [🤝 Guía de contribución](CONTRIBUTING.md)
- [🔐 Política de seguridad](SECURITY.md)

## Ayuda

¿Problemas? Abre un [issue](https://github.com/tu-usuario/flowai-home/issues) o consulta la [documentación completa](README.md).

---

**¡Disfruta construyendo con FlowAI Home!** 🎬✨
