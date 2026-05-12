# 🔐 Tus Credenciales de AWS - Configuración Rápida

## ✅ Credenciales Proporcionadas

Tienes las siguientes credenciales de AWS configuradas:

```powershell
$Env:AWS_DEFAULT_REGION="us-west-2"
$Env:AWS_ACCESS_KEY_ID="ASIA5X2XGZITKFVR5YN2"
$Env:AWS_SECRET_ACCESS_KEY="iV8kSQRfnNqeENV52dnPxOEY5XBaAAemY4ZiyGoE"
$Env:AWS_SESSION_TOKEN="IQoJb3JpZ2luX2VjEGgaCXVzLWVhc3QtMSJHMEUCICKiYmvovdP8NDtZxuaxlt8p0omz+IJ23Z2pSDR7FC5YAiEAjSZtLrsW9bKnJljeOzxDvs0UNTEOPk5bhdJQJ+OkhoMqmQIIMBABGgw5NDQ1Mzg4MzEzOTgiDNcoofF1xA/2SVEgsyr2AfEyZ8+a+Jj10T5PD9i04Bu3nNk893m8MjIqLqwSVxK74ed/4IRtFEl3q/VxgiK3Pvz5q5LnmRReXn2WZTfcrQ0TaTQyn86YBhf9hCSbztr7IMOXz2F+hnV4NfH1TKfj2yYQVXaa/b99/aPyAxjBnLkeA8q269P2OY0BpTpYr0d7paAVimCeKowwdUj6zB8Mrb4WGmFeHa5TiDlalSN9nG3gpBwRuiYMc5KzuDNChbGdBiDNpT61N09/1rhjtUfeMHEW26Rjjk+omKcmw6MufMRs7lzVC/zQpvImIGuIdilVXk8KbVnIzMbFl7lo/lRL+k2x/+0AgzC7hI3QBjqdAQkHJwNZBF4cEZkZEH8NQNpbzIpzHsHcOT85MYH3sTNsq+t/9kq8qaPdKZkTdXwawZKmm4aSgJj857xkPq3DRjW+jQLwnm+dcKQW1DIvakblUVxLvImGsUeFRE2PHnpQng5PEVAizb1twqKCBh4kdMWGzxy8nMW2xh6z7oKY3mXwWRa/MVfRGTcOUdsqUQvyS4EH05eDQ8Vm5wsrrts="
```

**Región:** us-west-2 (Oregon, USA)

---

## ⚠️ Importante: Tipo de Credenciales

Estas son **credenciales temporales** (notar el `AWS_SESSION_TOKEN`), lo que significa:

- ✅ Son más seguras (expiran automáticamente)
- ⚠️ Tienen una duración limitada (generalmente 1-12 horas)
- ⚠️ Necesitarás renovarlas periódicamente

---

## 🚀 Métodos de Despliegue Recomendados

### ❌ NO Recomendado: Scripts con AWS CLI

Los scripts automáticos (`deploy-apprunner.ps1`) requieren AWS CLI instalado, lo cual no tienes actualmente.

### ✅ RECOMENDADO: Consola Web de AWS

Usa la consola web de AWS para desplegar. Es la forma más fácil y no requiere instalaciones.

---

## 🌐 Opción 1: AWS Amplify (Más Fácil) ⭐

### Ventajas:
- ✅ No requiere AWS CLI
- ✅ No requiere Docker
- ✅ Interfaz visual fácil de usar
- ✅ Despliegue en 5 minutos
- ✅ Gratis para proyectos pequeños

### Pasos:

1. **Accede a AWS Amplify:**
   - Ve a: https://console.aws.amazon.com/amplify/
   - Asegúrate de estar en la región **us-west-2** (Oregon)

2. **Inicia sesión con tus credenciales:**
   - Usa las credenciales que te proporcionaron
   - Si te pide MFA, usa tu dispositivo de autenticación

3. **Crea una nueva aplicación:**
   - Click en "New app" → "Host web app"
   - Selecciona "Deploy without Git" (si no tienes GitHub configurado)
   - O conecta tu repositorio de GitHub

4. **Configura la aplicación:**
   - App name: `flowai-home`
   - Branch: `main` (si usas Git)
   - Build settings: Automático (detecta Next.js)

5. **Configura variables de entorno:**
   - Click en "Advanced settings"
   - Agrega:
     ```
     DATABASE_URL=postgresql://user:password@host:5432/flowai_home
     AWS_KIRO_ENDPOINT=https://your-endpoint
     AWS_KIRO_API_KEY=your-api-key
     NODE_ENV=production
     ```

6. **Despliega:**
   - Click en "Save and deploy"
   - Espera 5-10 minutos
   - Obtendrás una URL como: `https://main.xxxxx.amplifyapp.com`

**Guía completa:** Ver `DESPLIEGUE_CONSOLA_AWS.md` → Método 1

---

## 🌐 Opción 2: AWS App Runner desde Consola

### Ventajas:
- ✅ No requiere AWS CLI
- ✅ Más control que Amplify
- ✅ Ideal para producción

### Pasos:

1. **Accede a AWS App Runner:**
   - Ve a: https://console.aws.amazon.com/apprunner/
   - Región: **us-west-2** (Oregon)

2. **Crea un nuevo servicio:**
   - Click en "Create service"

3. **Configura el origen:**
   - Repository type: **Source code repository**
   - Provider: **GitHub** (conecta tu cuenta)
   - O sube el código comprimido a S3

4. **Configura el build:**
   - Runtime: **Node.js 20**
   - Build command: `npm install && npm run build`
   - Start command: `npm start`
   - Port: `3000`

