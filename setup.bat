@echo off
REM Script de Setup Automatizado - EJAcomCuidado
REM Para Windows

echo ======================================
echo 🎓 EJAcomCuidado - Setup Automatizado
echo ======================================
echo.

REM Verificar Docker
echo 📦 Verificando dependências...
echo.

docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker não encontrado
    echo Por favor, instale o Docker Desktop: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)
echo ✓ Docker encontrado

docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Compose não encontrado
    echo Por favor, instale o Docker Desktop: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)
echo ✓ Docker Compose encontrado

echo.
echo ✓ Todas as dependências instaladas!
echo.

REM Verificar se .env existe
if not exist .env (
    echo ⚙️  Criando arquivo de configuração...
    if exist .env.example (
        copy .env.example .env
        echo ✓ Arquivo .env criado
        echo.
        echo ⚠️  IMPORTANTE: Edite o arquivo .env com suas credenciais do Supabase
        echo.
        echo Você precisa:
        echo 1. Criar uma conta em https://supabase.com
        echo 2. Criar um novo projeto
        echo 3. Executar o script SQL em supabase\schema.sql
        echo 4. Copiar as chaves API para o arquivo .env
        echo.
        pause
    ) else (
        echo ❌ Arquivo .env.example não encontrado
        pause
        exit /b 1
    )
) else (
    echo ✓ Arquivo .env já existe
)

echo.
echo 🚀 Iniciando a plataforma...
echo.

REM Parar containers existentes
docker-compose down 2>nul

REM Iniciar containers
echo 📦 Baixando e construindo containers (pode levar alguns minutos)...
docker-compose up -d --build

REM Aguardar containers iniciarem
echo.
echo ⏳ Aguardando serviços iniciarem...
timeout /t 10 /nobreak >nul

REM Verificar status
echo.
echo 📊 Status dos serviços:
docker-compose ps

echo.
echo ======================================
echo ✅ Setup concluído!
echo ======================================
echo.
echo 🌐 Acesse a plataforma em: http://localhost
echo.
echo 👤 Login padrão:
echo    Email: admin@ejacomcuidado.com
echo    Senha: admin
echo.
echo 📝 Comandos úteis:
echo    docker-compose logs -f     # Ver logs
echo    docker-compose down        # Parar
echo    docker-compose restart     # Reiniciar
echo.
echo 📚 Documentação completa: README.md
echo.
pause
