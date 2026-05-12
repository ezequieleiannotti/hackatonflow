# 🌐 Despliegue de FlowAI Home usando la Consola Web de AWS

## ✅ Sin necesidad de instalar AWS CLI ni Docker

Esta guía te permite desplegar FlowAI Home directamente desde la consola web de AWS, sin necesidad de instalar herramientas adicionales en tu computadora.

---

## 📋 Requisitos

- ✅ Cuenta de AWS (ya tienes credenciales configuradas)
- ✅ Código de FlowAI Home (ya lo tienes en `flowai-home/`)
- ✅ Navegador web

---

## 🚀 Método 1: Despliegue Directo con AWS Amplify (Más Fácil)

AWS Amplify puede desplegar aplicaciones Next.js directamente desde tu código, sin necesidad de Docker.

### Paso 1: Subir código a GitHub (Opcional pero recomendado)

1. **Crear repositorio en GitHub:**
   - Ve a https://github.com/new
   - Nombre: `flowai-home`
   - Visibilidad: Privado
   - Click en "Create repository"

2. **Subir código:**
   ```powershell
   cd flowai-home
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/flowai-home.git
   git push -u origin main
   ```

### Paso 2: Crear aplicación en AWS Amplify

1. **Ir a AWS Amplify:**
   - Ve a: https://console.aws.amazon.com/amplify/
   - Región: **us-west-2** (la misma de tus credenciales)

2. **Crear nueva aplicación:**
   - Click en "New app" → "Host web app"
   - Selecciona "GitHub" (o "Deploy without Git" si no subiste a GitHub)
   - Autoriza AWS Amplify a acceder a tu repositorio

3. **Configurar build:**
   - Repository: Selecciona `flowai-home`
   - Branch: `main`
   - Click en "Next"

4. **Configurar variables de entorno:**
   - Click en "Advanced settings"
   - Agrega las siguientes variables:
     ```
     DATABASE_URL=postgresql://user:password@host:5432/flowai_home
     AWS_KIRO_ENDPOINT=https://your-endpoint
     AWS_KIRO_API_KEY=your-api-key
     NODE_ENV=production
     ```
   - Click en "Next"

5. **Revisar y desplegar:**
   - Revisa la configuración
   - Click en "Save and deploy"

6. **Esperar el despliegue:**
   - El proceso toma 5-10 minutos
   - Verás el progreso en tiempo real
   - Al finalizar, tendrás una URL como: `https://main.xxxxx.amplifyapp.com`

### Ventajas de Amplify:
- ✅ No requiere Docker
- ✅ No requiere AWS CLI
- ✅ Despliegue automático en cada push
- ✅ HTTPS automático
- ✅ CDN global incluido
- ✅ Gratis para proyectos pequeños

### Costos de Amplify:
- **Build:** Primeros 1000 minutos gratis/mes
- **Hosting:** Primeros 15GB gratis/mes
- **Después:** ~$0.01/minuto de build, $0.15/GB de hosting

---

## 🚀 Método 2: AWS App Runner con Código Fuente (Sin Docker)

AWS App Runner puede construir y desplegar tu aplicación directamente desde el código fuente.

### Paso 1: Comprimir el código

```powershell
# Comprimir la carpeta flowai-home
Compress-Archive -Path flowai-home\* -DestinationPath flowai-home.zip
```

### Paso 2: Subir a S3

1. **Ir a S3:**
   - Ve a: https://s3.console.aws.amazon.com/s3/
   - Región: **us-west-2**

2. **Crear bucket:**
   - Click en "Create bucket"
   - Nombre: `flowai-home-deploy-[TU-NOMBRE]` (debe ser único)
   - Región: **us-west-2**
   - Deja las demás opciones por defecto
   - Click en "Create bucket"

3. **Subir archivo:**
   - Click en el bucket que creaste
   - Click en "Upload"
   - Arrastra `flowai-home.zip`
   - Click en "Upload"

### Paso 3: Crear servicio en App Runner

1. **Ir a App Runner:**
   - Ve a: https://console.aws.amazon.com/apprunner/
   - Región: **us-west-2**

2. **Crear servicio:**
   - Click en "Create service"

3. **Configurar origen:**
   - Repository type: **Source code repository**
   - Provider: **GitHub** (o "ECR Public" si no usas GitHub)
   - Si usas GitHub:
     - Conecta tu cuenta de GitHub
     - Selecciona el repositorio `flowai-home`
     - Branch: `main`
   - Deployment trigger: **Automatic**

4. **Configurar build:**
   - Runtime: **Node.js 20**
   - Build command: `npm install && npm run build`
   - Start command: `npm start`
   - Port: `3000`

5. **Configurar servicio:**
   - Service name: `flowai-home`
   - CPU: `1 vCPU`
   - Memory: `2 GB`
   - Environment variables:
     ```
     DATABASE_URL=postgresql://...
     AWS_KIRO_ENDPOINT=https://...
     AWS_KIRO_API_KEY=...
     NODE_ENV=production
     ```

6. **Configurar health check:**
   - Protocol: `HTTP`
   - Path: `/`
   - Interval: `10 seconds`
   - Timeout: `5 seconds`

7. **Crear y desplegar:**
   - Click en "Create & deploy"
   - Espera 10-15 minutos
   - Obtendrás una URL como: `https://xxxxx.us-west-2.awsapprunner.com`

---

## 🚀 Método 3: AWS Elastic Beanstalk (Alternativa)

### Paso 1: Preparar aplicación

