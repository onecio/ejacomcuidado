#!/bin/bash

# Script de Setup Automatizado - EJAcomCuidado
# Para Linux/Mac

echo "======================================"
echo "🎓 EJAcomCuidado - Setup Automatizado"
echo "======================================"
echo ""

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função para verificar comando
check_command() {
    if ! command -v $1 &> /dev/null; then
        echo -e "${RED}✗ $1 não encontrado${NC}"
        return 1
    else
        echo -e "${GREEN}✓ $1 encontrado${NC}"
        return 0
    fi
}

# Verificar dependências
echo "📦 Verificando dependências..."
echo ""

if ! check_command docker; then
    echo -e "${YELLOW}Por favor, instale o Docker: https://docs.docker.com/get-docker/${NC}"
    exit 1
fi

if ! check_command docker-compose; then
    echo -e "${YELLOW}Por favor, instale o Docker Compose: https://docs.docker.com/compose/install/${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}✓ Todas as dependências instaladas!${NC}"
echo ""

# Verificar se .env existe
if [ ! -f .env ]; then
    echo "⚙️  Criando arquivo de configuração..."
    if [ -f .env.example ]; then
        cp .env.example .env
        echo -e "${GREEN}✓ Arquivo .env criado${NC}"
        echo -e "${YELLOW}⚠️  Por favor, edite o arquivo .env com suas credenciais do Supabase${NC}"
        echo ""
        echo "Você precisa:"
        echo "1. Criar uma conta em https://supabase.com"
        echo "2. Criar um novo projeto"
        echo "3. Executar o script SQL em supabase/schema.sql"
        echo "4. Copiar as chaves API para o arquivo .env"
        echo ""
        read -p "Pressione ENTER quando tiver configurado o .env..."
    else
        echo -e "${RED}✗ Arquivo .env.example não encontrado${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✓ Arquivo .env já existe${NC}"
fi

echo ""
echo "🚀 Iniciando a plataforma..."
echo ""

# Parar containers existentes
docker-compose down 2>/dev/null

# Iniciar containers
echo "📦 Baixando e construindo containers (pode levar alguns minutos)..."
docker-compose up -d --build

# Aguardar containers iniciarem
echo ""
echo "⏳ Aguardando serviços iniciarem..."
sleep 10

# Verificar status
echo ""
echo "📊 Status dos serviços:"
docker-compose ps

# Verificar health check
echo ""
echo "🏥 Verificando health check..."
sleep 5

if curl -f http://localhost/health &> /dev/null; then
    echo -e "${GREEN}✓ Backend está funcionando!${NC}"
else
    echo -e "${YELLOW}⚠️  Backend ainda iniciando, aguarde mais alguns segundos...${NC}"
fi

echo ""
echo "======================================"
echo -e "${GREEN}✅ Setup concluído!${NC}"
echo "======================================"
echo ""
echo "🌐 Acesse a plataforma em: http://localhost"
echo ""
echo "👤 Login padrão:"
echo "   Email: admin@ejacomcuidado.com"
echo "   Senha: admin"
echo ""
echo "📝 Comandos úteis:"
echo "   docker-compose logs -f     # Ver logs"
echo "   docker-compose down        # Parar"
echo "   docker-compose restart     # Reiniciar"
echo ""
echo "📚 Documentação completa: README.md"
echo ""
