# Comandos Útiles para AWS App Runner - FlowAI Home
# Guarda este archivo para referencia rápida

$APP_NAME = "flowai-home"
$REGION = "us-east-1"

Write-Host "🔧 Comandos Útiles para AWS App Runner" -ForegroundColor Cyan
Write-Host ""

# Función para obtener el ARN del servicio
function Get-ServiceArn {
    return aws apprunner list-services --region $REGION --query "ServiceSummaryList[?ServiceName=='$APP_NAME'].ServiceArn" --output text
}

# Menú principal
Write-Host "Selecciona una opción:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1.  Ver estado del servicio" -ForegroundColor White
Write-Host "2.  Ver logs en tiempo real" -ForegroundColor White
Write-Host "3.  Ver URL del servicio" -ForegroundColor White
Write-Host "4.  Ver variables de entorno" -ForegroundColor White
Write-Host "5.  Actualizar variables de entorno" -ForegroundColor White
Write-Host "6.  Ver métricas" -ForegroundColor White
Write-Host "7.  Ver operaciones recientes" -ForegroundColor White
Write-Host "8.  Pausar servicio" -ForegroundColor White
Write-Host "9.  Reanudar servicio" -ForegroundColor White
Write-Host "10. Eliminar servicio" -ForegroundColor White
Write-Host "11. Ver costos estimados" -ForegroundColor White
Write-Host "12. Ejecutar migraciones" -ForegroundColor White
Write-Host "0.  Salir" -ForegroundColor White
Write-Host ""

$option = Read-Host "Opción"

