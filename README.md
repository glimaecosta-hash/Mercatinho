<p align="center">
  <img src="./frontend/public/images/logo.jpg" alt="Logo Quitanda" width="84" style="border-radius: 50%;" />
</p>

<h1 align="center">Quitanda — Mercadinho Online</h1>

<p align="center">
  Aplicação full-stack de mercadinho online com catálogo de produtos, controle de estoque transacional, carrinho completo (frete e pagamento), histórico de compras, testes automatizados de integração e documentação Swagger.
</p>

---

## Sobre o Projeto

O **Quitanda (Mercatinho)** nasceu como um desafio técnico full-stack com o objetivo de ir além de um CRUD simples e tratar de verdade os problemas clássicos de um e-commerce real:

- **Precisão financeira:** nenhum cálculo de dinheiro usa ponto flutuante (`0.1 + 0.2`), evitando erros de arredondamento.
- **Consistência de estoque sob concorrência:** duas pessoas comprando as últimas unidades do mesmo produto ao mesmo tempo nunca deixam o estoque negativo.
- **Experiência de compra real:** fotos reais dos produtos, feedback claro de disponibilidade, carrinho completo com cálculo de frete, barra de frete grátis, opções de pagamento e histórico detalhado de pedidos.
- **Ambiente pronto para subir:** tudo dockerizado com PostgreSQL, API e Frontend configurados via `docker-compose.yml`.

---

## Funcionalidades Implementadas

### Frontend (`Next.js` + `Material UI`)
- **Identidade visual própria:** logo desenvolvida para a marca **Quitanda** e paleta orgânica clara inspirada em feira de bairro.
- **Catálogo com fotos reais:** 12 produtos iniciais exibidos com imagens locais (`frontend/public/images/products/`), categoria, preço formatado em BRL e estoque disponível em tempo real.
- **Busca e paginação:** filtro instantâneo por nome do produto e paginação de 8 itens por página.
- **Indicadores de estoque:**
  - Badge **"Últimas unidades"** quando o estoque está entre `1` e `3`.
  - Badge **"ESGOTADO"** e desabilitação dos controles de compra quando o estoque chega a `0`.
  - Trava no seletor de quantidade para impedir adicionar mais unidades do que o estoque disponível.
- **Carrinho completo (`CartDrawer`) com persistência:**
  - Carrinho salvo automaticamente no `localStorage` (mantido ao recarregar a página e reconciliado com os preços e estoques atuais vindos da API).
  - Ícone de carrinho com contador (badge) no cabeçalho e opção de limpar todo o carrinho.
  - **Barra de progresso de Frete Grátis** (liberado automaticamente na entrega econômica para compras a partir de R$ 100,00).
  - Miniatura real de cada produto, ajuste rápido de quantidade (`- / +`) respeitando o estoque e remoção individual.
  - **Entrega e Frete:** campo de CEP com máscara (`00000-000`), validação e 3 opções selecionáveis (*Entrega Econômica*, *Entrega Expressa* e *Retirar na Quitanda — Grátis*).
  - **Formas de Pagamento:** *PIX*, *Cartão de Crédito* (com parcelamento em até `3x sem juros` calculado automaticamente), *Cartão de Débito* e *Vale-Alimentação*.
  - Resumo detalhado (subtotal + frete + pagamento = total) e **modal de confirmação** exibindo o número do pedido, resumo da entrega e forma de pagamento escolhida.
- **Histórico de compras:** lista expansível (acordeão) com os pedidos finalizados em ordem decrescente, mostrando data/hora, itens, quantidades e preço unitário praticado no momento da compra.

### Backend (`Node.js` + `Express` + `Sequelize` + `PostgreSQL`)
- **API REST em TypeScript** com tipagem estrita (`strict: true`).
- **Seed automático e idempotente:** na primeira subida, se a tabela `products` estiver vazia, o servidor insere automaticamente os 12 produtos iniciais.
- **Checkout atômico com lock pessimista:** valida payload, consolida itens repetidos, trava as linhas no banco, valida estoque, cria pedido/itens e abate estoque em uma única transação.
- **Documentação interativa com Swagger (OpenAPI 3.0.3):** disponível em `/api-docs` e em formato JSON bruto em `/api-docs.json`.
- **Healthcheck:** endpoint `GET /health` para monitorar disponibilidade do servidor.

---

## Decisões Técnicas e Regras de Negócio

Algumas escolhas feitas durante o desenvolvimento para garantir confiabilidade:

