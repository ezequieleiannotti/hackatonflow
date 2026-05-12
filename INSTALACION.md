# Guía de Instalación - FlowAI Home

## Paso 1: Instalar Node.js (Sin permisos de administrador)

### Opción A: Instalación Automática con Script

1. Ejecuta el script de instalación:
```powershell
.\install-nodejs.ps1
```

2. Cierra y vuelve a abrir PowerShell/Terminal

3. Verifica la instalación:
```powershell
node --version
npm --version
```

### Opción B: Instalación Manual

1. **Descarga Node.js**:
   - Ve a: https://nodejs.org/dist/v20.11.0/node-v20.11.0-win-x64.zip
   - Guarda el archivo en tu carpeta de Descargas

2. **Extrae el archivo**:
   - Haz clic derecho en el archivo ZIP → "Extraer todo..."
   - Extrae a: `C:\Users\u632681\nodejs`

3. **Agrega al PATH**:
   - Presiona `Win + R`
   - Escribe: `sysdm.cpl` y presiona Enter
   - Ve a la pestaña "Opciones avanzadas"
   - Click en "Variables de entorno"
   - En "Variables de usuario", selecciona "Path" y click "Editar"
   - Click "Nuevo" y agrega: `C:\Users\u632681\nodejs`
   - Click "Aceptar" en todas las ventanas

4. **Verifica**:
   - Cierra y vuelve a abrir PowerShell
   - Ejecuta: `node --version`

## Paso 2: Instalar Dependencias del Proyecto

Una vez que Node.js esté instalado:

```powershell
cd flowai-home
npm install
```

## Paso 3: Configurar Variables de Entorno

1. Copia el archivo de ejemplo:
```powershell
copy .env.example .env.local
```

2. Edita `.env.local` con tus credenciales:
```
DATABASE_URL=postgresql://user:password@localhost:5432/flowai_home
AWS_REGION=us-east-1
AWS_KIRO_ENDPOINT=https://tu-endpoint-aws
AWS_KIRO_API_KEY=tu-api-key
```

## Paso 4: Configurar PostgreSQL

### Opción A: PostgreSQL Local

1. Descarga PostgreSQL portable: https://www.enterprisedb.com/download-postgresql-binaries
2. Extrae en tu carpeta de usuario
3. Crea la base de datos:
```powershell
createdb flowai_home
```

### Opción B: PostgreSQL en Docker (Recomendado)

```powershell
docker run --name flowai-postgres -e POSTGRES_PASSWORD=password -e POSTGRES_DB=flowai_home -p 5432:5432 -d postgres:15
```

### Opción C: Usar un servicio cloud

- Supabase (gratis): https://supabase.com
- Neon (gratis): https://neon.tech
- Railway (gratis): https://railway.app

## Paso 5: Ejecutar Migraciones

```powershell
npm run migrate
```

## Paso 6: Iniciar el Servidor de Desarrollo

```powershell
npm run dev
```

Abre tu navegador en: http://localhost:3000

## Solución de Problemas

### "npm no se reconoce como comando"
- Node.js no está instalado o no está en el PATH
- Cierra y vuelve a abrir PowerShell después de instalar
- Verifica que `C:\Users\u632681\nodejs` esté en tu PATH

### "Cannot connect to database"
- Verifica que PostgreSQL esté corriendo
- Verifica las credenciales en `.env.local`
- Verifica que el puerto 5432 esté disponible

### "Module not found"
- Ejecuta: `npm install`
- Borra `node_modules` y ejecuta `npm install` de nuevo

### "Permission denied"
- Asegúrate de estar ejecutando desde tu carpeta de usuario
- No uses `sudo` o "Ejecutar como administrador"

## Estructura del Proyecto

```
flowai-home/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   ├── home/              # Componentes de la home
│   └── page.tsx           # Página principal
├── lib/                   # Utilidades y servicios
│   ├── db/               # Database client y queries
│   ├── kiro/             # Cliente AWS Kiro
│   └── types/            # TypeScript types
├── components/            # Componentes React reutilizables
└── public/               # Assets estáticos
```

## Próximos Pasos

Una vez que el servidor esté corriendo:

1. Implementar los componentes UI restantes
2. Configurar AWS Kiro
3. Agregar contenido de prueba
4. Probar la funcionalidad "Sorpréndeme"

## 🚀 Despliegue en AWS App Runner

¿Listo para llevar tu aplicación a producción? Tenemos todo configurado para desplegar en AWS App Runner.

### Inicio Rápido:

1. **Verificar requisitos:**
   ```powershell
   .\setup-aws.ps1
   ```

2. **Desplegar:**
   ```powershell
   cd flowai-home
   .\deploy-apprunner.ps1
   ```

3. **Configurar base de datos y variables de entorno**

### Documentación Completa:
- **Guía de Despliegue:** Ver `AWS_DEPLOYMENT.md`
- **Guía Rápida:** Ver `flowai-home/README-DEPLOYMENT.md`

### Archivos de Configuración Creados:
- ✅ `Dockerfile` - Imagen Docker optimizada
- ✅ `apprunner.yaml` - Configuración de App Runner
- ✅ `deploy-apprunner.ps1` - Script de despliegue automático
- ✅ `.github/workflows/deploy-apprunner.yml` - CI/CD con GitHub Actions

### Costos Estimados:
- **AWS App Runner:** ~$5/mes (1 vCPU + 2GB RAM)
- **Base de Datos:** Gratis con Supabase/Neon o ~$15/mes con RDS
- **Total:** $5-20/mes

## Soporte

Si tienes problemas, revisa:
- README.md
- .kiro/specs/flowai-home/ (documentación del spec)
