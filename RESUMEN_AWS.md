# 📋 Resumen: Configuración de AWS App Runner para FlowAI Home

## ✅ Archivos Creados

### 1. Configuración de Docker
| Archivo | Ubicación | Descripción |
|---------|-----------|-------------|
| `Dockerfile` | `flowai-home/Dockerfile` | Imagen Docker multi-stage optimizada para producción |
| `.dockerignore` | `flowai-home/.dockerignore` | Archivos excluidos del build de Docker |

### 2. Configuración de AWS App Runner
| Archivo | Ubicación | Descripción |
|---------|-----------|-------------|
| `apprunner.yaml` | `flowai-home/apprunner.yaml` | Configuración del servicio de App Runner |
| `next.config.js` | `flowai-home/next.config.js` | Actualizado con `output: 'standalone'` para Docker |

### 3. Scripts de Despliegue
| Archivo | Ubicación | Descripción |
|---------|-----------|-------------|
| `deploy-apprunner.ps1` | `flowai-home/deploy-apprunner.ps1` | Script automático de despliegue para Windows |
| `deploy-apprunner.sh` | `flowai-home/deploy-apprunner.sh` | Script automático de despliegue para Linux/Mac |
| `setup-aws.ps1` | `setup-aws.ps1` | Script de verificación y configuración inicial |

### 4. CI/CD (Opcional)
| Archivo | Ubicación | Descripción |
|---------|-----------|-------------|
| `deploy-apprunner.yml` | `flowai-home/.github/workflows/deploy-apprunner.yml` | GitHub Actions workflow para despliegue automático |

### 5. Documentación
| Archivo | Ubicación | Descripción |
|---------|-----------|-------------|
| `AWS_DEPLOYMENT.md` | `AWS_DEPLOYMENT.md` | Guía completa de despliegue en AWS |
| `README-DEPLOYMENT.md` | `flowai-home/README-DEPLOYMENT.md` | Guía rápida de despliegue |
| `INSTALACION.md` | `INSTALACION.md` | Actualizado con sección de AWS |

---

## 🚀 Cómo Desplegar (3 Pasos)

### Paso 1: Verificar Requisitos
```powershell
# Ejecutar desde la raíz del proyecto
.\setup-aws.ps1
```

Este script verifica:
- ✅ AWS CLI instalado
- ✅ Docker instalado
- ✅ Credenciales de AWS configuradas
- ✅ Región de AWS configurada

### Paso 2: Desplegar la Aplicación
```powershell
# Ir al directorio del proyecto
cd flowai-home

# Ejecutar script de despliegue
.\deploy-apprunner.ps1
```

El script automáticamente:
1. Crea el repositorio ECR (si no existe)
2. Construye la imagen Docker
3. Sube la imagen a ECR
4. Crea/actualiza el servicio de App Runner
5. Configura health checks y auto-scaling
6. Te proporciona la URL pública

### Paso 3: Configurar Variables de Entorno

#### Opción A: Desde la Consola de AWS
1. Ve a AWS App Runner → `flowai-home`
2. Click en "Configuration" → "Environment variables"
3. Agrega las variables necesarias:
   - `DATABASE_URL`
   - `AWS_KIRO_ENDPOINT`
   - `AWS_KIRO_API_KEY`

#### Opción B: Desde AWS CLI
```powershell
$SERVICE_ARN = aws apprunner list-services --region us-east-1 --query "ServiceSummaryList[?ServiceName=='flowai-home'].ServiceArn" --output text

aws apprunner update-service `
  --service-arn $SERVICE_ARN `
  --source-configuration "ImageRepository={ImageConfiguration={RuntimeEnvironmentVariables={DATABASE_URL=postgresql://...,AWS_KIRO_ENDPOINT=https://...}}}" `
  --region us-east-1
```

---

## 🗄️ Opciones de Base de Datos

### Opción 1: Supabase (Recomendado - Gratis)
```
1. Ve a https://supabase.com
2. Crea una cuenta y un proyecto
3. Copia la "Connection String"
4. Agrégala como DATABASE_URL en App Runner
```

**Ventajas:**
- ✅ Gratis hasta 500MB
- ✅ No requiere configuración de AWS
- ✅ Incluye dashboard y herramientas
- ✅ Configuración en 2 minutos

### Opción 2: Neon (Gratis)
```
1. Ve a https://neon.tech
2. Crea una cuenta y un proyecto
3. Copia la "Connection String"
4. Agrégala como DATABASE_URL en App Runner
```

**Ventajas:**
- ✅ Gratis hasta 3GB
- ✅ Serverless (escala automáticamente)
- ✅ Configuración rápida

### Opción 3: Amazon RDS (Pago)
```powershell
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