1. **Preços armazenados em centavos (`INTEGER`):**
   - Em vez de `FLOAT` ou `DECIMAL`, todos os valores (`priceInCents`, `unitPriceInCents`, `totalInCents`) são inteiros em centavos (ex.: `R$ 8,99` é salvo como `899`).
   - Isso elimina problemas clássicos de ponto flutuante (`0.10 + 0.20 = 0.30000000000000004`) e deixa a formatação (`Intl.NumberFormat('pt-BR')`) restrita à camada de interface.

2. **Transação tudo-ou-nada + Lock Pessimista (`FOR UPDATE`) + Prevenção de Deadlock:**
   - No `POST /orders`, se o cliente enviar o mesmo `productId` repetido no carrinho, o backend soma as quantidades antes de consultar o banco.
   - Os IDs dos produtos são **ordenados em ordem crescente** antes da consulta com `lock: Transaction.LOCK.UPDATE` (`SELECT ... FOR UPDATE`). Isso impede *deadlocks* caso duas compras simultâneas peçam os mesmos produtos em ordens invertidas (ex.: `[1, 2]` e `[2, 1]`).
   - Se qualquer produto não existir (`404`) ou não tiver estoque suficiente (`400`), é feito `transaction.rollback()` completo — nenhum pedido parcial é gravado e nenhum estoque é alterado.

3. **Snapshot do preço no item do pedido (`order_items.unitPriceInCents`):**
   - O preço unitário de cada produto no instante da compra é copiado para `order_items`. Se o preço de um produto mudar no catálogo amanhã, o histórico das compras antigas continua fiel ao que o cliente pagou.

4. **Models Sequelize com `declare` no TypeScript (`ES2022`):**
   - Com `"target": "ES2022"` no `tsconfig.json`, `useDefineForClassFields` vem ativo por padrão. Declarar os campos dos models com `declare` (em vez de `public ...!:`) evita que os campos de classe sobrescrevam os getters/setters internos do Sequelize com `undefined`.

5. **Frete e formas de pagamento no carrinho como camada de UX no frontend:**
   - Para tornar a experiência do carrinho mais próxima de um mercado real sem alterar o contrato enxuto da API, as opções de entrega (CEP, Econômica, Expressa e Retirada) e pagamento (PIX, Crédito até 3x, Débito e Vale-Alimentação) são simuladas no frontend e exibidas no modal de confirmação.
   - O **valor oficial do pedido gravado no banco (`orders.totalInCents`)** e exibido no histórico continua sendo calculado 100% no backend a partir dos produtos e quantidades enviadas (`{ items: [{ productId, quantity }] }`), sem nunca confiar em preços enviados pelo cliente.

6. **Persistência do carrinho no `localStorage` com reconciliação:**
   - O carrinho fica salvo localmente (`quitanda_cart_v1`) para sobreviver ao recarregamento da página. Sempre que o catálogo é carregado da API, os itens salvos são reconciliados automaticamente com o preço e estoque reais do banco (removendo itens esgotados e ajustando quantidades caso o estoque tenha diminuído).

7. **Documentação interativa da API com Swagger (OpenAPI 3.0.3):**
   - A especificação foi centralizada em `backend/src/docs/swagger.ts` e exposta em `/api-docs` (interface interativa) e `/api-docs.json` (JSON bruto para importação em Postman/Insomnia), documentando todos os endpoints, schemas, regras de negócio e exemplos de sucesso e erro (`200`, `201`, `400`, `404`, `500`).

8. **`.dockerignore` no backend e frontend:**
   - Adicionado em ambos os serviços para não enviar `node_modules/` e `.next/` locais para o contexto do Docker, mantendo os rebuilds rápidos e evitando conflitos de binários entre Windows e Alpine Linux.

---

## Tecnologias Utilizadas

| Camada | Tecnologias |
| :--- | :--- |
| **Frontend** | Next.js `14.2.5` (App Router), React `18`, TypeScript `5`, Material UI (`@mui/material` + `@mui/icons-material` v5), Emotion |
| **Backend** | Node.js `20`, Express `4`, TypeScript `5`, Sequelize `6`, `pg`, `cors`, `dotenv` |
| **Documentação API** | `swagger-ui-express` `5` (OpenAPI `3.0.3`) |
| **Banco de Dados** | PostgreSQL `16` (Alpine) |
| **Testes** | Jest `29`, `ts-jest`, Supertest `7` |
| **Infraestrutura** | Docker & Docker Compose |

