# 🏠 FlowAI Home - Plataforma de Recomendaciones Personalizadas

## 📋 Descripción

FlowAI Home es una aplicación web de recomendaciones de contenido personalizado impulsada por IA, construida con Next.js 15, React 19, y AWS Kiro (Bedrock). Incluye una funcionalidad única "Sorpréndeme" que permite a los usuarios descubrir contenido basado en su estado de ánimo.

---

## ✅ Estado del Proyecto

### Configuración Completada:
- ✅ Proyecto Next.js 15 configurado
- ✅ Base de datos PostgreSQL con migraciones
- ✅ Integración con AWS Kiro (Bedrock)
- ✅ Configuración de Docker para producción
- ✅ Scripts de despliegue para AWS App Runner
- ✅ Documentación completa de despliegue
- ✅ Configuración de CI/CD con GitHub Actions

### Pendiente de Implementación:
- ⏳ Componentes UI (Hero, ContentCard, ProfileBar, etc.)
- ⏳ Modal "Sorpréndeme" con selección de moods
- ⏳ Lógica de reordenamiento basada en moods
- ⏳ Integración con servicio de autenticación Flow

---

## 🚀 Inicio Rápido

### Desarrollo Local

```powershell
# 1. Instalar Node.js (si no lo tienes)
.\install-node-simple.ps1

# 2. Instalar dependencias
cd flowai-home
npm install

# 3. Configurar variables de entorno
copy .env.example .env.local
# Edita .env.local con tus credenciales

# 4. Ejecutar migraciones
npm run migrate

# 5. Iniciar servidor de desarrollo
npm run dev
```

Abre http://localhost:3000 en tu navegador.

**Guía completa:** Ver `INSTALACION.md`

---

### Despliegue en AWS

#### Opción 1: AWS Amplify (Más Fácil) ⭐

```
1. Ve a https://console.aws.amazon.com/amplify/
2. Conecta tu repositorio de GitHub
3. Configura variables de entorno
4. ¡Despliega!
```

**Costo:** Gratis para proyectos pequeños  
**Tiempo:** 5 minutos  
**Guía:** Ver `DESPLIEGUE_CONSOLA_AWS.md`

#### Opción 2: AWS App Runner (Producción)

```powershell
# Con AWS CLI instalado
cd flowai-home
.\deploy-apprunner.ps1
```

**Costo:** ~$5/mes  
**Tiempo:** 10 minutos  
**Guía:** Ver `AWS_DEPLOYMENT.md`

#### Opción 3: Consola Web de AWS

```
1. Ve a https://console.aws.amazon.com/apprunner/
2. Crea un nuevo servicio
3. Sube el código o conecta GitHub
4. ¡Despliega!
```

**Guía:** Ver `DESPLIEGUE_CONSOLA_AWS.md`

---

## 📁 Estructura del Proyecto

```
flowai-home/
├── app/                          # Next.js App Router
│   ├── api/                     # API Routes
│   │   └── recommendations/     # Endpoint de recomendaciones
│   ├── globals.css              # Estilos globales
│   ├── layout.tsx               # Layout principal
│   └── page.tsx                 # Página principal
├── lib/                         # Utilidades y servicios
│   ├── db/                      # Database client y queries
│   │   ├── client.ts           # Cliente PostgreSQL
│   │   ├── migrations/         # Migraciones SQL
│   │   ├── user-profile.ts     # Queries de perfil
│   │   └── watch-history.ts    # Queries de historial
│   ├── kiro/                    # Cliente AWS Kiro
│   │   └── client.ts           # Cliente Bedrock
│   └── types/                   # TypeScript types
│       └── index.ts            # Definiciones de tipos
├── .env.example                 # Plantilla de variables de entorno
├── .gitignore                   # Archivos ignorados por Git
├── Dockerfile                   # Imagen Docker para producción
├── apprunner.yaml              # Configuración de App Runner
├── deploy-apprunner.ps1        # Script de despliegue (Windows)
├── deploy-apprunner.sh         # Script de despliegue (Linux/Mac)
├── next.config.js              # Configuración de Next.js
├── package.json                # Dependencias del proyecto
├── postcss.config.js           # Configuración de PostCSS
├── tailwind.config.ts          # Configuración de Tailwind CSS
└── tsconfig.json               # Configuración de TypeScript
```

---

## 📚 Documentación

| Documento | Descripción | Para Quién |
|-----------|-------------|------------|
| **`INICIO_RAPIDO.md`** | Guía de inicio rápido | Todos |
| **`INSTALACION.md`** | Instalación y configuración local | Desarrolladores |
| **`DESPLIEGUE_CONSOLA_AWS.md`** | Despliegue sin herramientas CLI | Principiantes |
| **`AWS_DEPLOYMENT.md`** | Guía completa de despliegue | DevOps |
| **`RESUMEN_AWS.md`** | Resumen ejecutivo de AWS | Gerentes/Líderes |
| **`flowai-home/README-DEPLOYMENT.md`** | Guía rápida de despliegue | Todos |

---

## 🛠️ Tecnologías

### Frontend
- **Next.js 15** - Framework React con App Router
- **React 19** - Biblioteca UI
- **Tailwind CSS** - Framework CSS utility-first
- **TypeScript** - Tipado estático

### Backend
- **Next.js API Routes** - Endpoints serverless
- **PostgreSQL** - Base de datos relacional
- **AWS Kiro (Bedrock)** - IA para recomendaciones