**Ventajas:**
- ✅ Totalmente integrado con AWS
- ✅ Backups automáticos
- ✅ Alta disponibilidad

**Costo:** ~$15/mes

---

## 💰 Costos Estimados

### Configuración Mínima (Recomendada para empezar):
| Servicio | Costo Mensual |
|----------|---------------|
| AWS App Runner (1 vCPU + 2GB) | ~$5 |
| Supabase (Base de datos) | Gratis |
| Tráfico (estimado 10GB/mes) | ~$1 |
| **TOTAL** | **~$6/mes** |

### Configuración con RDS:
| Servicio | Costo Mensual |
|----------|---------------|
| AWS App Runner (1 vCPU + 2GB) | ~$5 |
| Amazon RDS db.t3.micro | ~$15 |
| Tráfico (estimado 10GB/mes) | ~$1 |
| **TOTAL** | **~$21/mes** |

### Configuración Escalable:
| Servicio | Costo Mensual |
|----------|---------------|
| AWS App Runner (2 vCPU + 4GB) | ~$10 |
| Amazon RDS db.t3.small | ~$30 |
| Tráfico (estimado 50GB/mes) | ~$5 |
| CloudFront CDN | ~$5 |
| **TOTAL** | **~$50/mes** |

---

## 📊 Arquitectura del Despliegue

```
┌─────────────────────────────────────────────────────────────┐
│                         Internet                             │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ HTTPS
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    AWS App Runner                            │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  FlowAI Home (Next.js 15)                              │ │
│  │  - Auto-scaling                                        │ │
│  │  - Health checks                                       │ │
│  │  - HTTPS automático                                    │ │
│  │  - Load balancing                                      │ │
│  └────────────────────────────────────────────────────────┘ │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │
         ┌───────────────┼───────────────┐
         │               │               │
         ▼               ▼               ▼
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│  PostgreSQL │  │  AWS Kiro   │  │ Flow Auth   │
│  (Supabase/ │  │  (Bedrock)  │  │  Service    │
│   Neon/RDS) │  │             │  │             │
└─────────────┘  └─────────────┘  └─────────────┘
```

---

## 🔄 Flujo de Despliegue Automático

```
1. Código → GitHub
         │
         ▼
2. GitHub Actions (opcional)
         │
         ▼
3. Build Docker Image
         │
         ▼
4. Push to Amazon ECR
         │
         ▼
5. App Runner Deploy
         │
         ▼
6. Health Check
         │
         ▼
7. ✅ Aplicación en Producción
```

---

## 🔐 Seguridad Configurada

### ✅ Implementado Automáticamente:
- HTTPS con certificados SSL/TLS gestionados
- Aislamiento de contenedores
- Secrets en variables de entorno (no en código)
- Health checks automáticos
- Auto-scaling basado en tráfico

### 🔧 Recomendaciones Adicionales:
- Configurar AWS WAF para protección contra ataques
- Usar AWS Secrets Manager para credenciales
- Configurar VPC para aislar la base de datos
- Habilitar CloudWatch Logs para auditoría
- Configurar alertas de CloudWatch

---

## 📈 Monitoreo y Logs

### Ver Logs en Tiempo Real:
```powershell
# Obtener ARN del servicio
$SERVICE_ARN = aws apprunner list-services --region us-east-1 --query "ServiceSummaryList[?ServiceName=='flowai-home'].ServiceArn" --output text

# Ver logs
aws logs tail /aws/apprunner/flowai-home --follow --region us-east-1
```

### Ver Estado del Servicio:
```powershell
aws apprunner describe-service --service-arn $SERVICE_ARN --region us-east-1
```

### Métricas Disponibles en CloudWatch:
- Requests per second
- Response time
- CPU utilization
- Memory utilization
- Active instances
- HTTP status codes

---

## 🔄 Actualización de la Aplicación