---

## Modelagem do Banco de Dados

```mermaid
erDiagram
    PRODUCTS ||--o{ ORDER_ITEMS : "contém"
    ORDERS ||--|{ ORDER_ITEMS : "possui"

    PRODUCTS {
        int id PK
        string name
        int priceInCents
        int stock
        timestamp createdAt
        timestamp updatedAt
    }

    ORDERS {
        int id PK
        int totalInCents
        timestamp createdAt
    }

    ORDER_ITEMS {
        int id PK
        int orderId FK
        int productId FK
        int quantity
        int unitPriceInCents
    }
```

- **`products`:** catálogo de itens, preço em centavos (`min: 1`) e estoque (`min: 0`).
- **`orders`:** cabeçalho da compra com valor total em centavos e data de criação (`updatedAt: false`).
- **`order_items`:** itens vinculados ao pedido (`orderId`) e ao produto (`productId`), com quantidade (`min: 1`) e preço unitário congelado (`unitPriceInCents`).

---

## Estrutura de Pastas

```text
Mercatinho/
├── docker-compose.yml
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── jest.config.js
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── app.ts
│       ├── server.ts
│       ├── config/
│       │   └── database.ts
│       ├── database/
│       │   └── seed.ts
│       ├── docs/
│       │   └── swagger.ts
│       ├── models/
│       │   ├── index.ts
│       │   ├── Product.ts
│       │   ├── Order.ts
│       │   └── OrderItem.ts
│       ├── routes/
│       │   ├── productRoutes.ts
│       │   └── orderRoutes.ts
│       └── tests/
│           ├── helpers/
│           │   └── testSetup.ts
│           ├── products.test.ts
│           ├── checkout-success.test.ts
│           ├── checkout-validation.test.ts
│           └── checkout-concurrency.test.ts
└── frontend/
    ├── Dockerfile
    ├── .dockerignore
    ├── package.json
    ├── tsconfig.json
    ├── public/
    │   └── images/
    │       ├── logo.jpg
    │       └── products/
    │           ├── arroz.jpg
    │           ├── azeite.jpg
    │           ├── banana.jpg
    │           ├── cafe.jpg
    │           ├── chocolate.jpg
    │           ├── feijao.jpg
    │           ├── leite.jpg
    │           ├── maca.jpg
    │           ├── ovos.jpg
    │           ├── pao.jpg
    │           ├── queijo.jpg
    │           └── suco.jpg
    └── src/
        ├── app/
        │   ├── layout.tsx
        │   └── page.tsx
        ├── components/
        │   ├── HeaderBar.tsx
        │   ├── ProductCard.tsx
        │   ├── CartDrawer.tsx
        │   ├── CheckoutSuccessModal.tsx
        │   └── OrderHistory.tsx
        ├── types/
        │   └── market.ts
        └── utils/
            └── currency.ts
```

---

## Como Rodar o Projeto

### Pré-requisitos
- **Docker** e **Docker Compose** instalados e em execução (Docker Desktop no Windows/macOS).
- *(Opcional, para rodar fora do Docker ou executar os testes localmente)* **Node.js 20+**.

### Opção 1: Rodar tudo com Docker Compose (Recomendado)

Na raiz do projeto, execute:

```bash
docker compose up --build
```

*(Ou adicione `-d` no final para rodar em segundo plano: `docker compose up --build -d`.)*

O `docker-compose.yml` aguarda o PostgreSQL ficar saudável (`healthcheck`), sobe a API (que cria as tabelas e executa o seed dos 12 produtos) e inicia o Frontend Next.js.

#### Endereços disponíveis

| Serviço | URL |
| :--- | :--- |
| **Aplicação Web (Quitanda)** | http://localhost:3000 |
| **API Backend** | http://localhost:3001 |
| **Documentação Swagger UI** | http://localhost:3001/api-docs |
| **OpenAPI JSON (para Postman/Insomnia)** | http://localhost:3001/api-docs.json |
| **Healthcheck da API** | http://localhost:3001/health |

#### Comandos úteis do Docker
```bash
# Parar os containers mantendo os dados do banco
docker compose down

# Parar os containers e resetar completamente o banco (reexecuta o seed na próxima subida)
docker compose down -v

# Reconstruir apenas um serviço após alterações
docker compose up --build -d frontend
docker compose up --build -d backend
```

### Opção 2: Rodar localmente (sem container para Backend/Frontend)