switch ($option) {
    "1" {
        Write-Host ""
        Write-Host "📊 Estado del servicio:" -ForegroundColor Green
        $SERVICE_ARN = Get-ServiceArn
        aws apprunner describe-service --service-arn $SERVICE_ARN --region $REGION --query "Service.{Status:Status,ServiceUrl:ServiceUrl,CreatedAt:CreatedAt,UpdatedAt:UpdatedAt}" --output table
    }
    
    "2" {
        Write-Host ""
        Write-Host "📝 Logs en tiempo real (Ctrl+C para salir):" -ForegroundColor Green
        aws logs tail /aws/apprunner/$APP_NAME --follow --region $REGION
    }
    
    "3" {
        Write-Host ""
        Write-Host "🌐 URL del servicio:" -ForegroundColor Green
        $SERVICE_ARN = Get-ServiceArn
        $SERVICE_URL = aws apprunner describe-service --service-arn $SERVICE_ARN --region $REGION --query "Service.ServiceUrl" --output text
        Write-Host "https://$SERVICE_URL" -ForegroundColor Cyan
    }
    
    "4" {
        Write-Host ""
        Write-Host "🔐 Variables de entorno:" -ForegroundColor Green
        $SERVICE_ARN = Get-ServiceArn
        aws apprunner describe-service --service-arn $SERVICE_ARN --region $REGION --query "Service.SourceConfiguration.ImageRepository.ImageConfiguration.RuntimeEnvironmentVariables" --output table
    }
    
    "5" {
        Write-Host ""
        Write-Host "🔧 Actualizar variables de entorno" -ForegroundColor Green
        Write-Host ""
        Write-Host "Variables disponibles:" -ForegroundColor Yellow
        Write-Host "- DATABASE_URL" -ForegroundColor White
        Write-Host "- AWS_KIRO_ENDPOINT" -ForegroundColor White
        Write-Host "- AWS_KIRO_API_KEY" -ForegroundColor White
        Write-Host "- FLOW_AUTH_SERVICE_URL" -ForegroundColor White
        Write-Host "- FLOW_AUTH_API_KEY" -ForegroundColor White
        Write-Host ""
        $varName = Read-Host "Nombre de la variable"
        $varValue = Read-Host "Valor de la variable"
        
        $SERVICE_ARN = Get-ServiceArn
        Write-Host ""
        Write-Host "Actualizando..." -ForegroundColor Yellow
        
        # Nota: Este comando es simplificado. En producción, deberías obtener todas las variables existentes y agregar la nueva
        aws apprunner update-service `
            --service-arn $SERVICE_ARN `
            --source-configuration "ImageRepository={ImageConfiguration={RuntimeEnvironmentVariables={$varName=$varValue}}}" `
            --region $REGION
        
        Write-Host "✅ Variable actualizada" -ForegroundColor Green
    }
    
    "6" {
        Write-Host ""
        Write-Host "📈 Métricas del servicio:" -ForegroundColor Green
        Write-Host ""
        Write-Host "Para ver métricas detalladas, ve a:" -ForegroundColor Yellow
        Write-Host "AWS Console → CloudWatch → Metrics → AppRunner" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "O ejecuta:" -ForegroundColor Yellow
        Write-Host "aws cloudwatch get-metric-statistics --namespace AWS/AppRunner --metric-name RequestCount --dimensions Name=ServiceName,Value=$APP_NAME --start-time (Get-Date).AddHours(-1).ToString('yyyy-MM-ddTHH:mm:ss') --end-time (Get-Date).ToString('yyyy-MM-ddTHH:mm:ss') --period 300 --statistics Sum --region $REGION" -ForegroundColor Cyan
    }
    
    "7" {
        Write-Host ""
        Write-Host "🔄 Operaciones recientes:" -ForegroundColor Green
        $SERVICE_ARN = Get-ServiceArn
        aws apprunner list-operations --service-arn $SERVICE_ARN --region $REGION --query "OperationSummaryList[0:5].{Type:Type,Status:Status,StartedAt:StartedAt,EndedAt:EndedAt}" --output table
    }
    
    "8" {
        Write-Host ""
        Write-Host "⏸️  Pausar servicio" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "⚠️  ADVERTENCIA: Esto detendrá el servicio y no estará accesible." -ForegroundColor Red
        $confirm = Read-Host "¿Estás seguro? (s/n)"
        
        if ($confirm -eq "s" -or $confirm -eq "S") {
            $SERVICE_ARN = Get-ServiceArn
            aws apprunner pause-service --service-arn $SERVICE_ARN --region $REGION
            Write-Host "✅ Servicio pausado" -ForegroundColor Green
        }
    }
    
    "9" {
        Write-Host ""
        Write-Host "▶️  Reanudar servicio" -ForegroundColor Green
        $SERVICE_ARN = Get-ServiceArn
        aws apprunner resume-service --service-arn $SERVICE_ARN --region $REGION
        Write-Host "✅ Servicio reanudado" -ForegroundColor Green
    }
    
    "10" {
        Write-Host ""
        Write-Host "🗑️  Eliminar servicio" -ForegroundColor Red
        Write-Host ""
        Write-Host "⚠️  ADVERTENCIA: Esto eliminará permanentemente el servicio." -ForegroundColor Red
        Write-Host "Los datos en la base de datos NO se eliminarán." -ForegroundColor Yellow
        Write-Host ""
        $confirm = Read-Host "¿Estás COMPLETAMENTE seguro? Escribe 'ELIMINAR' para confirmar"
        
        if ($confirm -eq "ELIMINAR") {
            $SERVICE_ARN = Get-ServiceArn
            aws apprunner delete-service --service-arn $SERVICE_ARN --region $REGION
            Write-Host "✅ Servicio eliminado" -ForegroundColor Green
        } else {
            Write-Host "❌ Operación cancelada" -ForegroundColor Yellow
        }
    }
    
    "11" {
        Write-Host ""
        Write-Host "💰 Costos estimados:" -ForegroundColor Green
        Write-Host ""
        Write-Host "Para ver costos reales, ve a:" -ForegroundColor Yellow
        Write-Host "AWS Console → Cost Explorer" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "O ejecuta:" -ForegroundColor Yellow
        Write-Host "aws ce get-cost-and-usage --time-period Start=(Get-Date).AddDays(-30).ToString('yyyy-MM-dd'),End=(Get-Date).ToString('yyyy-MM-dd') --granularity MONTHLY --metrics BlendedCost --filter file://filter.json --region us-east-1" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Costos estimados mensuales:" -ForegroundColor Yellow
        Write-Host "- App Runner (1 vCPU + 2GB): ~`$5/mes" -ForegroundColor White
        Write-Host "- Tráfico (10GB): ~`$1/mes" -ForegroundColor White
        Write-Host "- Total estimado: ~`$6/mes" -ForegroundColor White
    }
    
    "12" {
        Write-Host ""
        Write-Host "🔄 Ejecutar migraciones" -ForegroundColor Green
        Write-Host ""
        Write-Host "Para ejecutar migraciones, necesitas:" -ForegroundColor Yellow
        Write-Host "1. Configurar DATABASE_URL localmente" -ForegroundColor White
        Write-Host "2. Ejecutar: npm run migrate" -ForegroundColor White
        Write-Host ""
        $runNow = Read-Host "¿Ejecutar ahora? (s/n)"
        
        if ($runNow -eq "s" -or $runNow -eq "S") {
            Write-Host ""
            $dbUrl = Read-Host "DATABASE_URL"
            $env:DATABASE_URL = $dbUrl
            
            cd flowai-home
            npm run migrate
            cd ..
            
            Write-Host "✅ Migraciones ejecutadas" -ForegroundColor Green
        }
    }
    
    "0" {
        Write-Host ""
        Write-Host "👋 ¡Hasta luego!" -ForegroundColor Cyan
        exit
    }
    
    default {
        Write-Host ""
        Write-Host "❌ Opción inválida" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Presiona Enter para continuar..." -ForegroundColor Gray
Read-Host
