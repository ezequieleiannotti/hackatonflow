#!/bin/bash
# Script de despliegue para AWS App Runner

set -e

echo "🚀 Desplegando FlowAI Home en AWS App Runner..."

# Variables
APP_NAME="flowai-home"
REGION="${AWS_REGION:-us-east-1}"
ECR_REPO_NAME="flowai-home"
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
ECR_REPO_URI="${AWS_ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com/${ECR_REPO_NAME}"

echo "📦 Configuración:"
echo "  - App Name: $APP_NAME"
echo "  - Region: $REGION"
echo "  - ECR Repository: $ECR_REPO_URI"
echo ""

# Paso 1: Crear repositorio ECR si no existe
echo "1️⃣ Verificando repositorio ECR..."
if ! aws ecr describe-repositories --repository-names $ECR_REPO_NAME --region $REGION 2>/dev/null; then
    echo "   Creando repositorio ECR..."
    aws ecr create-repository \
        --repository-name $ECR_REPO_NAME \
        --region $REGION \
        --image-scanning-configuration scanOnPush=true
    echo "   ✅ Repositorio ECR creado"
else
    echo "   ✅ Repositorio ECR ya existe"
fi

# Paso 2: Login a ECR
echo ""
echo "2️⃣ Autenticando con ECR..."
aws ecr get-login-password --region $REGION | docker login --username AWS --password-stdin $ECR_REPO_URI
echo "   ✅ Autenticación exitosa"

# Paso 3: Build de la imagen Docker
echo ""
echo "3️⃣ Construyendo imagen Docker..."
docker build -t $APP_NAME:latest .
docker tag $APP_NAME:latest $ECR_REPO_URI:latest
docker tag $APP_NAME:latest $ECR_REPO_URI:$(date +%Y%m%d-%H%M%S)
echo "   ✅ Imagen construida"

# Paso 4: Push a ECR
echo ""
echo "4️⃣ Subiendo imagen a ECR..."
docker push $ECR_REPO_URI:latest
docker push $ECR_REPO_URI:$(date +%Y%m%d-%H%M%S)
echo "   ✅ Imagen subida"

# Paso 5: Crear o actualizar App Runner service
echo ""
echo "5️⃣ Desplegando en App Runner..."

# Verificar si el servicio ya existe
if aws apprunner list-services --region $REGION --query "ServiceSummaryList[?ServiceName=='$APP_NAME'].ServiceArn" --output text | grep -q .; then
    echo "   Actualizando servicio existente..."
    SERVICE_ARN=$(aws apprunner list-services --region $REGION --query "ServiceSummaryList[?ServiceName=='$APP_NAME'].ServiceArn" --output text)
    
    aws apprunner update-service \
        --service-arn $SERVICE_ARN \
        --source-configuration "ImageRepository={ImageIdentifier=$ECR_REPO_URI:latest,ImageRepositoryType=ECR,ImageConfiguration={Port=3000}}" \
        --region $REGION
    
    echo "   ✅ Servicio actualizado"
else
    echo "   Creando nuevo servicio..."
    
    # Crear rol de acceso a ECR si no existe
    ROLE_NAME="AppRunnerECRAccessRole"
    if ! aws iam get-role --role-name $ROLE_NAME 2>/dev/null; then
        echo "   Creando rol IAM para App Runner..."
        
        cat > /tmp/trust-policy.json <<EOF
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
EOF
        
        aws iam create-role \
            --role-name $ROLE_NAME \
            --assume-role-policy-document file:///tmp/trust-policy.json
        
        aws iam attach-role-policy \
            --role-name $ROLE_NAME \
            --policy-arn arn:aws:iam::aws:policy/service-role/AWSAppRunnerServicePolicyForECRAccess
        
        echo "   ✅ Rol IAM creado"
        sleep 10  # Esperar a que el rol se propague
    fi
    
    ROLE_ARN="arn:aws:iam::${AWS_ACCOUNT_ID}:role/${ROLE_NAME}"
    
    aws apprunner create-service \
        --service-name $APP_NAME \
        --source-configuration "ImageRepository={ImageIdentifier=$ECR_REPO_URI:latest,ImageRepositoryType=ECR,ImageConfiguration={Port=3000}},AutoDeploymentsEnabled=true,AuthenticationConfiguration={AccessRoleArn=$ROLE_ARN}" \
        --instance-configuration "Cpu=1024,Memory=2048" \
        --health-check-configuration "Protocol=HTTP,Path=/,Interval=10,Timeout=5,HealthyThreshold=1,UnhealthyThreshold=5" \
        --region $REGION
    
    echo "   ✅ Servicio creado"
fi

# Paso 6: Obtener URL del servicio
echo ""
echo "6️⃣ Obteniendo URL del servicio..."
sleep 5
SERVICE_ARN=$(aws apprunner list-services --region $REGION --query "ServiceSummaryList[?ServiceName=='$APP_NAME'].ServiceArn" --output text)
SERVICE_URL=$(aws apprunner describe-service --service-arn $SERVICE_ARN --region $REGION --query "Service.ServiceUrl" --output text)

echo ""
echo "✅ ¡Despliegue completado!"
echo ""
echo "🌐 URL del servicio: https://$SERVICE_URL"
echo ""
echo "📊 Para ver el estado del servicio:"
echo "   aws apprunner describe-service --service-arn $SERVICE_ARN --region $REGION"
echo ""
echo "📝 Para ver los logs:"
echo "   aws apprunner list-operations --service-arn $SERVICE_ARN --region $REGION"
echo ""