### Método Automático (Recomendado):
```powershell
cd flowai-home
.\deploy-apprunner.ps1
```

### Con GitHub Actions (CI/CD):
```
1. Push código a GitHub
2. GitHub Actions se ejecuta automáticamente
3. Build y deploy automático
4. Aplicación actualizada en minutos
```

---

## 🆘 Solución de Problemas Comunes

### Problema: "Service is unhealthy"
**Solución:**
```powershell
# Ver logs
aws logs tail /aws/apprunner/flowai-home --follow --region us-east-1

# Verificar que el puerto 3000 esté configurado
# Verificar variables de entorno
```

### Problema: "Cannot connect to database"
**Solución:**
```powershell
# Verificar DATABASE_URL
aws apprunner describe-service --service-arn $SERVICE_ARN --query "Service.SourceConfiguration.ImageRepository.ImageConfiguration.RuntimeEnvironmentVariables"

# Probar conexión desde local
psql $env:DATABASE_URL
```

### Problema: "Build failed"
**Solución:**
```powershell
# Probar build localmente
docker build -t flowai-home:latest .

# Ver logs de build en App Runner
aws apprunner list-operations --service-arn $SERVICE_ARN --region us-east-1
```

---

## 📚 Recursos y Documentación

### Documentación Creada:
- **Guía Completa:** `AWS_DEPLOYMENT.md`
- **Guía Rápida:** `flowai-home/README-DEPLOYMENT.md`
- **Instalación Local:** `INSTALACION.md`

### Documentación Externa:
- [AWS App Runner](https://docs.aws.amazon.com/apprunner/)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Docker Documentation](https://docs.docker.com/)
- [AWS CLI Reference](https://docs.aws.amazon.com/cli/)

---

## ✅ Checklist de Despliegue

- [ ] AWS CLI instalado y configurado
- [ ] Docker instalado y corriendo
- [ ] Credenciales de AWS configuradas (`aws configure`)
- [ ] Script de verificación ejecutado (`.\setup-aws.ps1`)
- [ ] Base de datos PostgreSQL creada (Supabase/Neon/RDS)
- [ ] Script de despliegue ejecutado (`.\deploy-apprunner.ps1`)
- [ ] Variables de entorno configuradas en App Runner
- [ ] Migraciones de base de datos ejecutadas (`npm run migrate`)
- [ ] Aplicación accesible en la URL de App Runner
- [ ] Logs verificados sin errores
- [ ] Health check pasando (verde en la consola)

---

## 🎯 Próximos Pasos Recomendados

1. **Configurar Dominio Personalizado** (Opcional)
   - Comprar dominio en Route 53 o usar uno existente
   - Configurar en App Runner → Custom domains

2. **Configurar CI/CD con GitHub Actions**
   - Agregar secrets en GitHub (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY)
   - Push código → Deploy automático

3. **Configurar Monitoreo Avanzado**
   - CloudWatch Dashboards
   - Alertas de CloudWatch
   - AWS X-Ray para tracing

4. **Optimizar Costos**
   - Configurar auto-scaling apropiado
   - Usar CloudFront CDN para assets estáticos
   - Implementar caching agresivo

5. **Mejorar Seguridad**
   - Configurar AWS WAF
   - Usar AWS Secrets Manager
   - Configurar VPC
   - Habilitar AWS Shield

---

## 📞 Soporte

Si tienes problemas con el despliegue:

1. **Revisa los logs:**
   ```powershell
   aws logs tail /aws/apprunner/flowai-home --follow --region us-east-1
   ```

2. **Verifica la configuración:**
   - Consola de AWS → App Runner → flowai-home
   - Revisa Environment Variables
   - Revisa Health Check Configuration

3. **Consulta la documentación:**
   - `AWS_DEPLOYMENT.md` - Guía completa
   - `flowai-home/README-DEPLOYMENT.md` - Guía rápida

4. **Recursos adicionales:**
   - [AWS Support](https://console.aws.amazon.com/support/)
   - [AWS Forums](https://forums.aws.amazon.com/)
   - [Stack Overflow](https://stackoverflow.com/questions/tagged/aws-app-runner)

---

**¡Todo listo para desplegar! 🚀**

Ejecuta `.\setup-aws.ps1` para comenzar.
