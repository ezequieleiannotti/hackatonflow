# Guía de Despliegue en AWS App Runner

Esta guía te ayudará a desplegar FlowAI Home en AWS App Runner de forma automática.

## 📋 Requisitos Previos

### 1. Cuenta de AWS
- Tener una cuenta de AWS activa
- Acceso a la consola de AWS o AWS CLI configurado

### 2. AWS CLI Instalado
```powershell
# Verificar si AWS CLI está instalado
aws --version

# Si no está instalado, descarga desde:
# https://aws.amazon.com/cli/
```

### 3. Docker Instalado
```powershell
# Verificar si Docker está instalado
docker --version

# Si no está instalado, descarga Docker Desktop desde:
# https://www.docker.com/products/docker-desktop
```

### 4. Credenciales de AWS Configuradas
```powershell
# Configurar credenciales de AWS
aws configure

# Te pedirá:
# - AWS Access Key ID
# - AWS Secret Access Key
# - Default region name (ej: us-east-1)
# - Default output format (json)
```

## 🚀 Métodos de Despliegue

### Opción 1: Script Automático (Recomendado)

#### En Windows (PowerShell):
```powershell
cd flowai-home
.\deploy-apprunner.ps1
```

#### En Linux/Mac (Bash):
```bash
cd flowai-home
chmod +x deploy-apprunner.sh
./deploy-apprunner.sh
```

El script automáticamente:
1. ✅ Crea el repositorio ECR (Elastic Container Registry)
2. ✅ Construye la imagen Docker
3. ✅ Sube la imagen a ECR
4. ✅ Crea o actualiza el servicio de App Runner
5. ✅ Configura health checks y auto-scaling
6. ✅ Te proporciona la URL pública de tu aplicación

### Opción 2: Despliegue Manual desde la Consola de AWS

#### Paso 1: Construir y Subir la Imagen Docker

1. **Crear repositorio ECR:**
   - Ve a la consola de AWS → ECR
   - Click en "Create repository"
   - Nombre: `flowai-home`
   - Click en "Create repository"

2. **Construir y subir la imagen:**
   ```powershell
   # Autenticar con ECR
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <TU_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com
   
   # Construir imagen
   cd flowai-home
   docker build -t flowai-home:latest .
   
   # Etiquetar imagen
   docker tag flowai-home:latest <TU_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/flowai-home:latest
   
   # Subir imagen
   docker push <TU_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/flowai-home:latest
   ```

#### Paso 2: Crear Servicio en App Runner

1. **Ir a App Runner:**
   - Ve a la consola de AWS → App Runner
   - Click en "Create service"

2. **Configurar el origen:**
   - Repository type: **Container registry**
   - Provider: **Amazon ECR**
   - Container image URI: Selecciona la imagen que subiste
   - Deployment trigger: **Automatic**
   - ECR access role: Crea un nuevo rol o usa uno existente

3. **Configurar el servicio:**
   - Service name: `flowai-home`
   - Port: `3000`
   - CPU: `1 vCPU`
   - Memory: `2 GB`

4. **Configurar health check:**
   - Protocol: `HTTP`
   - Path: `/`
   - Interval: `10 seconds`
   - Timeout: `5 seconds`
   - Healthy threshold: `1`
   - Unhealthy threshold: `5`

5. **Variables de entorno (opcional):**
   Agrega las siguientes variables si es necesario:
   - `DATABASE_URL`: URL de tu base de datos PostgreSQL
   - `AWS_KIRO_ENDPOINT`: Endpoint de AWS Kiro
   - `AWS_KIRO_API_KEY`: API Key de AWS Kiro
   - `FLOW_AUTH_SERVICE_URL`: URL del servicio de autenticación

6. **Click en "Create & deploy"**

## 🔧 Configuración de Variables de Entorno

### Desde la Consola de AWS:
1. Ve a App Runner → Tu servicio
2. Click en "Configuration" → "Environment variables"
3. Click en "Edit"
4. Agrega las variables necesarias
5. Click en "Save changes"

### Desde AWS CLI:
```powershell
aws apprunner update-service `
  --service-arn <SERVICE_ARN> `
  --source-configuration "ImageRepository={ImageIdentifier=<IMAGE_URI>,ImageConfiguration={RuntimeEnvironmentVariables={DATABASE_URL=<DB_URL>,AWS_KIRO_ENDPOINT=<ENDPOINT>}}}" `
  --region us-east-1
```

## 🗄️ Configuración de Base de Datos

### Opción 1: Amazon RDS PostgreSQL

1. **Crear instancia RDS:**
   ```powershell
   aws rds create-db-instance `
     --db-instance-identifier flowai-home-db `
     --db-instance-class db.t3.micro `
     --engine postgres `
     --master-username admin `
     --master-user-password <TU_PASSWORD> `
     --allocated-storage 20 `
     --publicly-accessible `
     --region us-east-1
   ```

2. **Obtener endpoint:**
   ```powershell
   aws rds describe-db-instances `
     --db-instance-identifier flowai-home-db `
     --query "DBInstances[0].Endpoint.Address" `
     --output text
   ```