### Infraestructura
- **AWS App Runner** - Hosting serverless
- **Amazon ECR** - Registro de contenedores Docker
- **Amazon RDS / Supabase** - Base de datos PostgreSQL
- **GitHub Actions** - CI/CD

---

## 🔧 Variables de Entorno

Crea un archivo `.env.local` con las siguientes variables:

```bash
# Base de datos (REQUERIDO)
DATABASE_URL=postgresql://user:password@host:5432/flowai_home

# AWS Kiro (REQUERIDO)
AWS_REGION=us-east-1
AWS_KIRO_ENDPOINT=https://your-kiro-endpoint.amazonaws.com
AWS_KIRO_API_KEY=your-api-key-here
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key

# Flow Auth (OPCIONAL)
FLOW_AUTH_SERVICE_URL=https://auth.flow.com.ar
FLOW_AUTH_API_KEY=your-flow-auth-api-key

# Next.js (OPCIONAL)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 💰 Costos Estimados

### Desarrollo Local
- **Costo:** $0/mes
- **Requiere:** Node.js, PostgreSQL local o Supabase gratis

### Producción Mínima (Recomendada)
- **AWS Amplify:** Gratis (hasta 1000 min build/mes)
- **Supabase:** Gratis (hasta 500MB)
- **Total:** **$0/mes** 🎉

### Producción Estándar
- **AWS App Runner:** ~$5/mes (1 vCPU + 2GB)
- **Supabase:** Gratis (hasta 500MB)
- **Tráfico:** ~$1/mes (10GB)
- **Total:** **~$6/mes**

### Producción Completa
- **AWS App Runner:** ~$5/mes
- **Amazon RDS:** ~$15/mes (db.t3.micro)
- **Tráfico:** ~$1/mes
- **Total:** **~$21/mes**

---

## 🗺️ Roadmap

### Fase 1: Infraestructura ✅
- [x] Configuración de Next.js 15
- [x] Base de datos PostgreSQL
- [x] Migraciones de base de datos
- [x] Configuración de Docker
- [x] Scripts de despliegue
- [x] Documentación completa

### Fase 2: Backend (En Progreso)
- [x] API de recomendaciones
- [x] Cliente AWS Kiro
- [x] Queries de base de datos
- [ ] Integración con Flow Auth
- [ ] Cálculo de accuracy score

### Fase 3: Frontend (Pendiente)
- [ ] Componentes UI base
- [ ] Hero Section con saludo personalizado
- [ ] Content Cards
- [ ] Profile Bar
- [ ] Continue Watching
- [ ] Live Now Highlight
- [ ] Trending Bar

### Fase 4: Funcionalidad "Sorpréndeme" (Pendiente)
- [ ] Modal de selección de moods
- [ ] Lógica de reordenamiento
- [ ] Indicadores de moods activos
- [ ] Explicaciones basadas en moods

### Fase 5: Optimización (Pendiente)
- [ ] ISR caching
- [ ] Lazy loading de imágenes
- [ ] Responsive design
- [ ] Tests unitarios
- [ ] Tests de integración

---

## 🤝 Contribuir

### Implementar Tareas del Spec

Las tareas de implementación están definidas en `.kiro/specs/flowai-home/tasks.md`

Para ejecutar todas las tareas:
```powershell
# Ver las tareas pendientes
cat .kiro/specs/flowai-home/tasks.md

# Implementar manualmente siguiendo el spec
# O usar Kiro para ejecutar las tareas automáticamente
```

---

## 📞 Soporte

### Problemas Comunes

**"npm no se reconoce como comando"**
- Solución: Instala Node.js ejecutando `.\install-node-simple.ps1`

**"Cannot connect to database"**
- Solución: Verifica `DATABASE_URL` en `.env.local`
- Guía: Ver `INSTALACION.md` → Paso 4

**"Service is unhealthy" en AWS**
- Solución: Revisa los logs en CloudWatch
- Guía: Ver `AWS_DEPLOYMENT.md` → Solución de Problemas

**"Build failed" en AWS**
- Solución: Verifica que todas las dependencias estén en `package.json`
- Guía: Ver `AWS_DEPLOYMENT.md` → Solución de Problemas

### Recursos

- **Documentación Local:** Ver archivos `.md` en la raíz del proyecto
- **Spec del Proyecto:** `.kiro/specs/flowai-home/`
- **AWS Documentation:** https://docs.aws.amazon.com/
- **Next.js Documentation:** https://nextjs.org/docs

---

## 📄 Licencia

Este proyecto es privado y confidencial.

---

## 🎯 Próximos Pasos

### Para Desarrollo Local:
1. ✅ Instala Node.js: `.\install-node-simple.ps1`
2. ✅ Configura la base de datos (Supabase recomendado)
3. ✅ Ejecuta `npm install` y `npm run dev`
4. ✅ Implementa las tareas del spec

### Para Despliegue en AWS:
1. ✅ Lee `INICIO_RAPIDO.md`
2. ✅ Elige tu método de despliegue
3. ✅ Configura la base de datos
4. ✅ Despliega la aplicación
5. ✅ Ejecuta las migraciones

---

**¡Listo para comenzar! 🚀**

**Recomendación:** Empieza con desarrollo local (`npm run dev`) y luego despliega en AWS Amplify (gratis y rápido).