1. Suba apenas o banco PostgreSQL via Docker:
   ```bash
   docker compose up -d db
   ```
2. Em um terminal, instale e inicie o **Backend**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
3. Em outro terminal, instale e inicie o **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

#### Variáveis de ambiente (valores padrão)

| Serviço | Variável | Padrão | Descrição |
| :--- | :--- | :--- | :--- |
| Backend | `PORT` | `3001` | Porta HTTP da API |
| Backend | `DB_HOST` | `localhost` (`db` no Docker) | Host do PostgreSQL |
| Backend | `DB_PORT` | `5432` | Porta do PostgreSQL |
| Backend | `DB_USER` | `postgres` | Usuário do banco |
| Backend | `DB_PASS` | `postgres` | Senha do banco |
| Backend | `DB_NAME` | `mercatinho` | Nome do banco |
| Frontend | `NEXT_PUBLIC_API_URL` | `http://localhost:3001` | URL base consumida pelo navegador |

---

## Endpoints da API e Swagger

A documentação interativa completa (com schemas, descrições das regras de negócio e exemplos prontos para testar no *Try it out*) fica em **http://localhost:3001/api-docs** (e o OpenAPI JSON bruto em **http://localhost:3001/api-docs.json**).

| Método | Rota | O que recebe | O que devolve | Status HTTP |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | — | `{ "status": "ok" }` | `200` |
| `GET` | `/products` | — | Array de produtos ordenados por `id ASC` (`id`, `name`, `priceInCents`, `stock`, `createdAt`, `updatedAt`), incluindo itens com `stock: 0` | `200`, `500` |
| `GET` | `/orders` | — | Array de pedidos ordenados por `createdAt DESC`, cada um contendo `id`, `totalInCents`, `createdAt` e `items[]` (com `product: { id, name }`) | `200`, `500` |
| `POST` | `/orders` | `{ "items": [{ "productId": number, "quantity": number }] }` | Pedido criado (`Order` completo com `items` e `product`) após validar/abater estoque em transação atômica, ou `{ "message": "..." }` em caso de erro | `201`, `400`, `404`, `500` |
| `GET` | `/api-docs` | — | Interface interativa Swagger UI | `200` |
| `GET` | `/api-docs.json` | — | Especificação OpenAPI 3.0.3 em JSON | `200` |

### Exemplos de resposta

**`GET /products` (`200 OK`):**
```json
[
  {
    "id": 1,
    "name": "Arroz integral 1kg",
    "priceInCents": 899,
    "stock": 24,
    "createdAt": "2026-12-11T00:43:51.459Z",
    "updatedAt": "2026-12-11T00:43:51.459Z"
  },
  {
    "id": 5,
    "name": "Queijo minas 500g",
    "priceInCents": 2490,
    "stock": 0,
    "createdAt": "2026-12-11T00:43:51.459Z",
    "updatedAt": "2026-12-11T00:43:51.459Z"
  }
]
```

**`POST /orders` — Requisição:**
```bash
curl -X POST http://localhost:3001/orders \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      { "productId": 1, "quantity": 2 },
      { "productId": 2, "quantity": 1 }
    ]
  }'
```

**`POST /orders` — Resposta (`201 Created`):**
```json
{
  "id": 1,
  "totalInCents": 2557,
  "createdAt": "2026-12-11T00:48:38.170Z",
  "items": [
    {
      "id": 1,
      "orderId": 1,
      "productId": 1,
      "quantity": 2,
      "unitPriceInCents": 899,
      "product": { "id": 1, "name": "Arroz integral 1kg" }
    },
    {
      "id": 2,
      "orderId": 1,
      "productId": 2,
      "quantity": 1,
      "unitPriceInCents": 759,
      "product": { "id": 2, "name": "Feijão carioca 1kg" }
    }
  ]
}
```

**Exemplos de erro no `POST /orders`:**
- `400 Bad Request` (carrinho vazio): `{ "message": "O carrinho não pode estar vazio." }`
- `400 Bad Request` (quantidade inválida): `{ "message": "Dados inválidos: cada item deve ter productId e quantidade inteira maior que zero." }`
- `400 Bad Request` (estoque insuficiente): `{ "message": "Estoque insuficiente para \"Queijo minas 500g\". Disponível: 0, solicitado: 1." }`
- `404 Not Found` (produto inexistente): `{ "message": "Produto com ID 9999 não encontrado." }`

---

## Testes Automatizados