1. **Crear archivo de configuración:**
   
   Crea `flowai-home/.ebextensions/nodecommand.config`:
   ```yaml
   option_settings:
     aws:elasticbeanstalk:container:nodejs:
       NodeCommand: "npm start"
   ```

2. **Comprimir:**
   ```powershell
   cd flowai-home
   Compress-Archive -Path * -DestinationPath ..\flowai-home-eb.zip
   cd ..
   ```

### Paso 2: Crear aplicación en Elastic Beanstalk

1. **Ir a Elastic Beanstalk:**
   - Ve a: https://console.aws.amazon.com/elasticbeanstalk/
   - Región: **us-west-2**

2. **Crear aplicación:**
   - Click en "Create application"
   - Application name: `flowai-home`
   - Platform: **Node.js**
   - Platform branch: **Node.js 20**
   - Application code: **Upload your code**
   - Sube `flowai-home-eb.zip`

3. **Configurar:**
   - Click en "Configure more options"
   - Software → Environment properties:
     ```
     DATABASE_URL=postgresql://...
     AWS_KIRO_ENDPOINT=https://...
     AWS_KIRO_API_KEY=...
     NODE_ENV=production
     PORT=8080
     ```

4. **Crear:**
   - Click en "Create application"
   - Espera 10-15 minutos
   - Obtendrás una URL como: `http://flowai-home.us-west-2.elasticbeanstalk.com`

---

## 🗄️ Configurar Base de Datos (Todos los métodos)

### Opción 1: Supabase (Gratis - Recomendado)

1. **Crear cuenta:**
   - Ve a: https://supabase.com
   - Click en "Start your project"
   - Crea una cuenta (puedes usar GitHub)

2. **Crear proyecto:**
   - Click en "New project"
   - Nombre: `flowai-home`
   - Database Password: Crea una contraseña segura
   - Región: **West US (Oregon)** (más cercana a us-west-2)
   - Click en "Create new project"

3. **Obtener Connection String:**
   - Ve a "Settings" → "Database"
   - Copia la "Connection string" en modo "URI"
   - Ejemplo: `postgresql://postgres:[PASSWORD]@db.xxx.supabase.co:5432/postgres`

4. **Agregar como variable de entorno:**
   - En Amplify/App Runner/Elastic Beanstalk
   - Variable: `DATABASE_URL`
   - Valor: La connection string que copiaste

### Opción 2: Neon (Gratis)

1. **Crear cuenta:**
   - Ve a: https://neon.tech
   - Click en "Sign up"

2. **Crear proyecto:**
   - Click en "Create a project"
   - Nombre: `flowai-home`
   - Región: **US West (Oregon)**

3. **Obtener Connection String:**
   - Copia la "Connection string"
   - Agrégala como `DATABASE_URL`

### Opción 3: Amazon RDS (Pago)

1. **Ir a RDS:**
   - Ve a: https://console.aws.amazon.com/rds/
   - Región: **us-west-2**

2. **Crear base de datos:**
   - Click en "Create database"
   - Engine: **PostgreSQL**
   - Template: **Free tier** (si está disponible)
   - DB instance identifier: `flowai-home-db`
   - Master username: `admin`
   - Master password: Crea una contraseña
   - DB instance class: **db.t3.micro**
   - Storage: **20 GB**
   - Public access: **Yes** (para desarrollo)
   - Click en "Create database"

3. **Obtener endpoint:**
   - Espera 5-10 minutos
   - Click en la base de datos
   - Copia el "Endpoint"
   - Connection string: `postgresql://admin:[PASSWORD]@[ENDPOINT]:5432/postgres`

---

## 🔄 Ejecutar Migraciones

Después de desplegar, necesitas ejecutar las migraciones:

### Desde tu computadora local:

```powershell
# Configurar DATABASE_URL
$env:DATABASE_URL = "postgresql://user:password@host:5432/flowai_home"

# Ejecutar migraciones
cd flowai-home
npm run migrate
```

---

## 📊 Comparación de Métodos

| Método | Facilidad | Costo | Tiempo | Recomendado |
|--------|-----------|-------|--------|-------------|
| **AWS Amplify** | ⭐⭐⭐⭐⭐ | Gratis/Bajo | 5-10 min | ✅ Sí (Principiantes) |
| **App Runner (Código)** | ⭐⭐⭐⭐ | ~$5/mes | 10-15 min | ✅ Sí (Producción) |
| **Elastic Beanstalk** | ⭐⭐⭐ | ~$10/mes | 10-15 min | Para apps grandes |
| **App Runner (Docker)** | ⭐⭐ | ~$5/mes | 15-20 min | Requiere Docker |

---

## ✅ Recomendación Final

**Para empezar rápido:** Usa **AWS Amplify**
- No requiere herramientas adicionales
- Despliegue en 5 minutos
- Gratis para proyectos pequeños
- Perfecto para desarrollo y pruebas

**Para producción:** Usa **AWS App Runner con código fuente**
- Más control sobre la configuración
- Mejor rendimiento
- Auto-scaling incluido
- Costo predecible (~$5/mes)

---

## 📞 Próximos Pasos

1. ✅ Elige un método de despliegue
2. ✅ Configura la base de datos (Supabase recomendado)
3. ✅ Despliega la aplicación
4. ✅ Ejecuta las migraciones
5. ✅ Prueba la aplicación en la URL proporcionada

---

## 🆘 Ayuda

Si tienes problemas:
1. Revisa los logs en la consola de AWS
2. Verifica las variables de entorno
3. Consulta `AWS_DEPLOYMENT.md` para más detalles
4. Revisa `RESUMEN_AWS.md` para un resumen ejecutivo

---

**¡Listo para desplegar sin instalar nada! 🚀**