3. **Configurar variable de entorno:**
   ```
   DATABASE_URL=postgresql://admin:<PASSWORD>@<ENDPOINT>:5432/flowai_home
   ```

### Opción 2: Supabase (Gratis)

1. Ve a https://supabase.com
2. Crea un nuevo proyecto
3. Copia la "Connection String"
4. Agrégala como variable de entorno `DATABASE_URL`

### Opción 3: Neon (Gratis)

1. Ve a https://neon.tech
2. Crea un nuevo proyecto
3. Copia la "Connection String"
4. Agrégala como variable de entorno `DATABASE_URL`

## 🔄 Ejecutar Migraciones

Después de desplegar, necesitas ejecutar las migraciones de base de datos:

### Opción 1: Desde tu máquina local
```powershell
# Configurar DATABASE_URL con la URL de producción
$env:DATABASE_URL="postgresql://..."

# Ejecutar migraciones
cd flowai-home
npm run migrate
```

### Opción 2: Crear un Job en AWS
Puedes crear un script que se ejecute una vez para las migraciones.

## 📊 Monitoreo y Logs

### Ver logs en tiempo real:
```powershell
# Obtener ARN del servicio
$SERVICE_ARN = aws apprunner list-services --region us-east-1 --query "ServiceSummaryList[?ServiceName=='flowai-home'].ServiceArn" --output text

# Ver operaciones
aws apprunner list-operations --service-arn $SERVICE_ARN --region us-east-1

# Ver logs en CloudWatch
aws logs tail /aws/apprunner/flowai-home --follow --region us-east-1
```

### Desde la consola:
1. Ve a App Runner → Tu servicio
2. Click en "Logs"
3. Verás los logs en tiempo real

## 💰 Costos Estimados

### AWS App Runner:
- **Costo base:** $0.007/hora (~$5/mes) por 1 vCPU + 2GB RAM
- **Tráfico:** $0.10/GB de datos transferidos
- **Build:** $0.005/minuto de build

### Amazon RDS (db.t3.micro):
- **Instancia:** ~$15/mes
- **Almacenamiento:** $0.115/GB/mes

### Alternativas Gratuitas:
- **Supabase:** Gratis hasta 500MB de base de datos
- **Neon:** Gratis hasta 3GB de base de datos

## 🔒 Seguridad

### 1. Configurar VPC (Opcional pero recomendado):
```powershell
aws apprunner update-service `
  --service-arn <SERVICE_ARN> `
  --network-configuration "EgressConfiguration={EgressType=VPC,VpcConnectorArn=<VPC_CONNECTOR_ARN>}" `
  --region us-east-1
```

### 2. Configurar WAF (Web Application Firewall):
- Ve a AWS WAF
- Crea un Web ACL
- Asocia el Web ACL con tu servicio de App Runner

### 3. Habilitar HTTPS:
App Runner proporciona HTTPS automáticamente con certificados SSL/TLS gestionados.

## 🔄 Actualizaciones

### Actualización Automática:
Si configuraste "Automatic deployment", cada vez que subas una nueva imagen a ECR, App Runner desplegará automáticamente.

### Actualización Manual:
```powershell
# Construir nueva imagen
docker build -t flowai-home:latest .
docker tag flowai-home:latest <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/flowai-home:latest
docker push <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/flowai-home:latest

# App Runner detectará y desplegará automáticamente
```

## 🆘 Solución de Problemas

### Error: "Service is unhealthy"
- Verifica que el puerto 3000 esté configurado correctamente
- Revisa los logs en CloudWatch
- Verifica que las variables de entorno estén configuradas

### Error: "Cannot connect to database"
- Verifica que `DATABASE_URL` esté configurada correctamente
- Verifica que la base de datos esté accesible desde App Runner
- Verifica las credenciales de la base de datos

### Error: "Build failed"
- Revisa los logs de build en App Runner
- Verifica que todas las dependencias estén en `package.json`
- Verifica que el Dockerfile sea correcto

### Error: "Access denied to ECR"
- Verifica que el rol de App Runner tenga permisos para acceder a ECR
- Verifica que el rol tenga la política `AWSAppRunnerServicePolicyForECRAccess`

## 📚 Recursos Adicionales

- [Documentación de AWS App Runner](https://docs.aws.amazon.com/apprunner/)
- [Documentación de Next.js Deployment](https://nextjs.org/docs/deployment)
- [Documentación de Docker](https://docs.docker.com/)
- [Documentación de AWS CLI](https://docs.aws.amazon.com/cli/)

## 🎯 Próximos Pasos

Después de desplegar:

1. ✅ Configurar dominio personalizado (opcional)
2. ✅ Configurar AWS Kiro para recomendaciones
3. ✅ Ejecutar migraciones de base de datos
4. ✅ Agregar contenido de prueba
5. ✅ Configurar monitoreo y alertas
6. ✅ Configurar CI/CD con GitHub Actions (opcional)

## 📞 Soporte

Si tienes problemas con el despliegue:
1. Revisa los logs en CloudWatch
2. Verifica la configuración en la consola de App Runner
3. Consulta la documentación de AWS
4. Revisa el archivo `INSTALACION.md` para configuración local
