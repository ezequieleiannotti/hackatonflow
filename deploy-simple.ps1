# Script de despliegue simplificado para FlowAI Home
# Este script NO requiere AWS CLI instalado

$ErrorActionPreference = "Stop"

Write-Host "🚀 Despliegue Simplificado de FlowAI Home" -ForegroundColor Cyan
Write-Host ""

# Configurar credenciales de AWS
Write-Host "🔐 Configurando credenciales de AWS..." -ForegroundColor Green
$Env:AWS_DEFAULT_REGION = "us-west-2"
$Env:AWS_ACCESS_KEY_ID = "ASIA5X2XGZITKFVR5YN2"
$Env:AWS_SECRET_ACCESS_KEY = "iV8kSQRfnNqeENV52dnPxOEY5XBaAAemY4ZiyGoE"
$Env:AWS_SESSION_TOKEN = "IQoJb3JpZ2luX2VjEGgaCXVzLWVhc3QtMSJHMEUCICKiYmvovdP8NDtZxuaxlt8p0omz+IJ23Z2pSDR7FC5YAiEAjSZtLrsW9bKnJljeOzxDvs0UNTEOPk5bhdJQJ+OkhoMqmQIIMBABGgw5NDQ1Mzg4MzEzOTgiDNcoofF1xA/2SVEgsyr2AfEyZ8+a+Jj10T5PD9i04Bu3nNk893m8MjIqLqwSVxK74ed/4IRtFEl3q/VxgiK3Pvz5q5LnmRReXn2WZTfcrQ0TaTQyn86YBhf9hCSbztr7IMOXz2F+hnV4NfH1TKfj2yYQVXaa/b99/aPyAxjBnLkeA8q269P2OY0BpTpYr0d7paAVimCeKowwdUj6zB8Mrb4WGmFeHa5TiDlalSN9nG3gpBwRuiYMc5KzuDNChbGdBiDNpT61N09/1rhjtUfeMHEW26Rjjk+omKcmw6MufMRs7lzVC/zQpvImIGuIdilVXk8KbVnIzMbFl7lo/lRL+k2x/+0AgzC7hI3QBjqdAQkHJwNZBF4cEZkZEH8NQNpbzIpzHsHcOT85MYH3sTNsq+t/9kq8qaPdKZkTdXwawZKmm4aSgJj857xkPq3DRjW+jQLwnm+dcKQW1DIvakblUVxLvImGsUeFRE2PHnpQng5PEVAizb1twqKCBh4kdMWGzxy8nMW2xh6z7oKY3mXwWRa/MVfRGTcOUdsqUQvyS4EH05eDQ8Vm5wsrrts="

Write-Host "✅ Credenciales configuradas" -ForegroundColor Green
Write-Host "   Region: us-west-2" -ForegroundColor Cyan
Write-Host ""

# Verificar Docker
Write-Host "🐳 Verificando Docker..." -ForegroundColor Green
try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker instalado: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker no está instalado" -ForegroundColor Red
    Write-Host ""
    Write-Host "Instala Docker Desktop desde:" -ForegroundColor Yellow
    Write-Host "https://www.docker.com/products/docker-desktop" -ForegroundColor Cyan
    exit 1
}

Write-Host ""
Write-Host "📋 Opciones de despliegue:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Desplegar en AWS App Runner (Recomendado)" -ForegroundColor White
Write-Host "2. Construir imagen Docker localmente" -ForegroundColor White
Write-Host "3. Ejecutar localmente con Docker" -ForegroundColor White
Write-Host "4. Instalar AWS CLI y desplegar" -ForegroundColor White
Write-Host ""

$option = Read-Host "Selecciona una opción (1-4)"

switch ($option) {
    "1" {
        Write-Host ""
        Write-Host "⚠️  Para desplegar en AWS App Runner necesitas AWS CLI instalado" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Opciones:" -ForegroundColor Cyan
        Write-Host "1. Instalar AWS CLI ahora (recomendado)" -ForegroundColor White
        Write-Host "2. Desplegar manualmente desde la consola de AWS" -ForegroundColor White
        Write-Host ""
        
        $awsOption = Read-Host "Selecciona una opción (1-2)"
        
        if ($awsOption -eq "1") {
            Write-Host ""
            Write-Host "Instalando AWS CLI..." -ForegroundColor Green
            .\install-aws-cli.ps1
            
            Write-Host ""
            Write-Host "Cierra y vuelve a abrir PowerShell, luego ejecuta:" -ForegroundColor Yellow
            Write-Host "cd flowai-home" -ForegroundColor Cyan
            Write-Host ".\deploy-apprunner.ps1" -ForegroundColor Cyan
        } else {
            Write-Host ""
            Write-Host "📝 Pasos para desplegar manualmente:" -ForegroundColor Cyan
            Write-Host ""
            Write-Host "1. Construye la imagen Docker:" -ForegroundColor Yellow
            Write-Host "   cd flowai-home" -ForegroundColor White
            Write-Host "   docker build -t flowai-home:latest ." -ForegroundColor White
            Write-Host ""
            Write-Host "2. Ve a la consola de AWS:" -ForegroundColor Yellow
            Write-Host "   https://console.aws.amazon.com/apprunner/" -ForegroundColor Cyan
            Write-Host ""
            Write-Host "3. Sigue la guía en AWS_DEPLOYMENT.md" -ForegroundColor Yellow
        }
    }
    
    "2" {
        Write-Host ""
        Write-Host "🔨 Construyendo imagen Docker..." -ForegroundColor Green
        cd flowai-home
        docker build -t flowai-home:latest .
        cd ..
        Write-Host ""
        Write-Host "✅ Imagen construida: flowai-home:latest" -ForegroundColor Green
        Write-Host ""
        Write-Host "Para ejecutar localmente:" -ForegroundColor Yellow
        Write-Host "docker run -p 3000:3000 -e DATABASE_URL=<tu-db-url> flowai-home:latest" -ForegroundColor Cyan
    }
    
    "3" {
        Write-Host ""
        Write-Host "🐳 Ejecutando con Docker..." -ForegroundColor Green
        Write-Host ""
        $dbUrl = Read-Host "DATABASE_URL (deja vacío para usar SQLite local)"
        
        if ($dbUrl) {
            cd flowai-home
            docker build -t flowai-home:latest .
            docker run -p 3000:3000 -e DATABASE_URL=$dbUrl flowai-home:latest
        } else {
            Write-Host ""
            Write-Host "Para desarrollo local, mejor usa:" -ForegroundColor Yellow
            Write-Host "npm run dev" -ForegroundColor Cyan
        }
    }
    
    "4" {
        Write-Host ""
        Write-Host "📥 Instalando AWS CLI..." -ForegroundColor Green
        .\install-aws-cli.ps1
        
        Write-Host ""
        Write-Host "✅ AWS CLI instalado" -ForegroundColor Green
        Write-Host ""
        Write-Host "Ahora ejecuta:" -ForegroundColor Yellow
        Write-Host "cd flowai-home" -ForegroundColor Cyan
        Write-Host ".\deploy-apprunner.ps1" -ForegroundColor Cyan
    }
    
    default {
        Write-Host ""
        Write-Host "❌ Opción inválida" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "📚 Documentación completa en:" -ForegroundColor Cyan
Write-Host "- AWS_DEPLOYMENT.md (Guía completa)" -ForegroundColor White
Write-Host "- flowai-home/README-DEPLOYMENT.md (Guía rápida)" -ForegroundColor White
Write-Host "- RESUMEN_AWS.md (Resumen ejecutivo)" -ForegroundColor White
Write-Host ""
