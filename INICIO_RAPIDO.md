# 🚀 Inicio Rápido - FlowAI Home en AWS

## 📁 Archivos Creados para Despliegue

### ✅ Configuración Completa Lista

Todos los archivos necesarios para desplegar en AWS ya están creados:

| Archivo | Descripción |
|---------|-------------|
| `flowai-home/Dockerfile` | Imagen Docker optimizada |
| `flowai-home/.dockerignore` | Archivos excluidos del build |
| `flowai-home/apprunner.yaml` | Configuración de App Runner |
| `flowai-home/next.config.js` | Actualizado para producción |
| `flowai-home/deploy-apprunner.ps1` | Script de despliegue automático |
| `flowai-home/deploy-apprunner.sh` | Script para Linux/Mac |
| `AWS_DEPLOYMENT.md` | Guía completa de despliegue |
| `DESPLIEGUE_CONSOLA_AWS.md` | Guía sin herramientas CLI |
| `RESUMEN_AWS.md` | Resumen ejecutivo |

---

## 🎯 Elige Tu Método de Despliegue

### Opción 1: AWS Amplify (Más Fácil) ⭐ RECOMENDADO

**Sin instalar nada, solo navegador web**

1. Sube el código a GitHub
2. Ve a https://console.aws.amazon.com/amplify/
3. Conecta tu repositorio
4. Configura variables de entorno
5. ¡Despliega!

**Ventajas:**
- ✅ No requiere AWS CLI ni Docker
- ✅ Despliegue en 5 minutos
- ✅ Gratis para proyectos pequeños
- ✅ CI/CD automático

**Guía completa:** Ver `DESPLIEGUE_CONSOLA_AWS.md` → Método 1

---

### Opción 2: AWS App Runner con Scripts

**Requiere: AWS CLI + Docker**

```powershell
# 1. Instalar AWS CLI (si no lo tienes)
.\install-aws-cli.ps1

# 2. Configurar credenciales (ya las tienes)
$Env:AWS_DEFAULT_REGION="us-west-2"
$Env:AWS_ACCESS_KEY_ID="ASIA5X2XGZITKFVR5YN2"
$Env:AWS_SECRET_ACCESS_KEY="iV8kSQRfnNqeENV52dnPxOEY5XBaAAemY4ZiyGoE"
$Env:AWS_SESSION_TOKEN="IQoJb3JpZ2luX2VjEGgaCXVzLWVhc3QtMSJHMEUCICKiYmvovdP8NDtZxuaxlt8p0omz+IJ23Z2pSDR7FC5YAiEAjSZtLrsW9bKnJljeOzxDvs0UNTEOPk5bhdJQJ+OkhoMqmQIIMBABGgw5NDQ1Mzg4MzEzOTgiDNcoofF1xA/2SVEgsyr2AfEyZ8+a+Jj10T5PD9i04Bu3nNk893m8MjIqLqwSVxK74ed/4IRtFEl3q/VxgiK3Pvz5q5LnmRReXn2WZTfcrQ0TaTQyn86YBhf9hCSbztr7IMOXz2F+hnV4NfH1TKfj2yYQVXaa/b99/aPyAxjBnLkeA8q269P2OY0BpTpYr0d7paAVimCeKowwdUj6zB8Mrb4WGmFeHa5TiDlalSN9nG3gpBwRuiYMc5KzuDNChbGdBiDNpT61N09/1rhjtUfeMHEW26Rjjk+omKcmw6MufMRs7lzVC/zQpvImIGuIdilVXk8KbVnIzMbFl7lo/lRL+k2x/+0AgzC7hI3QBjqdAQkHJwNZBF4cEZkZEH8NQNpbzIpzHsHcOT85MYH3sTNsq+t/9kq8qaPdKZkTdXwawZKmm4aSgJj857xkPq3DRjW+jQLwnm+dcKQW1DIvakblUVxLvImGsUeFRE2PHnpQng5PEVAizb1twqKCBh4kdMWGzxy8nMW2xh6z7oKY3mXwWRa/MVfRGTcOUdsqUQvyS4EH05eDQ8Vm5wsrrts="

# 3. Desplegar
cd flowai-home
.\deploy-apprunner.ps1
```

**Ventajas:**
- ✅ Despliegue automático completo
- ✅ Control total sobre la configuración
- ✅ Ideal para producción

**Guía completa:** Ver `AWS_DEPLOYMENT.md`

---

### Opción 3: Consola Web de AWS (Sin herramientas)

**Solo navegador web, sin instalar nada**

1. Ve a https://console.aws.amazon.com/apprunner/
2. Crea un nuevo servicio
3. Sube el código o conecta GitHub
4. Configura variables de entorno
5. ¡Despliega!

**Ventajas:**
- ✅ No requiere instalaciones
- ✅ Interfaz visual fácil de usar
- ✅ Perfecto para principiantes

**Guía completa:** Ver `DESPLIEGUE_CONSOLA_AWS.md` → Método 2

---

## 🗄️ Configurar Base de Datos

### Opción 1: Supabase (Gratis) ⭐ RECOMENDADO

