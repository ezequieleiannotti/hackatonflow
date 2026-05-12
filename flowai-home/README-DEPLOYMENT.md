# 🚀 Despliegue Rápido de FlowAI Home en AWS App Runner

## Inicio Rápido (5 minutos)

### Paso 1: Verificar Requisitos
```powershell
# Ejecutar script de verificación
..\setup-aws.ps1
```

### Paso 2: Desplegar
```powershell
# Desplegar automáticamente
.\deploy-apprunner.ps1
```

### Paso 3: Configurar Base de Datos
```powershell
# Opción A: Usar Supabase (Gratis)
# 1. Ve a https://supabase.com
# 2. Crea un proyecto
# 3. Copia la Connection String
# 4. Agrégala en App Runner como variable de entorno

# Opción B: Usar Amazon RDS
aws rds create-db-instance `
  --db-instance-identifier flowai-home-db `
  --db-instance-class db.t3.micro `
  --engine postgres `
  --master-username admin `
  --master-user-password TuPassword123! `
  --allocated-storage 20 `
  --publicly-accessible `
  --region us-east-1
```

### Paso 4: Ejecutar Migraciones
```powershell
# Configurar DATABASE_URL
$env:DATABASE_URL="postgresql://user:password@host:5432/flowai_home"

# Ejecutar migraciones
npm run migrate
```

¡Listo! Tu aplicación estará disponible en la URL que te proporciona App Runner.

---

## 📁 Archivos Creados

### Configuración de Docker
- `Dockerfile` - Imagen optimizada para producción
- `.dockerignore` - Archivos excluidos del build

### Scripts de Despliegue
- `deploy-apprunner.ps1` - Script de despliegue para Windows
- `deploy-apprunner.sh` - Script de despliegue para Linux/Mac

### Configuración de App Runner
- `apprunner.yaml` - Configuración del servicio
- `next.config.js` - Actualizado con output standalone

### CI/CD (Opcional)
- `.github/workflows/deploy-apprunner.yml` - GitHub Actions workflow

---

## 🔧 Configuración de Variables de Entorno

Después del despliegue, configura estas variables en App Runner:

### Variables Requeridas:
```bash
DATABASE_URL=postgresql://user:password@host:5432/flowai_home
AWS_KIRO_ENDPOINT=https://your-kiro-endpoint.amazonaws.com
AWS_KIRO_API_KEY=your-api-key-here
```

### Variables Opcionales:
```bash
FLOW_AUTH_SERVICE_URL=https://auth.flow.com.ar
FLOW_AUTH_API_KEY=your-flow-auth-api-key
AWS_REGION=us-east-1
NEXT_PUBLIC_APP_URL=https://your-app-url.awsapprunner.com
```

### Cómo agregar variables en App Runner:

#### Desde la Consola:
1. Ve a AWS App Runner → Tu servicio
2. Click en "Configuration" → "Environment variables"
3. Click en "Edit"
4. Agrega las variables
5. Click en "Save changes"

#### Desde AWS CLI:
```powershell
$SERVICE_ARN = aws apprunner list-services --region us-east-1 --query "ServiceSummaryList[?ServiceName=='flowai-home'].ServiceArn" --output text

aws apprunner update-service `
  --service-arn $SERVICE_ARN `
  --source-configuration "ImageRepository={ImageConfiguration={RuntimeEnvironmentVariables={DATABASE_URL=postgresql://...,AWS_KIRO_ENDPOINT=https://...}}}" `
  --region us-east-1
```

---

## 📊 Monitoreo

### Ver logs en tiempo real:
```powershell
# Obtener ARN del servicio
$SERVICE_ARN = aws apprunner list-services --region us-east-1 --query "ServiceSummaryList[?ServiceName=='flowai-home'].ServiceArn" --output text

