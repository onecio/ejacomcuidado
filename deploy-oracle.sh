#!/bin/bash

################################################################################
# Script de Deploy Automatizado - EJAcomCuidado
# Oracle Cloud Infrastructure
# Domínio: educar.social.br
# IP: 129.153.25.150
# SO: Ubuntu 24.04 LTS (Noble Numbat)
# Diretório de execução: ~/ejacomcuidado
################################################################################

set -e  # Parar em caso de erro

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Variáveis
DOMAIN="educar.social.br"
EMAIL="seu-email@exemplo.com"  # ALTERAR
PROJECT_DIR="$HOME/ejacomcuidado"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

################################################################################
# Verificações iniciais
################################################################################

check_ubuntu_version() {
    if [ -f /etc/os-release ]; then
        . /etc/os-release
        print_info "Sistema Operacional: $NAME $VERSION"
        
        if [ "$ID" != "ubuntu" ]; then
            print_warning "Este script foi testado apenas no Ubuntu"
            read -p "Continuar mesmo assim? (s/N): " continue
            if [[ $continue != "s" && $continue != "S" ]]; then
                exit 1
            fi
        fi
        
        # Verificar versão recomendada
        if [[ "$VERSION_ID" == "24.04" ]]; then
            print_success "Ubuntu 24.04 LTS detectado - Versão recomendada!"
        elif [[ "$VERSION_ID" == "22.04" ]] || [[ "$VERSION_ID" == "20.04" ]]; then
            print_warning "Ubuntu $VERSION_ID detectado - Recomendado: 24.04 LTS"
        else
            print_warning "Versão do Ubuntu não testada: $VERSION_ID"
        fi
    else
        print_error "Não foi possível detectar a versão do sistema"
        exit 1
    fi
}

check_directory() {
    print_info "Diretório atual: $(pwd)"
    print_info "Diretório do script: $SCRIPT_DIR"
    print_info "Diretório do projeto: $PROJECT_DIR"
    
    # Se executando do diretório do projeto
    if [ "$(pwd)" = "$PROJECT_DIR" ] || [ "$(pwd)" = "$SCRIPT_DIR" ]; then
        print_success "Executando do diretório correto"
    else
        print_warning "Script não está sendo executado do diretório do projeto"
        print_info "Diretório esperado: $PROJECT_DIR"
    fi
}

################################################################################
# Funções auxiliares
################################################################################

print_header() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}\n"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

check_root() {
    if [ "$EUID" -eq 0 ]; then 
        print_error "Por favor, NÃO execute como root. Use sudo quando necessário."
        exit 1
    fi
}

check_internet() {
    print_info "Verificando conexão com internet..."
    if ping -c 1 google.com &> /dev/null; then
        print_success "Conexão OK"
    else
        print_error "Sem conexão com internet"
        exit 1
    fi
}

################################################################################
# Instalação de dependências
################################################################################

install_docker() {
    print_header "Instalando Docker (Ubuntu 24.04)"
    
    if command -v docker &> /dev/null; then
        print_warning "Docker já está instalado"
        docker --version
        return 0
    fi
    
    print_info "Removendo versões antigas..."
    sudo apt-get remove -y docker docker-engine docker.io containerd runc 2>/dev/null || true
    
    print_info "Instalando dependências..."
    sudo apt-get update
    sudo apt-get install -y \
        ca-certificates \
        curl \
        gnupg \
        lsb-release \
        software-properties-common
    
    print_info "Adicionando chave GPG do Docker (método Ubuntu 24.04)..."
    sudo install -m 0755 -d /etc/apt/keyrings
    sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
    sudo chmod a+r /etc/apt/keyrings/docker.asc
    
    print_info "Configurando repositório..."
    echo \
      "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
      $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
      sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    
    print_info "Instalando Docker..."
    sudo apt-get update
    sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    
    print_info "Adicionando usuário ao grupo docker..."
    sudo usermod -aG docker $USER
    
    print_success "Docker instalado com sucesso!"
    docker --version
    docker compose version
    
    print_warning "IMPORTANTE: Você precisa fazer logout e login novamente para o grupo docker ter efeito"
    print_info "Ou execute: newgrp docker"
}

