# Script de configuración rápida para AWS
# Este script te ayuda a configurar todo lo necesario para desplegar en AWS App Runner

$ErrorActionPreference = "Stop"

Write-Host "🔧 Configuración de AWS para FlowAI Home" -ForegroundColor Cyan
Write-Host ""

# Verificar AWS CLI
Write-Host "1️⃣ Verificando AWS CLI..." -ForegroundColor Green
try {
    $awsVersion = aws --version
    Write-Host "   ✅ AWS CLI instalado: $awsVersion" -ForegroundColor Green
} catch {
    Write-Host "   ❌ AWS CLI no está instalado" -ForegroundColor Red
    Write-Host ""
    Write-Host "   Descarga AWS CLI desde:" -ForegroundColor Yellow
    Write-Host "   https://aws.amazon.com/cli/" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}

# Verificar Docker
Write-Host ""
Write-Host "2️⃣ Verificando Docker..." -ForegroundColor Green
try {
    $dockerVersion = docker --version
    Write-Host "   ✅ Docker instalado: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Docker no está instalado" -ForegroundColor Red
    Write-Host ""
    Write-Host "   Descarga Docker Desktop desde:" -ForegroundColor Yellow
    Write-Host "   https://www.docker.com/products/docker-desktop" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}

# Verificar credenciales de AWS
Write-Host ""
Write-Host "3️⃣ Verificando credenciales de AWS..." -ForegroundColor Green
try {
    $identity = aws sts get-caller-identity --output json | ConvertFrom-Json
    Write-Host "   ✅ Credenciales configuradas" -ForegroundColor Green
    Write-Host "   Account ID: $($identity.Account)" -ForegroundColor Cyan
    Write-Host "   User ARN: $($identity.Arn)" -ForegroundColor Cyan
} catch {
    Write-Host "   ❌ Credenciales no configuradas" -ForegroundColor Red
    Write-Host ""
    Write-Host "   Configura tus credenciales ejecutando:" -ForegroundColor Yellow
    Write-Host "   aws configure" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "   Necesitarás:" -ForegroundColor Yellow
    Write-Host "   - AWS Access Key ID" -ForegroundColor White
    Write-Host "   - AWS Secret Access Key" -ForegroundColor White
    Write-Host "   - Default region (ej: us-east-1)" -ForegroundColor White
    Write-Host ""
    exit 1
}

# Preguntar por la región
Write-Host ""
Write-Host "4️⃣ Configuración de región" -ForegroundColor Green
$currentRegion = aws configure get region
Write-Host "   Región actual: $currentRegion" -ForegroundColor Cyan
Write-Host ""
$changeRegion = Read-Host "   ¿Deseas cambiar la región? (s/n)"
if ($changeRegion -eq "s" -or $changeRegion -eq "S") {
    Write-Host ""
    Write-Host "   Regiones disponibles:" -ForegroundColor Yellow
    Write-Host "   - us-east-1 (Virginia del Norte)" -ForegroundColor White
    Write-Host "   - us-west-2 (Oregón)" -ForegroundColor White
    Write-Host "   - eu-west-1 (Irlanda)" -ForegroundColor White
    Write-Host "   - ap-southeast-1 (Singapur)" -ForegroundColor White
    Write-Host "   - sa-east-1 (São Paulo)" -ForegroundColor White
    Write-Host ""
    $newRegion = Read-Host "   Ingresa la nueva región"
    aws configure set region $newRegion
    Write-Host "   ✅ Región actualizada a: $newRegion" -ForegroundColor Green
}

# Preguntar por base de datos
Write-Host ""
Write-Host "5️⃣ Configuración de Base de Datos" -ForegroundColor Green
Write-Host ""
Write-Host "   Opciones de base de datos:" -ForegroundColor Yellow
Write-Host "   1. Amazon RDS PostgreSQL (~$15/mes)" -ForegroundColor White
Write-Host "   2. Supabase (Gratis hasta 500MB)" -ForegroundColor White
Write-Host "   3. Neon (Gratis hasta 3GB)" -ForegroundColor White
Write-Host "   4. Ya tengo una base de datos configurada" -ForegroundColor White
Write-Host ""
$dbChoice = Read-Host "   Selecciona una opción (1-4)"

switch ($dbChoice) {
    "1" {
        Write-Host ""
        Write-Host "   Para crear una instancia RDS, ejecuta:" -ForegroundColor Yellow
        Write-Host "   aws rds create-db-instance --db-instance-identifier flowai-home-db --db-instance-class db.t3.micro --engine postgres --master-username admin --master-user-password <PASSWORD> --allocated-storage 20 --publicly-accessible --region $currentRegion" -ForegroundColor Cyan
    }
    "2" {
        Write-Host ""
        Write-Host "   Ve a: https://supabase.com" -ForegroundColor Cyan
        Write-Host "   1. Crea una cuenta" -ForegroundColor White
        Write-Host "   2. Crea un nuevo proyecto" -ForegroundColor White
        Write-Host "   3. Copia la 'Connection String'" -ForegroundColor White
        Write-Host "   4. Agrégala como variable de entorno DATABASE_URL" -ForegroundColor White
    }
    "3" {
        Write-Host ""
        Write-Host "   Ve a: https://neon.tech" -ForegroundColor Cyan
        Write-Host "   1. Crea una cuenta" -ForegroundColor White
        Write-Host "   2. Crea un nuevo proyecto" -ForegroundColor White
        Write-Host "   3. Copia la 'Connection String'" -ForegroundColor White
        Write-Host "   4. Agrégala como variable de entorno DATABASE_URL" -ForegroundColor White
    }
    "4" {
        Write-Host "   ✅ Perfecto, continuemos" -ForegroundColor Green
    }
}

# Resumen
Write-Host ""
Write-Host "✅ Configuración completada!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Próximos pasos:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Configura las variables de entorno en flowai-home/.env.local:" -ForegroundColor Yellow
Write-Host "   - DATABASE_URL" -ForegroundColor White
Write-Host "   - AWS_KIRO_ENDPOINT" -ForegroundColor White
Write-Host "   - AWS_KIRO_API_KEY" -ForegroundColor White
Write-Host ""
Write-Host "2. Despliega la aplicación:" -ForegroundColor Yellow
Write-Host "   cd flowai-home" -ForegroundColor Cyan
Write-Host "   .\deploy-apprunner.ps1" -ForegroundColor Cyan
Write-Host ""
Write-Host "3. Ejecuta las migraciones de base de datos:" -ForegroundColor Yellow
Write-Host "   npm run migrate" -ForegroundColor Cyan
Write-Host ""
Write-Host "📚 Documentación completa en: AWS_DEPLOYMENT.md" -ForegroundColor Cyan
Write-Host ""