# Ver logs
aws logs tail /aws/apprunner/flowai-home --follow --region us-east-1
```

### Ver estado del servicio:
```powershell
aws apprunner describe-service --service-arn $SERVICE_ARN --region us-east-1
```

---

## 🔄 Actualizar la Aplicación

### Método 1: Automático (Recomendado)
```powershell
# Simplemente ejecuta el script de nuevo
.\deploy-apprunner.ps1
```

### Método 2: Manual
```powershell
# 1. Construir nueva imagen
docker build -t flowai-home:latest .

# 2. Etiquetar
docker tag flowai-home:latest <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/flowai-home:latest

# 3. Subir
docker push <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/flowai-home:latest

# App Runner desplegará automáticamente
```

---

## 💰 Costos Estimados

### AWS App Runner:
- **Instancia (1 vCPU + 2GB):** ~$5/mes
- **Tráfico:** $0.10/GB
- **Build:** $0.005/minuto

### Base de Datos:
- **Supabase:** Gratis (hasta 500MB)
- **Neon:** Gratis (hasta 3GB)
- **Amazon RDS (db.t3.micro):** ~$15/mes

**Total estimado:** $5-20/mes dependiendo de la opción de base de datos

---

## 🆘 Solución de Problemas

### Error: "Service is unhealthy"
```powershell
# Ver logs
aws logs tail /aws/apprunner/flowai-home --follow --region us-east-1

# Verificar health check
aws apprunner describe-service --service-arn $SERVICE_ARN --query "Service.HealthCheckConfiguration"
```

### Error: "Cannot connect to database"
```powershell
# Verificar variable de entorno
aws apprunner describe-service --service-arn $SERVICE_ARN --query "Service.SourceConfiguration.ImageRepository.ImageConfiguration.RuntimeEnvironmentVariables"

# Probar conexión desde local
psql $env:DATABASE_URL
```

### Error: "Build failed"
```powershell
# Ver logs de build
aws apprunner list-operations --service-arn $SERVICE_ARN --region us-east-1

# Probar build localmente
docker build -t flowai-home:latest .
```

---

## 📚 Recursos

- [Documentación Completa](../AWS_DEPLOYMENT.md)
- [Instalación Local](../INSTALACION.md)
- [Documentación de AWS App Runner](https://docs.aws.amazon.com/apprunner/)
- [Documentación de Next.js](https://nextjs.org/docs/deployment)

---

## 🎯 Checklist de Despliegue

- [ ] AWS CLI instalado y configurado
- [ ] Docker instalado y corriendo
- [ ] Credenciales de AWS configuradas
- [ ] Base de datos PostgreSQL creada
- [ ] Variables de entorno configuradas
- [ ] Script de despliegue ejecutado
- [ ] Migraciones ejecutadas
- [ ] Aplicación accesible en la URL de App Runner
- [ ] Logs verificados sin errores
- [ ] Health check pasando

---

## 🔐 Seguridad

### Recomendaciones:
1. ✅ Usa variables de entorno para secretos (nunca en el código)
2. ✅ Habilita HTTPS (App Runner lo hace automáticamente)
3. ✅ Configura VPC para aislar la base de datos
4. ✅ Usa AWS Secrets Manager para credenciales sensibles
5. ✅ Habilita AWS WAF para protección contra ataques

### Configurar Secrets Manager:
```powershell
# Crear secreto
aws secretsmanager create-secret `
  --name flowai-home/database `
  --secret-string '{"username":"admin","password":"TuPassword123!"}' `
  --region us-east-1

# Obtener ARN del secreto
$SECRET_ARN = aws secretsmanager describe-secret --secret-id flowai-home/database --query ARN --output text

# Configurar en App Runner
# (Esto se hace desde la consola en la sección de Environment Variables)
```

---

## 📞 Soporte

Si tienes problemas:
1. Revisa los logs en CloudWatch
2. Verifica la configuración en App Runner
3. Consulta la documentación completa en `AWS_DEPLOYMENT.md`
4. Revisa los issues en GitHub

---

**¡Feliz despliegue! 🚀**
