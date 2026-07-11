# Open Business Manager

Open Business Manager é um ERP web open source criado para pequenas e médias empresas que precisam centralizar clientes, produtos, estoque, vendas, financeiro, usuários, permissões e relatórios em uma única plataforma.

O projeto foi desenvolvido com foco em portfólio profissional, arquitetura organizada, experiência visual moderna e uso real em ambiente local. A interface segue o padrão de dashboards SaaS, com layout responsivo, tema claro e escuro, autenticação segura e módulos integrados com banco de dados.

Desenvolvido por Pedro Vasques  
Site: https://www.pedrovasques.com/

## Visão geral

O sistema entrega uma base completa de gestão empresarial com frontend e backend desacoplados, API REST em TypeScript, autenticação com JWT, controle de permissões por perfil e dados de demonstração para o dashboard já iniciar preenchido.

## Espaço para screenshots

Você pode adicionar capturas de tela nestes caminhos:

- `docs/login.png`
- `docs/dashboard.png`
- `docs/customers.png`
- `docs/products.png`
- `docs/sales.png`
- `docs/finance.png`

## Tecnologias utilizadas

- React
- Vite
- TypeScript
- Tailwind CSS
- Recharts
- Node.js
- Express
- PostgreSQL
- Prisma ORM
- JWT
- bcrypt
- Zod
- Docker Compose

## Funcionalidades principais

- Autenticação com JWT e proteção de rotas no frontend e no backend
- Controle de acesso por perfis `Admin`, `Manager`, `Employee` e `Viewer`
- Dashboard com indicadores, gráficos e atividades recentes
- CRUD completo de clientes
- CRUD completo de produtos
- Controle de estoque com histórico de movimentações
- Gestão de vendas com múltiplos itens e baixa automática de estoque
- Módulo financeiro com entradas, saídas, contas pendentes, pagas e atrasadas
- Relatórios com filtros, exportação em CSV e botão de exportação em PDF
- Configurações da empresa
- Tema claro e escuro
- Interface totalmente responsiva para desktop, tablet e celular

## Estrutura do projeto

```text
open-business-manager/
|- backend/
|  |- prisma/
|  |  |- migrations/
|  |  |- schema.prisma
|  |  `- seed.ts
|  `- src/
|     |- config/
|     |- lib/
|     |- middlewares/
|     |- modules/
|     |- types/
|     `- utils/
|- frontend/
|  `- src/
|     |- components/
|     |- contexts/
|     |- hooks/
|     |- lib/
|     |- pages/
|     |- services/
|     |- types/
|     `- utils/
|- docker-compose.yml
|- .env.example
|- LICENSE
`- README.md
```

## Variáveis de ambiente

1. Copie os arquivos de exemplo:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

2. Valores principais:

- `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/open_business_manager?schema=public`
- `JWT_SECRET=change-me`
- `PORT=4000`
- `CLIENT_URL=http://localhost:5173`
- `VITE_API_URL=http://localhost:4000/api`

## Como rodar localmente

### 1. Instale as dependências

```bash
npm install
```

### 2. Suba o PostgreSQL

Você pode usar uma instalação local do PostgreSQL ou rodar o banco via Docker.

### 3. Gere o client do Prisma

```bash
npm run db:generate
```

### 4. Execute as migrations

```bash
npm run db:migrate
```

Se quiser criar uma nova migration em ambiente de desenvolvimento:

```bash
npm --workspace backend run db:migrate:dev
```

### 5. Popule o banco com dados de demonstração

```bash
npm run db:seed
```

### 6. Inicie o frontend e o backend

```bash
npm run dev
```

Aplicações:

- Frontend: http://localhost:5173
- Backend: http://localhost:4000
- Health check: http://localhost:4000/health

## Como rodar com Docker

1. Configure os arquivos `.env`
2. Execute:

```bash
docker compose up --build
```

Serviços:

- Frontend: http://localhost:5173
- Backend: http://localhost:4000
- PostgreSQL: `localhost:5432`

Para derrubar tudo:

```bash
docker compose down -v
```

## Acesso padrão

- E-mail: `admin@admin.com`
- Senha: `admin123`

Usuários adicionais criados pelo seed:

- `manager@obm.com`
- `employee@obm.com`
- `viewer@obm.com`

Senha padrão dos usuários adicionais:

- `empresa123`

## Rotas principais da API

### Autenticação

- `POST /api/auth/login`
- `GET /api/auth/me`

### Dashboard

- `GET /api/dashboard`

### Usuários

- `GET /api/users`
- `POST /api/users`
- `GET /api/users/:id`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`

### Clientes

- `GET /api/customers`
- `POST /api/customers`
- `GET /api/customers/:id`
- `PUT /api/customers/:id`
- `DELETE /api/customers/:id`

### Produtos

- `GET /api/products`
- `POST /api/products`
- `GET /api/products/:id`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`

### Estoque

- `GET /api/stock`
- `POST /api/stock/movement`
- `GET /api/stock/movements`

### Vendas

- `GET /api/sales`
- `POST /api/sales`
- `GET /api/sales/:id`
- `PUT /api/sales/:id/cancel`

### Financeiro

- `GET /api/finance`
- `POST /api/finance`
- `PUT /api/finance/:id`
- `DELETE /api/finance/:id`
- `PUT /api/finance/:id/pay`

### Relatórios

- `GET /api/reports/sales`
- `GET /api/reports/products`
- `GET /api/reports/finance`
- `GET /api/reports/stock`
- `GET /api/reports/customers`

### Configurações

- `GET /api/settings`
- `PUT /api/settings`

## Dados de demonstração

O seed prepara o sistema com conteúdo suficiente para apresentar a aplicação desde o primeiro acesso:

- 1 usuário administrador
- 3 usuários operacionais
- 20 clientes
- 30 produtos
- movimentações de estoque
- vendas pagas, pendentes e canceladas
- transações financeiras manuais e automáticas
- logs de atividade
- configurações iniciais da empresa

## Scripts úteis

- `npm run dev`
- `npm run build`
- `npm run db:generate`
- `npm run db:migrate`
- `npm run db:seed`
- `npm run docker:up`
- `npm run docker:down`

## Licença

Este projeto está sob a licença MIT. Consulte o arquivo `LICENSE` para mais detalhes.

## Autor

Criado por Pedro Vasques  
Site: https://www.pedrovasques.com/