install_certbot() {
    print_header "Instalando Certbot"
    
    if command -v certbot &> /dev/null; then
        print_warning "Certbot já está instalado"
        certbot --version
        return 0
    fi
    
    print_info "Instalando Certbot..."
    sudo apt-get update
    sudo apt-get install -y certbot python3-certbot-nginx
    
    print_success "Certbot instalado com sucesso!"
    certbot --version
}

################################################################################
# Configuração de Firewall
################################################################################

setup_firewall() {
    print_header "Configurando Firewall"
    
    print_info "Configurando UFW..."
    
    # Ativar UFW se não estiver
    if ! sudo ufw status | grep -q "Status: active"; then
        sudo ufw --force enable
    fi
    
    # Permitir SSH
    sudo ufw allow 22/tcp
    print_success "Porta 22 (SSH) permitida"
    
    # Permitir HTTP
    sudo ufw allow 80/tcp
    print_success "Porta 80 (HTTP) permitida"
    
    # Permitir HTTPS
    sudo ufw allow 443/tcp
    print_success "Porta 443 (HTTPS) permitida"
    
    # Configurar iptables para Oracle Cloud
    print_info "Configurando iptables..."
    sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
    sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
    
    # Salvar regras
    if command -v netfilter-persistent &> /dev/null; then
        sudo netfilter-persistent save
    else
        sudo mkdir -p /etc/iptables
        sudo iptables-save | sudo tee /etc/iptables/rules.v4 > /dev/null
    fi
    
    print_success "Firewall configurado!"
    echo ""
    sudo ufw status verbose
}

################################################################################
# Certificado SSL
################################################################################

obtain_ssl_certificate() {
    print_header "Obtendo Certificado SSL"
    
    # Verificar se já existe
    if [ -d "/etc/letsencrypt/live/$DOMAIN" ]; then
        print_warning "Certificado já existe para $DOMAIN"
        sudo certbot certificates
        read -p "Deseja renovar? (s/N): " renew
        if [[ $renew != "s" && $renew != "S" ]]; then
            return 0
        fi
        sudo certbot renew --force-renewal
        return 0
    fi
    
    print_info "Email para notificações: $EMAIL"
    print_warning "Certifique-se que o DNS está apontando para este servidor!"
    read -p "Continuar? (s/N): " continue
    
    if [[ $continue != "s" && $continue != "S" ]]; then
        print_error "Operação cancelada"
        exit 1
    fi
    
    # Criar diretório para desafio
    sudo mkdir -p /var/www/certbot
    
    # Obter certificado
    print_info "Obtendo certificado..."
    sudo certbot certonly --standalone \
        --preferred-challenges http \
        --email "$EMAIL" \
        --agree-tos \
        --no-eff-email \
        -d "$DOMAIN" \
        -d "www.$DOMAIN"
    
    print_success "Certificado obtido com sucesso!"
    sudo certbot certificates
}

################################################################################
# Deploy da aplicação
################################################################################

