# CinemaTickets Frontend

<p align="center">
  <img src="https://img.shields.io/badge/Angular-21.2-DD0031?style=for-the-badge&logo=angular&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/SCSS-Styles-CC6699?style=for-the-badge&logo=sass&logoColor=white" />
  <img src="https://img.shields.io/badge/RxJS-Reactive-B7178C?style=for-the-badge&logo=reactivex&logoColor=white" />
  <img src="https://img.shields.io/badge/Vitest-Tests-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" />
  <img src="https://img.shields.io/badge/npm-11.12-CB3837?style=for-the-badge&logo=npm&logoColor=white" />
</p>

Aplicação web desenvolvida em Angular para navegação no catálogo de filmes, visualização de sessões, seleção de ingressos e revisão de pedidos do sistema CinemaTickets.

O frontend consome a API REST do backend, utilizando services Angular, componentes standalone, rotas lazy-loaded e uma organização por features para separar as áreas de filmes, sessões e checkout.

---

## Stack técnica

- Angular 21
- TypeScript 5.9
- SCSS
- RxJS
- Angular Router
- Angular HttpClient
- Vitest
- jsdom
- npm

---

## Estrutura do projeto

```bash
cinema-tickets
├── public
│   └── favicon.ico
├── src
│   ├── app
│   │   ├── core
│   │   │   └── layout
│   │   │       ├── footer/
│   │   │       ├── header/
│   │   │       └── main-layout/
│   │   ├── features
│   │   │   ├── checkout
│   │   │   │   ├── enums/
│   │   │   │   ├── interfaces/
│   │   │   │   └── pages/
│   │   │   │       └── order-review-page/
│   │   │   ├── movie-sessions
│   │   │   │   └── pages/
│   │   │   │       └── ticket-selection-page/
│   │   │   └── movies
│   │   │       ├── components/
│   │   │       │   └── movie-card/
│   │   │       ├── enums/
│   │   │       ├── interfaces/
│   │   │       └── pages/
│   │   │           ├── movie-create-page/
│   │   │           ├── movie-detail-page/
│   │   │           └── movie-list-page/
│   │   ├── services
│   │   │   ├── checkout.service.ts
│   │   │   └── movie.service.ts
│   │   ├── shared
│   │   │   ├── components/
│   │   │   ├── enums/
│   │   │   ├── forms/
│   │   │   ├── interfaces/
│   │   │   ├── services/
│   │   │   └── utils/
│   │   ├── app.config.ts
│   │   ├── app.routes.ts
│   │   ├── app.html
│   │   ├── app.scss
│   │   └── app.ts
│   ├── environments
│   │   ├── environment.development.ts
│   │   ├── environment.homol.ts
│   │   ├── environment.production.ts
│   │   ├── environment.ts
│   │   ├── environment.factory.ts
│   │   └── environment.type.ts
│   ├── index.html
│   ├── main.ts
│   └── styles.scss
├── angular.json
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
└── tsconfig.spec.json
```

---

## Arquitetura

### Core
Componentes estruturais da aplicação, como header, footer e layout principal.

### Features
Módulos funcionais organizados por domínio da interface:

- **Movies**: listagem, cadastro, cards, detalhes e contratos de filmes.
- **Movie Sessions**: seleção de ingressos por sessão.
- **Checkout**: revisão de compra, prévia de valores e finalização do pedido.

### Services
Camada responsável pela comunicação HTTP com o backend:

- `MovieService`: consome endpoints de filmes.
- `CheckoutService`: consome endpoints de checkout e compra de ingressos.

### Shared
Componentes, diretivas, interfaces, enums, formatadores e serviços reutilizáveis entre as features.

### Environments
Configurações de ambiente para desenvolvimento, homologação e produção, incluindo a URL base da API.

---

## Rotas

```bash
/                              # Lista de filmes
/movies/create                 # Cadastro de filme
/movies/:movieId               # Detalhes do filme
/sessions/:sessionId/tickets   # Seleção de ingressos
/checkout/review/:sessionId    # Revisão de compra por sessão
/checkout/review               # Revisão de compra
```

Rotas desconhecidas são redirecionadas para `/`.

---

## Configuração de ambiente

As URLs da API ficam em `src/environments`:

```ts
export const environment = createEnvironment({
  production: false,
  apiUrl: 'http://localhost:5149',
});
```

Ambientes disponíveis:

- `development`: `http://localhost:5149`
- `homol`: `https://api-cinematickets-homol.com.br`
- `production`: `https://api-cinematickets.com.br`

---

## Como executar

### 1. Instalar dependências

```bash
npm install
```

### 2. Rodar em desenvolvimento

```bash
npm start
```

Por padrão, o Angular Dev Server estará disponível em:

```bash
http://localhost:4200
```

Certifique-se de que o backend esteja rodando em `http://localhost:5149`, conforme configurado em `environment.development.ts`.

---

## Scripts

```bash
npm start        # Inicia o servidor de desenvolvimento
npm run build    # Gera build de produção
npm run watch    # Gera build em modo watch para desenvolvimento
npm test         # Executa testes unitários
```

---

## Build

### Produção

```bash
npm run build
```

### Homologação

```bash
npx ng build --configuration homol
```

### Desenvolvimento

```bash
npx ng build --configuration development
```

Os arquivos gerados ficam na pasta `dist/`.

---

## Integração com a API

O frontend consome os principais recursos do backend:

### Movies

- `GET /api/movies` - Lista filmes com paginação, ordenação e busca.
- `GET /api/movies/{movieId}` - Carrega detalhes de um filme.
- `POST /api/movies` - Cadastra filme com envio de poster via `FormData`.

### Checkout

- `GET /api/checkout/sessions/{sessionId}/ticket-preview` - Carrega opções de ingresso.
- `GET /api/checkout/sessions/{sessionId}/purchase-preview` - Calcula prévia da compra.
- `POST /api/checkout/purchase` - Finaliza a compra de ingressos.

---

## Recursos implementados

- Listagem de filmes
- Busca, paginação e ordenação
- Cadastro de filme com upload de poster
- Detalhamento de filme
- Visualização de sessões disponíveis
- Seleção de tipo e quantidade de ingressos
- Revisão de compra
- Finalização de pedido
- Componentes compartilhados de botão, select, loading, toast, poster, badge etário e mensagens de erro/vazio
- Diretivas para formulários, como números e trim no blur
- Formatadores de data/hora e moeda
- Layout principal com header e footer
- Aliases TypeScript para imports (`@core`, `@features`, `@shared`, `@app`, `@environments`)
