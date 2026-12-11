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
- **Carrinho completo (`CartDrawer`):**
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

5. **`.dockerignore` no backend e frontend:**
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

A documentação interativa completa (com schemas, descrições detalhadas e exemplos prontos para executar pelo navegador) fica em **http://localhost:3001/api-docs**.

| Método | Rota | Descrição | Respostas |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Verifica se a API está ativa | `200` |
| `GET` | `/products` | Lista todos os produtos ordenados por `id ASC` (incluindo esgotados) | `200`, `500` |
| `GET` | `/orders` | Lista o histórico de pedidos ordenados por `createdAt DESC` com itens e produtos | `200`, `500` |
| `POST` | `/orders` | Realiza checkout transacional, valida/abate estoque e cria o pedido | `201`, `400`, `404`, `500` |
| `GET` | `/api-docs` | Interface interativa Swagger UI | `200` |
| `GET` | `/api-docs.json` | Especificação OpenAPI 3.0.3 em JSON | `200` |

### Exemplo de Checkout (`POST /orders`)

**Requisição:**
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

**Resposta (`201 Created`):**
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

Com o PostgreSQL rodando (`docker compose up -d db`):

```bash
cd backend
npm test
```

> **Atenção:** a suíte de testes executa `sequelize.sync({ force: true })` e cria uma massa controlada de 4 produtos no banco configurado. Se quiser restaurar os 12 produtos iniciais da Quitanda para usar no frontend depois de rodar os testes, recrie o volume do banco com:
> ```bash
> docker compose down -v
> docker compose up -d
> ```