setup_project() {
    print_header "Configurando Projeto"
    
    # Verificar se diretório existe
    if [ ! -d "$PROJECT_DIR" ]; then
        print_error "Diretório do projeto não encontrado: $PROJECT_DIR"
        echo ""
        print_info "Opções:"
        print_info "1. Clone o repositório: git clone <url> ~/ejacomcuidado"
        print_info "2. Faça upload via SCP do seu computador local:"
        print_info "   scp -r /caminho/local/TCC_16_11_25_CD ubuntu@129.153.25.150:~/ejacomcuidado"
        print_info "3. Use WinSCP ou FileZilla para transferir os arquivos"
        echo ""
        read -p "Deseja criar o diretório agora? (s/N): " create
        if [[ $create == "s" || $create == "S" ]]; then
            mkdir -p "$PROJECT_DIR"
            print_success "Diretório criado: $PROJECT_DIR"
            print_warning "Agora você precisa transferir os arquivos do projeto para este diretório"
            exit 0
        else
            exit 1
        fi
    fi
    
    cd "$PROJECT_DIR" || exit 1
    print_success "Diretório do projeto: $PROJECT_DIR"
    
    # Verificar arquivos essenciais
    print_info "Verificando arquivos essenciais..."
    local missing_files=()
    
    [ ! -f "docker-compose.yml" ] && missing_files+=("docker-compose.yml")
    [ ! -d "backend" ] && missing_files+=("backend/")
    [ ! -d "frontend" ] && missing_files+=("frontend/")
    [ ! -d "nginx" ] && missing_files+=("nginx/")
    
    if [ ${#missing_files[@]} -gt 0 ]; then
        print_error "Arquivos/pastas essenciais não encontrados:"
        for file in "${missing_files[@]}"; do
            echo "  ❌ $file"
        done
        print_info "Certifique-se de que transferiu todos os arquivos do projeto"
        exit 1
    fi
    
    print_success "Todos os arquivos essenciais encontrados"
    
    # Verificar .env
    if [ ! -f ".env" ]; then
        print_warning "Arquivo .env não encontrado!"
        
        if [ -f ".env.example" ]; then
            print_info "Criando .env a partir de .env.example..."
            cp .env.example .env
            print_warning "IMPORTANTE: Edite o arquivo .env com suas credenciais!"
            print_info "Execute: nano $PROJECT_DIR/.env"
            read -p "Pressione Enter para continuar quando .env estiver configurado..."
        else
            print_error ".env.example também não encontrado!"
            print_info "Crie manualmente: nano $PROJECT_DIR/.env"
            exit 1
        fi
    else
        print_success "Arquivo .env encontrado"
    fi
    
    # Mostrar estrutura do projeto
    echo ""
    print_info "Estrutura do projeto:"
    tree -L 2 "$PROJECT_DIR" 2>/dev/null || ls -la "$PROJECT_DIR"
}

deploy_application() {
    print_header "Fazendo Deploy da Aplicação"
    
    # Garantir que estamos no diretório correto
    if [ ! -d "$PROJECT_DIR" ]; then
        print_error "Diretório do projeto não encontrado: $PROJECT_DIR"
        exit 1
    fi
    
    cd "$PROJECT_DIR" || exit 1
    print_info "Diretório atual: $(pwd)"
    
    # Verificar se docker compose está disponível
    if ! command -v docker &> /dev/null; then
        print_error "Docker não está instalado! Execute a opção 1 primeiro."
        return 1
    fi
    
    print_info "Parando containers existentes..."
    docker compose down || true
    
    print_info "Fazendo build das imagens (isso pode demorar 5-10 minutos)..."
    docker compose build --no-cache
    
    print_info "Iniciando serviços..."
    docker compose up -d
    
    # Aguardar containers iniciarem
    print_info "Aguardando containers iniciarem..."
    sleep 10
    
    print_success "Deploy concluído!"
    
    echo ""
    print_info "Status dos containers:"
    docker compose ps
    
    echo ""
    print_info "Comandos úteis:"
    echo "  Ver logs: cd $PROJECT_DIR && docker compose logs -f"
    echo "  Parar: cd $PROJECT_DIR && docker compose down"
    echo "  Reiniciar: cd $PROJECT_DIR && docker compose restart"
}

################################################################################
# Configurar renovação automática
################################################################################

setup_ssl_renewal() {
    print_header "Configurando Renovação Automática de SSL"
    
    # Criar script de renovação
    print_info "Criando script de renovação..."
    sudo tee /usr/local/bin/renew-ssl.sh > /dev/null <<'EOF'
#!/bin/bash

# Script de renovação automática SSL
# EJAcomCuidado

echo "==================================="
echo "Iniciando renovação SSL"
echo "Data: $(date)"
echo "==================================="

# Parar nginx
cd PROJECT_DIR_PLACEHOLDER
docker compose stop nginx

# Renovar certificado
certbot renew --standalone --quiet

# Reiniciar nginx
docker compose start nginx

# Verificar status
if docker compose ps | grep -q "nginx.*Up"; then
    echo "✅ Nginx reiniciado com sucesso"
else
    echo "❌ Erro ao reiniciar nginx"
    docker compose logs nginx
    exit 1
fi

echo "==================================="
echo "Renovação concluída"
echo "==================================="
EOF
    
    # Substituir placeholder
    sudo sed -i "s|PROJECT_DIR_PLACEHOLDER|$PROJECT_DIR|g" /usr/local/bin/renew-ssl.sh
    
    # Dar permissão
    sudo chmod +x /usr/local/bin/renew-ssl.sh
    print_success "Script criado em /usr/local/bin/renew-ssl.sh"
    
    # Configurar cron
    print_info "Configurando cron job..."
    (sudo crontab -l 2>/dev/null; echo "0 3 1,15 * * /usr/local/bin/renew-ssl.sh >> /var/log/ssl-renewal.log 2>&1") | sudo crontab -
    
    print_success "Renovação automática configurada!"
    print_info "O certificado será renovado nos dias 1 e 15 de cada mês às 3:00 AM"
}

################################################################################
# Testes finais
################################################################################

run_tests() {
    print_header "Executando Testes Finais"
    
    print_info "Testando HTTP → HTTPS redirect..."
    if curl -sI "http://$DOMAIN" | grep -q "301"; then
        print_success "Redirecionamento HTTP → HTTPS OK"
    else
        print_warning "Redirecionamento pode não estar funcionando"
    fi
    
    print_info "Testando HTTPS..."
    if curl -sI "https://$DOMAIN" | grep -q "200"; then
        print_success "HTTPS OK"
    else
        print_warning "HTTPS pode não estar funcionando corretamente"
    fi
    
    print_info "Testando API..."
    if curl -sI "https://$DOMAIN/api" | grep -q "200\|404"; then
        print_success "API respondendo"
    else
        print_warning "API pode não estar respondendo"
    fi
    
    echo ""
    print_success "Testes concluídos!"
}

################################################################################
# Menu principal
################################################################################

show_menu() {
    clear
    echo -e "${BLUE}"
    echo "========================================"
    echo "  Deploy EJAcomCuidado - Oracle Cloud"
    echo "  Domínio: $DOMAIN"
    echo "  Ubuntu 24.04 LTS"
    echo "========================================"
    echo -e "${NC}"
    echo ""
    echo "INSTRUÇÕES DE USO:"
    echo "1. Certifique-se de estar conectado ao servidor: ssh ubuntu@129.153.25.150"
    echo "2. Navegue até o diretório do projeto: cd ~/ejacomcuidado"
    echo "3. Execute o script: ./deploy-oracle.sh"
    echo "4. Para deploy completo, escolha a opção 7"
    echo ""
    echo "DIRETÓRIOS:"
    echo "- Projeto: $PROJECT_DIR"
    echo "- Atual: $(pwd)"
    echo ""
    echo "OPÇÕES:"
    echo "1. Instalar todas as dependências"
    echo "2. Configurar firewall"
    echo "3. Obter certificado SSL"
    echo "4. Deploy da aplicação"
    echo "5. Configurar renovação automática SSL"
    echo "6. Executar testes"
    echo "7. Deploy completo (tudo acima)"
    echo "8. Ver logs da aplicação"
    echo "9. Status dos containers"
    echo "0. Sair"
    echo ""
}

################################################################################
# Execução principal
################################################################################

main() {
    check_root
    check_internet
    check_ubuntu_version
    check_directory
    
    while true; do
        show_menu
        read -p "Escolha uma opção: " choice
        
        case $choice in
            1)
                install_docker
                install_certbot
                print_success "Dependências instaladas!"
                read -p "Pressione Enter para continuar..."
                ;;
            2)
                setup_firewall
                read -p "Pressione Enter para continuar..."
                ;;
            3)
                obtain_ssl_certificate
                read -p "Pressione Enter para continuar..."
                ;;
            4)
                setup_project
                deploy_application
                read -p "Pressione Enter para continuar..."
                ;;
            5)
                setup_ssl_renewal
                read -p "Pressione Enter para continuar..."
                ;;
            6)
                run_tests
                read -p "Pressione Enter para continuar..."
                ;;
            7)
                print_header "Deploy Completo"
                install_docker
                install_certbot
                setup_firewall
                obtain_ssl_certificate
                setup_project
                deploy_application
                setup_ssl_renewal
                run_tests
                
                echo ""
                print_success "========================================="
                print_success "  DEPLOY CONCLUÍDO COM SUCESSO!"
                print_success "========================================="
                echo ""
                print_info "Acesse: https://$DOMAIN"
                echo ""
                read -p "Pressione Enter para continuar..."
                ;;
            8)
                cd "$PROJECT_DIR" 2>/dev/null || true
                docker compose logs -f
                ;;
            9)
                cd "$PROJECT_DIR" 2>/dev/null || true
                docker compose ps
                docker stats --no-stream
                read -p "Pressione Enter para continuar..."
                ;;
            0)
                print_info "Saindo..."
                exit 0
                ;;
            *)
                print_error "Opção inválida!"
                sleep 2
                ;;
        esac
    done
}

# Executar
main