5. **Configura el servicio:**
   - Service name: `flowai-home`
   - CPU: `1 vCPU`
   - Memory: `2 GB`
   - Variables de entorno:
     ```
     DATABASE_URL=postgresql://...
     AWS_KIRO_ENDPOINT=https://...
     AWS_KIRO_API_KEY=...
     NODE_ENV=production
     ```

6. **Crea y despliega:**
   - Click en "Create & deploy"
   - Espera 10-15 minutos
   - Obtendrás una URL como: `https://xxxxx.us-west-2.awsapprunner.com`

**Guía completa:** Ver `DESPLIEGUE_CONSOLA_AWS.md` → Método 2

---

## 🗄️ Configurar Base de Datos

### Opción 1: Supabase (Gratis) ⭐ RECOMENDADO

1. **Crear cuenta:**
   - Ve a: https://supabase.com
   - Crea una cuenta (puedes usar GitHub)

2. **Crear proyecto:**
   - Click en "New project"
   - Nombre: `flowai-home`
   - Database Password: Crea una contraseña segura
   - Región: **West US (Oregon)** (más cercana a us-west-2)

3. **Obtener Connection String:**
   - Ve a "Settings" → "Database"
   - Copia la "Connection string" en modo "URI"
   - Ejemplo: `postgresql://postgres:[PASSWORD]@db.xxx.supabase.co:5432/postgres`

4. **Usar en AWS:**
   - Agrega como variable de entorno `DATABASE_URL`

**Ventajas:**
- ✅ Gratis hasta 500MB
- ✅ No requiere configuración en AWS
- ✅ Dashboard incluido
- ✅ Backups automáticos

---

### Opción 2: Amazon RDS (Pago ~$15/mes)

1. **Accede a RDS:**
   - Ve a: https://console.aws.amazon.com/rds/
   - Región: **us-west-2**

2. **Crea base de datos:**
   - Click en "Create database"
   - Engine: **PostgreSQL**
   - Template: **Free tier** (si disponible)
   - DB instance identifier: `flowai-home-db`
   - Master username: `admin`
   - Master password: Crea una contraseña
   - DB instance class: **db.t3.micro**
   - Public access: **Yes** (para desarrollo)

3. **Obtener endpoint:**
   - Espera 5-10 minutos
   - Copia el "Endpoint"
   - Connection string: `postgresql://admin:[PASSWORD]@[ENDPOINT]:5432/postgres`

---

## 🔄 Ejecutar Migraciones

Después de desplegar, ejecuta las migraciones desde tu computadora local:

```powershell
# 1. Configurar DATABASE_URL
$env:DATABASE_URL = "postgresql://user:password@host:5432/flowai_home"

# 2. Ir al directorio del proyecto
cd flowai-home

# 3. Ejecutar migraciones
npm run migrate
```

---

## ⏰ Renovar Credenciales Temporales

Cuando tus credenciales expiren (generalmente después de 1-12 horas), necesitarás:

1. **Obtener nuevas credenciales:**
   - Contacta a tu administrador de AWS
   - O usa AWS SSO para obtener nuevas credenciales

2. **Actualizar variables de entorno:**
   ```powershell
   $Env:AWS_ACCESS_KEY_ID="NUEVA_KEY"
   $Env:AWS_SECRET_ACCESS_KEY="NUEVA_SECRET"
   $Env:AWS_SESSION_TOKEN="NUEVO_TOKEN"
   ```

---

## 📊 Costos Estimados con tus Credenciales

### Configuración Mínima (Recomendada):
- **AWS Amplify:** Gratis (hasta 1000 min build/mes)
- **Supabase:** Gratis (hasta 500MB)
- **Total:** **$0/mes** 🎉

### Configuración Producción:
- **AWS App Runner:** ~$5/mes (1 vCPU + 2GB)
- **Supabase:** Gratis (hasta 500MB)
- **Total:** **~$5/mes**

---

## ✅ Checklist de Despliegue

- [ ] Acceder a la consola de AWS (región us-west-2)
- [ ] Crear base de datos en Supabase
- [ ] Obtener Connection String de Supabase
- [ ] Elegir método de despliegue (Amplify o App Runner)
- [ ] Configurar variables de entorno en AWS
- [ ] Desplegar aplicación
- [ ] Ejecutar migraciones desde local
- [ ] Probar la aplicación en la URL proporcionada

---

## 🎯 Recomendación Final

**Para ti, lo más fácil es:**

1. **Crear base de datos en Supabase** (2 minutos)
   - https://supabase.com
   - Gratis, sin configuración en AWS

2. **Desplegar en AWS Amplify** (5 minutos)
   - https://console.aws.amazon.com/amplify/
   - Región: us-west-2
   - No requiere AWS CLI ni Docker

3. **Ejecutar migraciones** (1 minuto)
   ```powershell
   $env:DATABASE_URL = "tu-connection-string-de-supabase"
   cd flowai-home
   npm run migrate
   ```

**Total:** 8 minutos, $0/mes

---

## 📚 Documentación Relevante

- **Guía paso a paso:** `DESPLIEGUE_CONSOLA_AWS.md`
- **Inicio rápido:** `INICIO_RAPIDO.md`
- **Resumen completo:** `RESUMEN_FINAL.md`

---

## 🆘 Ayuda

**Si tienes problemas:**
1. Verifica que estés en la región **us-west-2**
2. Verifica que tus credenciales no hayan expirado
3. Revisa los logs en la consola de AWS
4. Consulta `DESPLIEGUE_CONSOLA_AWS.md` para guías detalladas

---

**¡Listo para desplegar! 🚀**

**Siguiente paso:** Ve a `DESPLIEGUE_CONSOLA_AWS.md` y sigue el Método 1 (AWS Amplify)