O backend possui **4 suítes de testes de integração** (7 cenários no total) usando **Jest** e **Supertest** diretamente contra o PostgreSQL para validar o comportamento real das transações e locks:

| Arquivo | O que testa |
| :--- | :--- |
| `products.test.ts` | Listagem ordenada por ID e retorno correto de itens com estoque `0`. |
| `checkout-success.test.ts` | Soma exata em centavos (`R$ 0,10 + R$ 0,20 = R$ 0,30`), baixa de estoque, consolidação de itens duplicados no mesmo carrinho e consulta ao histórico (`GET /orders`). |
| `checkout-validation.test.ts` | Rollback completo quando um item excede o estoque, bloqueio de produto esgotado e recusa de payloads inválidos (carrinho vazio, quantidade `0`, negativa, decimal e produto inexistente `404`). |
| `checkout-concurrency.test.ts` | Disparo simultâneo (`Promise.all`) de duas compras disputando o mesmo produto com estoque limitado — garante que apenas uma conclui (`201`), a outra é recusada (`400`) e o estoque nunca fica negativo. |

### Como executar os testes

#### Via Docker (recomendado — não precisa de Node instalado na máquina)

Com os containers rodando (`docker compose up -d`):

```bash
docker compose exec backend npm test
```

#### Localmente (com Node.js 20+ e o banco `db` rodando)

```bash
docker compose up -d db
cd backend
npm install
npm test
```

> **Atenção:** a suíte de testes executa `sequelize.sync({ force: true })` e cria uma massa controlada de 4 produtos no banco configurado. Depois de rodar os testes, caso queira restaurar os 12 produtos iniciais da Quitanda para navegar no frontend, recrie o volume do banco com:
> ```bash
> docker compose down -v
> docker compose up -d
> ```

---

## O que ficou faltando ou faria com mais tempo

Para manter o foco em entregar o fluxo principal sólido, testado e sem funcionalidades pela metade, alguns pontos ficaram planejados como próximos passos:

- **Painel administrativo de produtos:** tela simples para cadastrar novos itens, editar preço e repor estoque (com endpoints `POST /products` e `PATCH /products/:id`).
- **Banco de dados isolado para testes:** separar um banco exclusivo (ex.: `mercatinho_test`) ou subir um container efêmero no script de testes para que `npm test` nunca limpe os dados do ambiente de desenvolvimento.
- **Migrações versionadas (Sequelize CLI):** trocar o `sequelize.sync()` por migrations versionadas para evoluir o schema com segurança em produção.
- **Testes automatizados no frontend:** adicionar testes de componentes e fluxo de compra com Jest + React Testing Library (ou E2E com Playwright).
- **Persistência de frete e pagamento no banco:** salvar a modalidade de entrega, CEP e método de pagamento escolhidos no registro do pedido (`orders`), além de integrar uma consulta real de CEP (ViaCEP) e gerenciamento de estado com Redux Toolkit.

---

## Uso de IA no Desenvolvimento

Utilizei assistente de IA como ferramenta de apoio ao longo do desenvolvimento — principalmente para acelerar boilerplate, diagnosticar problemas de ambiente e refinar a interface — sempre revisando e validando cada parte gerada:

- **Onde foi utilizada:**
  - Diagnóstico de erros de configuração do TypeScript/Jest (`tsconfig.json`, `typeRoots`/`types`) e do *shadowing* de campos nos models do Sequelize com `target: ES2022` (corrigido com `declare`).
  - Apoio na montagem da especificação OpenAPI 3.0.3 do Swagger (`backend/src/docs/swagger.ts`), na evolução do carrinho (`CartDrawer.tsx`) com frete e formas de pagamento, e na revisão do `README.md`.
  - Criação da logo da Quitanda e de parte das fotos de produto em `frontend/public/images/`.
- **Como o código foi conferido:**
  - **Testes automatizados reais:** execução das 4 suítes Jest + Supertest contra o PostgreSQL (incluindo o teste de concorrência com `Promise.all` para confirmar que o lock `FOR UPDATE` impede estoque negativo).
  - **Verificação estática:** `npx tsc --noEmit` tanto no backend quanto no frontend (0 erros em modo `strict`).
  - **Validação fim a fim no Docker:** rebuild completo com `docker compose up --build`, conferência dos logs dos containers, testes das rotas via Swagger UI (`/api-docs`) e navegação completa na interface em `http://localhost:3000` (compra, atualização de estoque, rollback em produto sem estoque, recarregamento do carrinho e histórico).
