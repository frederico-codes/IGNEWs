![Capa do IGNEWS](public/images/Cover.svg)

# IGNEWS

Aplicação de notícias sobre tecnologia construída com Next.js, React e TypeScript. O projeto combina autenticação com GitHub, assinaturas recorrentes via Stripe, armazenamento de usuários e assinaturas no FaunaDB e publicação de conteúdo por meio do Prismic CMS.

## Design

- [Protótipo no Figma](https://www.figma.com/design/VcYgzDqU2hjbi6zHi1IUO8/ig.news-%E2%80%A2-Projeto-React--c%C3%B3pia-?node-id=31-359&m=dev)

## Sumário

- [Design](#design)
- [Visão geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Rotas da aplicação](#rotas-da-aplicação)
- [Pré-requisitos](#pré-requisitos)
- [Configuração do ambiente](#configuração-do-ambiente)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Execução local](#execução-local)
- [Execução com Docker](#execução-com-docker)
- [Integração com serviços externos](#integração-com-serviços-externos)
- [Scripts disponíveis](#scripts-disponíveis)
- [Estrutura de diretórios](#estrutura-de-diretórios)
- [Segurança](#segurança)
- [Licença](#licença)

## Visão geral

O IGNEWS apresenta uma página pública de apresentação, uma listagem de publicações e páginas de conteúdo com controle de acesso por assinatura. Usuários autenticados podem iniciar uma assinatura no Stripe; após a confirmação do pagamento, o webhook atualiza o estado da assinatura no FaunaDB, permitindo o acesso às matérias completas.

Conteúdo editorial e páginas geradas por Slice Machine são consultados diretamente do Prismic. O projeto utiliza renderização estática, renderização no servidor e rotas de API do Pages Router do Next.js.

## Funcionalidades

- Login e logout com GitHub por meio do NextAuth.
- Persistência de usuários por e-mail no FaunaDB.
- Verificação de assinatura ativa durante a sessão.
- Checkout de assinatura hospedado pelo Stripe.
- Processamento seguro de eventos de webhook do Stripe.
- Atualização automática do estado da assinatura no banco.
- Listagem de publicações obtida do Prismic.
- Prévia limitada das matérias para visitantes.
- Conteúdo completo protegido para assinantes.
- Páginas dinâmicas do Prismic com sistema de slices.
- Responsividade e estilos modulares com SCSS.

## Tecnologias

| Categoria | Tecnologias |
| --- | --- |
| Framework | Next.js 16, React 19 |
| Linguagem | TypeScript 5 |
| Estilização | CSS global e SCSS Modules |
| Autenticação | NextAuth.js / GitHub OAuth |
| Pagamentos | Stripe SDK e Stripe Checkout |
| Banco de dados | FaunaDB |
| CMS | Prismic CMS |
| Cliente HTTP | Axios |
| Conteinerização | Docker e Docker Compose |

## Arquitetura

```text
Usuário
   |
   | HTTP
   v
Next.js Pages Router
   |-- Páginas estáticas e SSR
   |-- SessionProvider / NextAuth
   |-- API Routes
   |
   +--> GitHub OAuth
   +--> Stripe Checkout e Webhooks
   +--> FaunaDB
   +--> Prismic CMS
```

O fluxo principal é:

1. O usuário autentica-se pelo GitHub.
2. O NextAuth registra ou recupera o usuário no FaunaDB.
3. O usuário inicia o checkout em uma rota da API.
4. O Stripe cria ou reutiliza o cliente e inicia a assinatura.
5. O webhook confirma eventos relevantes da assinatura.
6. O FaunaDB salva ou atualiza a assinatura.
7. O NextAuth consulta o estado ativo da assinatura na sessão.
8. Apenas usuários com assinatura ativa podem acessar o conteúdo completo.

## Rotas da aplicação

| Rota | Estratégia | Descrição |
| --- | --- | --- |
| `/` | SSG com revalidação | Página inicial e apresentação do plano |
| `/posts` | SSG | Lista de publicações |
| `/posts/preview/[slug]` | SSG e fallback bloqueante | Prévia de uma publicação |
| `/posts/[slug]` | SSR | Conteúdo completo protegido por assinatura |
| `/[uid]` | SSG | Página dinâmica criada no Prismic |
| `/api/auth/*` | API Route | Fluxos de autenticação do NextAuth |
| `/api/subscribe` | API Route | Criação da sessão de checkout |
| `/api/webhooks` | API Route | Processamento dos eventos do Stripe |

## Pré-requisitos

- Node.js 24 recomendado
- npm
- Conta no GitHub com OAuth App configurada
- Conta no Stripe
- Banco FaunaDB
- Repositório e modelos configurados no Prismic
- Docker e Docker Compose, opcionais para execução em contêiner

## Configuração do ambiente

Crie um arquivo `.env.local` na raiz do projeto. Não envie esse arquivo ao controle de versão.

Exemplo de configuração:

```dotenv
# Stripe
STRIPE_API_KEY=
NEXT_PUBLIC_STRIPE_PUBLIC_KEY=
STRIPE_SUCCESS_URL=http://localhost:3000/posts
STRIPE_CANCEL_URL=http://localhost:3000/
STRIPE_WEBHOOK_SECRET=

# GitHub OAuth
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=

# FaunaDB
FAUNADB_KEY=
FAUNADB_ENDPOINT=http://localhost:8443

# Prismic
PRISMIC_ACCESS_TOKEN=
PRISMIC_ENDPOINT=
```

O nome do repositório Prismic utilizado pelo cliente é `ignews-frederico`, definido em `src/services/prismic.ts` e `prismic.config.json`.

## Variáveis de ambiente

| Variável | Obrigatória | Uso |
| --- | --- | --- |
| `STRIPE_API_KEY` | Sim | SDK do Stripe no servidor |
| `NEXT_PUBLIC_STRIPE_PUBLIC_KEY` | Condicional | Inicialização do Stripe no navegador |
| `STRIPE_SUCCESS_URL` | Sim | Redirecionamento após o checkout |
| `STRIPE_CANCEL_URL` | Sim | Redirecionamento após cancelamento |
| `STRIPE_WEBHOOK_SECRET` | Sim | Validação da assinatura dos webhooks |
| `GITHUB_CLIENT_ID` | Sim | Identificação do OAuth App no GitHub |
| `GITHUB_CLIENT_SECRET` | Sim | Autenticação do OAuth App no GitHub |
| `NEXTAUTH_URL` | Em produção | URL pública da aplicação |
| `NEXTAUTH_SECRET` | Sim | Assinatura das sessões do NextAuth |
| `FAUNADB_KEY` | Sim | Credencial do FaunaDB |
| `FAUNADB_ENDPOINT` | Não | Endpoint do FaunaDB; padrão local |
| `PRISMIC_ACCESS_TOKEN` | Condicional | Acesso a conteúdo privado ou protegido |
| `PRISMIC_ENDPOINT` | Não configurado no código atual | Endpoint, caso a implementação seja adaptada |

## Execução local

```bash
npm ci
npm run dev
```

A aplicação ficará disponível em `http://localhost:3000`.

Em um terminal separado, configure e execute o túnel ou o listener necessário para encaminhar os eventos do webhook do Stripe até `/api/webhooks`.

Exemplo com Stripe CLI:

```bash
stripe listen --forward-to localhost:3000/api/webhooks
```

Use o segredo exibido pelo Stripe CLI em `STRIPE_WEBHOOK_SECRET`.

## Execução com Docker

O repositório inclui `Dockerfile` e `docker-compose.yml` com os serviços `ignews` e `fauna`.

```bash
docker volume create fauna_data
docker volume create fauna_logs
docker compose up --build
```

O Compose expõe:

- Aplicação Next.js: `http://localhost:3000`
- FaunaDB HTTP: `http://localhost:8443`
- FaunaDB Admin: `http://localhost:8084`

Para executar em segundo plano:

```bash
docker compose up --build -d
```

Para encerrar os serviços:

```bash
docker compose down
```

> Os volumes `fauna_data` e `fauna_logs` foram declarados como externos no Compose. Eles precisam ser criados previamente, como mostrado acima.

## Integração com serviços externos

### GitHub OAuth

1. Crie um OAuth App nas configurações de desenvolvedor do GitHub.
2. Configure o callback como `http://localhost:3000/api/auth/callback/github`.
3. Informe o Client ID e o Client Secret nas variáveis correspondentes.
4. O projeto solicita o escopo `read:user`.

### Stripe

1. Crie um preço recorrente no Stripe.
2. Atualize o identificador do preço nas áreas de criação da página inicial e da sessão de checkout, se necessário.
3. Configure o webhook para os eventos:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. Informe o segredo de assinatura em `STRIPE_WEBHOOK_SECRET`.
5. Utilize somente dados e credenciais de teste durante o desenvolvimento.

### FaunaDB

O projeto espera coleções, índices e funções FQL compatíveis com:

- `users`
- `subscriptions`
- `users.user_by_email`
- `users.user_by_stripe_customer_id`
- `subscriptions.subscription_by_user_ref`
- `subscriptions.subscription_by_id`

Os campos utilizados para usuários incluem `email` e `stripe_customer_id`. As assinaturas armazenam `stripe_subscription_id`, `userId`, `status` e `price_id`.

### Prismic

Os modelos versionados em `customtypes/` definem:

- `publication`: título e conteúdo estruturado das matérias;
- `page`: UID e Slice Zone;
- slice compartilhado `text`: conteúdo textual em parágrafos.

Os tipos gerados estão disponíveis em `prismicio-types.d.ts`.

## Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera o build de produção |
| `npm start` | Executa o build de produção |

Não há scripts de teste configurados no `package.json` neste estado do projeto.

## Estrutura de diretórios

```text
.
├── customtypes/          # Modelos de conteúdo do Prismic
├── public/
│   └── images/           # Logotipo e imagens públicas
├── src/
│   ├── components/       # Componentes de interface
│   ├── pages/
│   │   ├── api/          # NextAuth, checkout e webhooks
│   │   ├── posts/        # Listagem, preview e conteúdo completo
│   │   └── [uid].tsx     # Páginas dinâmicas do Prismic
│   ├── services/         # Clientes do Stripe, Fauna, Prismic e Axios
│   ├── slices/           # Componentes Prismic Slice Machine
│   └── styles/           # Estilos globais
├── Dockerfile
├── docker-compose.yml
├── next.config.ts
├── prismic.config.json
└── package.json
```

## Segurança

- Não versionar `.env.local`, tokens, secrets ou chaves privadas.
- Rotacionar imediatamente qualquer credencial que tenha sido exposta no histórico do repositório.
- Validar a assinatura do Stripe antes de processar webhooks.
- Utilizar `NEXTAUTH_SECRET` forte em ambientes externos.
- Restringir conteúdo privado no Prismic quando necessário.
- Rever os dados cadastrados em produção e aplicar regras mínimas de acesso no FaunaDB.
- Utilizar URLs HTTPS e variáveis específicas de produção no deploy.

## Licença

Licença não especificada neste repositório.