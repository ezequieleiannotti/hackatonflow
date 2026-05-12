# Script de despliegue para AWS App Runner (PowerShell)

$ErrorActionPreference = "Stop"

Write-Host "🚀 Desplegando FlowAI Home en AWS App Runner..." -ForegroundColor Cyan
Write-Host ""

# Variables
$APP_NAME = "flowai-home"
$REGION = if ($env:AWS_REGION) { $env:AWS_REGION } else { "us-east-1" }
$ECR_REPO_NAME = "flowai-home"
$AWS_ACCOUNT_ID = (aws sts get-caller-identity --query Account --output text)
$ECR_REPO_URI = "$AWS_ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/$ECR_REPO_NAME"
$TIMESTAMP = Get-Date -Format "yyyyMMdd-HHmmss"

Write-Host "📦 Configuración:" -ForegroundColor Yellow
Write-Host "  - App Name: $APP_NAME"
Write-Host "  - Region: $REGION"
Write-Host "  - ECR Repository: $ECR_REPO_URI"
Write-Host ""

# Paso 1: Crear repositorio ECR si no existe
Write-Host "1️⃣ Verificando repositorio ECR..." -ForegroundColor Green
try {
    aws ecr describe-repositories --repository-names $ECR_REPO_NAME --region $REGION 2>$null | Out-Null
    Write-Host "   ✅ Repositorio ECR ya existe" -ForegroundColor Green
} catch {
    Write-Host "   Creando repositorio ECR..." -ForegroundColor Yellow
    aws ecr create-repository `
        --repository-name $ECR_REPO_NAME `
        --region $REGION `
        --image-scanning-configuration scanOnPush=true
    Write-Host "   ✅ Repositorio ECR creado" -ForegroundColor Green
}

# Paso 2: Login a ECR
Write-Host ""
Write-Host "2️⃣ Autenticando con ECR..." -ForegroundColor Green
$ecrPassword = aws ecr get-login-password --region $REGION
$ecrPassword | docker login --username AWS --password-stdin $ECR_REPO_URI
Write-Host "   ✅ Autenticación exitosa" -ForegroundColor Green

# Paso 3: Build de la imagen Docker
Write-Host ""
Write-Host "3️⃣ Construyendo imagen Docker..." -ForegroundColor Green
docker build -t "${APP_NAME}:latest" .
docker tag "${APP_NAME}:latest" "${ECR_REPO_URI}:latest"
docker tag "${APP_NAME}:latest" "${ECR_REPO_URI}:${TIMESTAMP}"
Write-Host "   ✅ Imagen construida" -ForegroundColor Green

# Paso 4: Push a ECR
Write-Host ""
Write-Host "4️⃣ Subiendo imagen a ECR..." -ForegroundColor Green
docker push "${ECR_REPO_URI}:latest"
docker push "${ECR_REPO_URI}:${TIMESTAMP}"
Write-Host "   ✅ Imagen subida" -ForegroundColor Green

# Paso 5: Crear o actualizar App Runner service
Write-Host ""
Write-Host "5️⃣ Desplegando en App Runner..." -ForegroundColor Green

# Verificar si el servicio ya existe
$existingService = aws apprunner list-services --region $REGION --query "ServiceSummaryList[?ServiceName=='$APP_NAME'].ServiceArn" --output text

if ($existingService) {
    Write-Host "   Actualizando servicio existente..." -ForegroundColor Yellow
    
    aws apprunner update-service `
        --service-arn $existingService `
        --source-configuration "ImageRepository={ImageIdentifier=${ECR_REPO_URI}:latest,ImageRepositoryType=ECR,ImageConfiguration={Port=3000}}" `
        --region $REGION
    
    Write-Host "   ✅ Servicio actualizado" -ForegroundColor Green
} else {
    Write-Host "   Creando nuevo servicio..." -ForegroundColor Yellow
    
    # Crear rol de acceso a ECR si no existe
    $ROLE_NAME = "AppRunnerECRAccessRole"
    try {
        aws iam get-role --role-name $ROLE_NAME 2>$null | Out-Null
    } catch {
        Write-Host "   Creando rol IAM para App Runner..." -ForegroundColor Yellow
        
        $trustPolicy = @"
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "build.apprunner.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
"@
        
        $trustPolicy | Out-File -FilePath "$env:TEMP\trust-policy.json" -Encoding utf8
        
        aws iam create-role `
            --role-name $ROLE_NAME `
            --assume-role-policy-document "file://$env:TEMP\trust-policy.json"
        
        aws iam attach-role-policy `
            --role-name $ROLE_NAME `
            --policy-arn "arn:aws:iam::aws:policy/service-role/AWSAppRunnerServicePolicyForECRAccess"
        
        Write-Host "   ✅ Rol IAM creado" -ForegroundColor Green
        Start-Sleep -Seconds 10
    }
    
    $ROLE_ARN = "arn:aws:iam::${AWS_ACCOUNT_ID}:role/${ROLE_NAME}"
    
    aws apprunner create-service `
        --service-name $APP_NAME `
        --source-configuration "ImageRepository={ImageIdentifier=${ECR_REPO_URI}:latest,ImageRepositoryType=ECR,ImageConfiguration={Port=3000}},AutoDeploymentsEnabled=true,AuthenticationConfiguration={AccessRoleArn=$ROLE_ARN}" `
        --instance-configuration "Cpu=1024,Memory=2048" `
        --health-check-configuration "Protocol=HTTP,Path=/,Interval=10,Timeout=5,HealthyThreshold=1,UnhealthyThreshold=5" `
        --region $REGION
    
    Write-Host "   ✅ Servicio creado" -ForegroundColor Green
}

# Paso 6: Obtener URL del servicio
Write-Host ""
Write-Host "6️⃣ Obteniendo URL del servicio..." -ForegroundColor Green
Start-Sleep -Seconds 5
$SERVICE_ARN = aws apprunner list-services --region $REGION --query "ServiceSummaryList[?ServiceName=='$APP_NAME'].ServiceArn" --output text
$SERVICE_URL = aws apprunner describe-service --service-arn $SERVICE_ARN --region $REGION --query "Service.ServiceUrl" --output text

Write-Host ""
Write-Host "✅ ¡Despliegue completado!" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 URL del servicio: https://$SERVICE_URL" -ForegroundColor Cyan
Write-Host ""
Write-Host "📊 Para ver el estado del servicio:" -ForegroundColor Yellow
Write-Host "   aws apprunner describe-service --service-arn $SERVICE_ARN --region $REGION"
Write-Host ""
Write-Host "📝 Para ver los logs:" -ForegroundColor Yellow
Write-Host "   aws apprunner list-operations --service-arn $SERVICE_ARN --region $REGION"
Write-Host ""