```
1. Ve a https://supabase.com
2. Crea un proyecto
3. Copia la Connection String
4. Agrégala como DATABASE_URL
```

**Ventajas:**
- ✅ Gratis hasta 500MB
- ✅ Configuración en 2 minutos
- ✅ Dashboard incluido

### Opción 2: Neon (Gratis)

```
1. Ve a https://neon.tech
2. Crea un proyecto
3. Copia la Connection String
4. Agrégala como DATABASE_URL
```

**Ventajas:**
- ✅ Gratis hasta 3GB
- ✅ Serverless (escala automáticamente)

### Opción 3: Amazon RDS (Pago ~$15/mes)

```
1. Ve a https://console.aws.amazon.com/rds/
2. Crea una instancia PostgreSQL
3. Usa db.t3.micro para costo mínimo
4. Copia el endpoint
```

---

## 📋 Variables de Entorno Necesarias

Configura estas variables en el servicio que elijas:

```bash
# Base de datos (REQUERIDO)
DATABASE_URL=postgresql://user:password@host:5432/flowai_home

# AWS Kiro (REQUERIDO)
AWS_KIRO_ENDPOINT=https://your-kiro-endpoint.amazonaws.com
AWS_KIRO_API_KEY=your-api-key-here

# Flow Auth (OPCIONAL)
FLOW_AUTH_SERVICE_URL=https://auth.flow.com.ar
FLOW_AUTH_API_KEY=your-flow-auth-api-key

# Configuración (OPCIONAL)
NODE_ENV=production
AWS_REGION=us-west-2
NEXT_PUBLIC_APP_URL=https://your-app-url.com
```

---

## 🔄 Ejecutar Migraciones

Después de desplegar, ejecuta las migraciones:

```powershell
# Configurar DATABASE_URL
$env:DATABASE_URL = "postgresql://user:password@host:5432/flowai_home"

# Ejecutar migraciones
cd flowai-home
npm run migrate
```

---

## 💰 Costos Estimados

### Configuración Mínima (Recomendada):
- **AWS Amplify:** Gratis (hasta 1000 min build/mes)
- **Supabase:** Gratis (hasta 500MB)
- **Total:** **$0/mes** 🎉

### Configuración Producción:
- **AWS App Runner:** ~$5/mes
- **Supabase:** Gratis (hasta 500MB)
- **Total:** **~$5/mes**

### Configuración Completa:
- **AWS App Runner:** ~$5/mes
- **Amazon RDS:** ~$15/mes
- **Total:** **~$20/mes**

---

## ✅ Checklist de Despliegue

- [ ] Elegir método de despliegue
- [ ] Configurar base de datos (Supabase recomendado)
- [ ] Configurar variables de entorno
- [ ] Desplegar aplicación
- [ ] Ejecutar migraciones
- [ ] Probar la aplicación
- [ ] Verificar logs

---

## 📚 Documentación Disponible

| Documento | Descripción |
|-----------|-------------|
| `INICIO_RAPIDO.md` | Este archivo - Inicio rápido |
| `DESPLIEGUE_CONSOLA_AWS.md` | Despliegue sin herramientas CLI |
| `AWS_DEPLOYMENT.md` | Guía completa con AWS CLI |
| `RESUMEN_AWS.md` | Resumen ejecutivo |
| `INSTALACION.md` | Instalación local |
| `flowai-home/README-DEPLOYMENT.md` | Guía rápida de despliegue |

---

## 🎯 Recomendación

### Para Empezar (Desarrollo/Pruebas):
**Usa AWS Amplify + Supabase**
- Costo: $0/mes
- Tiempo: 5 minutos
- Sin instalaciones

### Para Producción:
**Usa AWS App Runner + Supabase**
- Costo: ~$5/mes
- Mejor rendimiento
- Auto-scaling

---

## 🚀 Comienza Ahora

### Método Más Rápido (5 minutos):

1. **Crear base de datos en Supabase:**
   - Ve a https://supabase.com
   - Crea un proyecto
   - Copia la Connection String

2. **Desplegar en AWS Amplify:**
   - Ve a https://console.aws.amazon.com/amplify/
   - Sube el código o conecta GitHub
   - Agrega DATABASE_URL
   - ¡Despliega!

3. **Ejecutar migraciones:**
   ```powershell
   $env:DATABASE_URL = "tu-connection-string"
   cd flowai-home
   npm run migrate
   ```

4. **¡Listo!** Tu aplicación estará en: `https://xxxxx.amplifyapp.com`

---

## 🆘 Ayuda

**Si tienes problemas:**
1. Revisa `DESPLIEGUE_CONSOLA_AWS.md` para guías paso a paso
2. Revisa `AWS_DEPLOYMENT.md` para solución de problemas
3. Verifica los logs en la consola de AWS

**Documentos útiles:**
- Problemas con base de datos → Ver `INSTALACION.md`
- Problemas con despliegue → Ver `AWS_DEPLOYMENT.md`
- Comandos útiles → Ver `aws-commands.ps1`

---

**¡Todo listo para desplegar! Elige tu método y comienza 🚀**

**Recomendación:** Empieza con AWS Amplify + Supabase (gratis y rápido)
