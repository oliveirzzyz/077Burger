# 🍔 Burger House — Sistema Completo de Cardápio Online

> Sistema profissional de cardápio digital para hamburgueria com delivery, painel admin e integração WhatsApp.

![Stack](https://img.shields.io/badge/React-18-61dafb?style=flat-square)
![Stack](https://img.shields.io/badge/Node.js-20-339933?style=flat-square)
![Stack](https://img.shields.io/badge/MySQL-8.0-4479a1?style=flat-square)
![Stack](https://img.shields.io/badge/Prisma-5-2d3748?style=flat-square)
![Stack](https://img.shields.io/badge/TailwindCSS-3-06b6d4?style=flat-square)

---

## 📋 Visão Geral

O **Burger House** é um sistema completo de cardápio digital profissional, pronto para produção, com:

- 🛒 **Cardápio online** com carrinho, cupons e checkout
- 🛵 **Delivery e retirada** com cálculo de frete automático
- 📱 **PWA instalável** (funciona como app nativo no celular)
- 💬 **Integração WhatsApp** com mensagem formatada automática
- 📊 **Painel Admin** completo com dashboard em tempo real
- 🔔 **Pedidos em tempo real** via Socket.IO
- 🔐 **Segurança** com JWT, bcrypt, rate limiting, helmet

---

## 🗂 Estrutura do Projeto

```
burgerhouse/
├── backend/                    # API REST Node.js + Express
│   ├── prisma/
│   │   ├── schema.prisma       # Modelagem completa do banco
│   │   └── seed.js             # Dados iniciais de exemplo
│   ├── src/
│   │   ├── app.js              # Configuração Express + middlewares
│   │   ├── server.js           # Entry point + Socket.IO
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   └── pedidos.controller.js
│   │   ├── middleware/
│   │   │   └── auth.middleware.js  # JWT + roles
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── produtos.routes.js
│   │   │   ├── categorias.routes.js
│   │   │   ├── adicionais.routes.js
│   │   │   ├── pedidos.routes.js
│   │   │   ├── cupons.routes.js
│   │   │   ├── clientes.routes.js
│   │   │   ├── configuracoes.routes.js
│   │   │   ├── dashboard.routes.js
│   │   │   ├── uploads.routes.js
│   │   │   └── whatsapp.routes.js
│   │   ├── services/
│   │   │   └── whatsapp.service.js # Formatação + envio de mensagens
│   │   └── utils/
│   │       ├── logger.js       # Winston logger
│   │       └── prisma.js       # Prisma singleton
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
│
├── frontend/                   # React + Vite + TailwindCSS
│   ├── public/
│   │   └── manifest.json       # PWA manifest
│   ├── src/
│   │   ├── components/
│   │   │   ├── cart/
│   │   │   │   └── CartDrawer.jsx      # Carrinho lateral
│   │   │   ├── menu/
│   │   │   │   └── ProductModal.jsx    # Modal do produto + adicionais
│   │   │   └── ui/
│   │   │       └── SkeletonCard.jsx    # Loading skeleton
│   │   ├── pages/
│   │   │   ├── MenuPage.jsx            # Cardápio principal
│   │   │   ├── CheckoutPage.jsx        # Finalização do pedido
│   │   │   ├── PedidoPage.jsx          # Tracking do pedido
│   │   │   └── admin/
│   │   │       ├── LoginPage.jsx
│   │   │       ├── AdminLayout.jsx     # Sidebar + layout
│   │   │       ├── DashboardPage.jsx   # Gráficos e métricas
│   │   │       ├── PedidosAdmin.jsx    # Gestão de pedidos
│   │   │       ├── ProdutosAdmin.jsx   # CRUD de produtos
│   │   │       ├── CuponsAdmin.jsx     # CRUD de cupons
│   │   │       └── ConfigsAdmin.jsx    # Configurações da loja
│   │   ├── services/
│   │   │   └── api.js          # Serviço axios centralizado
│   │   ├── stores/
│   │   │   ├── cartStore.js    # Zustand — carrinho
│   │   │   └── authStore.js    # Zustand — autenticação
│   │   ├── styles/
│   │   │   └── globals.css     # Estilos globais + componentes
│   │   ├── App.jsx             # Roteamento principal
│   │   └── main.jsx            # Entry point React
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── .env.example
│
├── docker-compose.yml          # Orquestração completa
├── package.json                # Scripts raiz
└── README.md
```

---

## 🚀 Instalação e Execução

### Pré-requisitos

- Node.js 18+
- MySQL 8.0+ (ou Docker)
- npm ou yarn

### 1. Clonar e instalar dependências

```bash
git clone https://github.com/seu-usuario/burgerhouse.git
cd burgerhouse

# Instalar todas as dependências
npm run install:all
```

### 2. Configurar variáveis de ambiente

```bash
# Backend
cp backend/.env.example backend/.env
# Edite backend/.env com suas configurações

# Frontend
cp frontend/.env.example frontend/.env
```

**Configurações obrigatórias no `backend/.env`:**
```env
DATABASE_URL="mysql://usuario:senha@localhost:3306/burgerhouse"
JWT_SECRET="seu_secret_jwt_super_seguro_min_32_chars_aqui"
```

### 3. Criar banco de dados e rodar migrations

```bash
# Criar banco no MySQL
mysql -u root -p -e "CREATE DATABASE burgerhouse CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Rodar migrations
npm run migrate

# Popular com dados de exemplo (produtos, categorias, cupons, admin)
npm run seed
```

### 4. Iniciar em desenvolvimento

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001
- API Docs: http://localhost:3001/health

### 5. Acesso admin

```
URL: http://localhost:5173/admin
Email: admin@burgerhouse.com
Senha: admin@123
```

---

## 🐳 Docker (Recomendado para produção)

```bash
# Copiar .env para produção
cp backend/.env.example .env
# Edite o .env com as credenciais de produção

# Build e subir todos os serviços
npm run docker:build
npm run docker:up

# Ver logs
npm run docker:logs

# Parar
npm run docker:down
```

Serviços disponíveis:
- **Frontend**: http://localhost:80
- **Backend**: http://localhost:3001
- **MySQL**: localhost:3306

---

## 📡 API REST — Endpoints

### Públicos

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/categorias` | Listar categorias |
| GET | `/api/produtos` | Listar produtos (filtros: `categoriaId`, `destaque`, `busca`) |
| GET | `/api/produtos/:id` | Detalhes do produto + adicionais |
| GET | `/api/adicionais` | Listar adicionais disponíveis |
| GET | `/api/configuracoes` | Configurações públicas da loja |
| POST | `/api/pedidos` | **Criar pedido** |
| GET | `/api/pedidos/:id/status` | Status público do pedido |
| POST | `/api/cupons/validar` | Validar cupom |

### Admin (requer JWT)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/auth/login` | Login admin |
| GET | `/api/auth/me` | Dados do usuário logado |
| GET | `/api/dashboard` | Métricas e gráficos |
| GET/POST/PUT/DELETE | `/api/produtos` | CRUD de produtos |
| GET/POST/PUT/DELETE | `/api/categorias` | CRUD de categorias |
| GET/POST/PUT/DELETE | `/api/adicionais` | CRUD de adicionais |
| GET | `/api/pedidos` | Listar pedidos (filtro, paginação) |
| GET | `/api/pedidos/:id` | Detalhes do pedido |
| PATCH | `/api/pedidos/:id/status` | Atualizar status do pedido |
| GET/POST/PUT/DELETE | `/api/cupons` | CRUD de cupons |
| PUT | `/api/configuracoes` | Salvar configurações |
| POST | `/api/uploads/imagem` | Upload de imagem (Cloudinary) |

### Exemplo — Criar Pedido

```json
POST /api/pedidos
{
  "nomeCliente": "João Silva",
  "whatsappCliente": "11999998888",
  "tipo": "DELIVERY",
  "enderecoRua": "Rua das Flores",
  "enderecoNumero": "123",
  "enderecoBairro": "Centro",
  "enderecoCidade": "São Paulo",
  "formaPagamento": "PIX",
  "cupomCodigo": "BEMVINDO10",
  "observacoes": "Sem cebola",
  "itens": [
    {
      "produtoId": "prod-smash-classic",
      "quantidade": 2,
      "observacoes": "Bem passado",
      "adicionais": [
        { "adicionalId": "add-bacon", "quantidade": 1 }
      ]
    }
  ]
}
```

---

## 💬 Integração WhatsApp (Z-API)

1. Acesse [z-api.io](https://z-api.io) e crie uma conta
2. Crie uma instância e conecte seu WhatsApp via QR Code
3. Configure no `backend/.env`:

```env
WHATSAPP_API_URL=https://api.z-api.io
WHATSAPP_INSTANCE=SUA_INSTANCIA
WHATSAPP_TOKEN=SEU_TOKEN
WHATSAPP_CLIENT_TOKEN=SEU_CLIENT_TOKEN
```

4. No painel admin → Configurações → informe o WhatsApp da loja no formato: `5511999999999`

**Quando um pedido é feito**, a loja recebe automaticamente:
- 🍔 Número do pedido
- 👤 Nome e contato do cliente
- 🛒 Todos os itens + adicionais
- 💰 Valores (subtotal, desconto, total)
- 📍 Endereço de entrega
- 💳 Forma de pagamento
- 🕐 Horário do pedido

---

## 🔐 Segurança Implementada

| Feature | Implementação |
|---------|--------------|
| Autenticação | JWT com expiração configurável |
| Senhas | bcrypt com salt factor 12 |
| Rate Limiting | 100 req/15min geral, 10 req/15min no login |
| Headers | Helmet (CSP, HSTS, XSS, etc.) |
| CORS | Apenas origem configurada |
| Validação | express-validator em todas as rotas |
| SQL Injection | Prisma ORM (queries parametrizadas) |
| Upload | Validação de tipo e tamanho (5MB) |
| Logs | Winston com rotação de arquivos |
| Docker | Container não-root |

---

## ☁️ Deploy em VPS

### Requisitos mínimos
- VPS com 1 vCPU e 1GB RAM
- Ubuntu 20.04 ou superior
- Docker e Docker Compose instalados

### Deploy rápido

```bash
# Na VPS
git clone https://github.com/seu-usuario/burgerhouse.git
cd burgerhouse

# Configurar .env de produção
nano .env

# Build e iniciar
docker-compose up -d --build

# Verificar logs
docker-compose logs -f backend
```

### Configurar domínio com HTTPS (Certbot)

```bash
apt install -y certbot nginx
certbot --nginx -d seudominio.com

# Atualizar nginx.conf com os certificados SSL
```

---

## 🎨 Customização

### Cores e tema
Edite `frontend/tailwind.config.js`:
```js
brand: {
  red: '#E63946',      // Cor principal → mude aqui
  black: '#0A0A0A',
  dark: '#111111',
}
```

### Nome e logotipo
- Atualize `nomeEstabelecimento` nas configurações do admin
- Troque o logo no `AdminLayout.jsx` e `MenuPage.jsx`

### Produtos
Use o painel `/admin/produtos` para gerenciar todos os produtos.

---

## 🧩 Funcionalidades Prontas

- [x] Cardápio com busca e filtros por categoria
- [x] Modal do produto com adicionais selecionáveis
- [x] Carrinho lateral com gestão de itens
- [x] Cupons de desconto (%, fixo, frete grátis)
- [x] Checkout completo (delivery/retirada)
- [x] Formas de pagamento (PIX, dinheiro, cartão)
- [x] Envio automático para WhatsApp da loja
- [x] Tracking do pedido em tempo real (Socket.IO)
- [x] PWA instalável no celular
- [x] Botão flutuante do WhatsApp
- [x] Painel admin com dashboard e gráficos
- [x] CRUD completo de produtos, categorias, adicionais
- [x] Gestão de pedidos com atualização de status
- [x] Notificação ao cliente via WhatsApp por status
- [x] Upload de imagens via Cloudinary
- [x] Skeleton loading e animações suaves
- [x] Design responsivo mobile-first
- [x] Dark mode premium
- [x] Docker para deploy

---

## 📄 Licença

MIT — Uso livre para projetos comerciais e pessoais.

---

**Desenvolvido com ❤️ para hamburguerias modernas.**
