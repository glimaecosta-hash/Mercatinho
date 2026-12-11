import type { JsonObject } from 'swagger-ui-express';

export const swaggerDocument: JsonObject = {
  openapi: '3.0.3',
  info: {
    title: 'Quitanda — API do Mercadinho Online',
    version: '1.0.0',
    description: [
      'Documentação interativa da API REST do **Mercatinho / Quitanda**.',
      '',
      '### Principais regras de negócio',
      '- **Precisão monetária em centavos:** todos os preços (`priceInCents`, `unitPriceInCents`, `totalInCents`) são inteiros em centavos de Real (BRL) para evitar erros de arredondamento de ponto flutuante (ex.: `R$ 8,99` = `899`).',
      '- **Checkout atômico (tudo ou nada):** o `POST /orders` executa dentro de uma transação SQL no PostgreSQL. Se qualquer item falhar na validação de estoque ou não existir, é feito `rollback` integral.',
      '- **Controle de concorrência:** as linhas dos produtos são ordenadas por `id` (evitando deadlocks) e bloqueadas com `SELECT ... FOR UPDATE` (`Transaction.LOCK.UPDATE`) até o fim da transação, impedindo estoque negativo em compras simultâneas.',
      '- **Consolidação automática:** caso o mesmo `productId` seja enviado repetido no array `items`, as quantidades são somadas automaticamente antes da validação de estoque.',
      '',
      'Especificação OpenAPI bruta disponível em [`/api-docs.json`](/api-docs.json).',
    ].join('\n'),
  },
  servers: [
    {
      url: 'http://localhost:3001',
      description: 'Servidor local / Docker',
    },
  ],
  tags: [
    {
      name: 'Health',
      description: 'Verificação de disponibilidade e saúde da API',
    },
    {
      name: 'Produtos',
      description: 'Consulta ao catálogo de produtos da Quitanda e disponibilidade de estoque',
    },
    {
      name: 'Pedidos',
      description: 'Finalização de compras (checkout transacional) e histórico de pedidos',
    },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Verifica o status da API',
        description: 'Retorna `200 OK` indicando que o servidor Express está ativo e pronto para receber requisições.',
        operationId: 'getHealth',
        responses: {
          '200': {
            description: 'API operacional',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/HealthResponse' },
                example: { status: 'ok' },
              },
            },
          },
        },
      },
    },
    '/products': {
      get: {
        tags: ['Produtos'],
        summary: 'Lista todos os produtos do catálogo',
        description:
          'Retorna todos os produtos cadastrados ordenados por `id` crescente (`ASC`), incluindo itens com `stock: 0` (esgotados) para exibição no catálogo.',
        operationId: 'listProducts',
        responses: {
          '200': {
            description: 'Lista de produtos retornada com sucesso',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Product' },
                },
                example: [
                  {
                    id: 1,
                    name: 'Arroz integral 1kg',
                    priceInCents: 899,
                    stock: 24,
                    createdAt: '2026-12-11T00:43:51.459Z',
                    updatedAt: '2026-12-11T00:43:51.459Z',
                  },
                  {
                    id: 5,
                    name: 'Queijo minas 500g',
                    priceInCents: 2490,
                    stock: 0,
                    createdAt: '2026-12-11T00:43:51.459Z',
                    updatedAt: '2026-12-11T00:43:51.459Z',
                  },
                  {
                    id: 9,
                    name: 'Azeite extravirgem 500ml',
                    priceInCents: 3290,
                    stock: 3,
                    createdAt: '2026-12-11T00:43:51.459Z',
                    updatedAt: '2026-12-11T00:43:51.459Z',
                  },
                ],
              },
            },
          },
          '500': {
            description: 'Erro interno ao consultar os produtos no banco de dados',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: { message: 'Erro interno ao buscar produtos.' },
              },
            },
          },
        },
      },
    },
    '/orders': {
      get: {
        tags: ['Pedidos'],
        summary: 'Lista o histórico de compras',
        description:
          'Retorna todos os pedidos finalizados ordenados do mais recente para o mais antigo (`createdAt DESC`), incluindo os itens (`items`) e os dados básicos de cada produto (`id` e `name`).',
        operationId: 'listOrders',
        responses: {
          '200': {
            description: 'Histórico de pedidos retornado com sucesso',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Order' },
                },
                example: [
                  {
                    id: 1,
                    totalInCents: 2557,
                    createdAt: '2026-12-11T00:48:38.170Z',
                    items: [
                      {
                        id: 1,
                        orderId: 1,
                        productId: 1,
                        quantity: 2,
                        unitPriceInCents: 899,
                        product: {
                          id: 1,
                          name: 'Arroz integral 1kg',
                        },
                      },
                      {
                        id: 2,
                        orderId: 1,
                        productId: 2,
                        quantity: 1,
                        unitPriceInCents: 759,
                        product: {
                          id: 2,
                          name: 'Feijão carioca 1kg',
                        },
                      },
                    ],
                  },
                ],
              },
            },
          },
          '500': {
            description: 'Erro interno ao consultar o histórico de compras',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: { message: 'Erro interno ao buscar histórico de compras.' },
              },
            },
          },
        },
      },
      post: {
        tags: ['Pedidos'],
        summary: 'Finaliza uma compra (checkout transacional)',
        description: [
          'Cria um novo pedido, registra os itens comprados com o preço unitário vigente (`unitPriceInCents`) e abate o estoque de cada produto em uma única transação atômica.',
          '',
          '#### Validações aplicadas',
          '1. `items` deve ser um array não vazio.',
          '2. Cada item deve conter `productId` inteiro e `quantity` inteiro maior que zero.',
          '3. Itens com o mesmo `productId` são consolidados (quantidades somadas).',
          '4. Cada produto é travado com `FOR UPDATE` em ordem crescente de `id` para evitar race conditions e deadlocks.',
          '5. Se qualquer produto não existir (`404`) ou não tiver estoque suficiente (`400`), toda a operação sofre `rollback`.',
        ].join('\n'),
        operationId: 'createOrder',
        requestBody: {
          required: true,
          description: 'Lista de itens do carrinho a serem comprados',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CheckoutRequest' },
              examples: {
                compraSimples: {
                  summary: 'Compra de dois produtos',
                  value: {
                    items: [
                      { productId: 1, quantity: 2 },
                      { productId: 2, quantity: 1 },
                    ],
                  },
                },
                itensDuplicados: {
                  summary: 'Itens repetidos (consolidados automaticamente)',
                  value: {
                    items: [
                      { productId: 1, quantity: 1 },
                      { productId: 1, quantity: 2 },
                    ],
                  },
                },
                estoqueInsuficiente: {
                  summary: 'Exemplo de erro — produto esgotado (ID 5)',
                  value: {
                    items: [{ productId: 5, quantity: 1 }],
                  },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Pedido criado com sucesso e estoque atualizado',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Order' },
                example: {
                  id: 1,
                  totalInCents: 2557,
                  createdAt: '2026-12-11T00:48:38.170Z',
                  items: [
                    {
                      id: 1,
                      orderId: 1,
                      productId: 1,
                      quantity: 2,
                      unitPriceInCents: 899,
                      product: {
                        id: 1,
                        name: 'Arroz integral 1kg',
                      },
                    },
                    {
                      id: 2,
                      orderId: 1,
                      productId: 2,
                      quantity: 1,
                      unitPriceInCents: 759,
                      product: {
                        id: 2,
                        name: 'Feijão carioca 1kg',
                      },
                    },
                  ],
                },
              },
            },
          },
          '400': {
            description: 'Payload inválido (carrinho vazio, quantidade inválida) ou estoque insuficiente',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                examples: {
                  carrinhoVazio: {
                    summary: 'Carrinho vazio',
                    value: { message: 'O carrinho não pode estar vazio.' },
                  },
                  dadosInvalidos: {
                    summary: 'Quantidade <= 0 ou não inteira',
                    value: {
                      message:
                        'Dados inválidos: cada item deve ter productId e quantidade inteira maior que zero.',
                    },
                  },
                  estoqueInsuficiente: {
                    summary: 'Estoque insuficiente (rollback completo)',
                    value: {
                      message:
                        'Estoque insuficiente para "Queijo minas 500g". Disponível: 0, solicitado: 1.',
                    },
                  },
                },
              },
            },
          },
          '404': {
            description: 'Um ou mais produtos informados não foram encontrados',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: { message: 'Produto com ID 9999 não encontrado.' },
              },
            },
          },
          '500': {
            description: 'Erro interno ao processar a transação de compra',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
                example: { message: 'Erro interno ao processar a compra.' },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      HealthResponse: {
        type: 'object',
        required: ['status'],
        properties: {
          status: {
            type: 'string',
            description: 'Estado atual da API',
            example: 'ok',
          },
        },
      },
      Product: {
        type: 'object',
        required: ['id', 'name', 'priceInCents', 'stock'],
        properties: {
          id: {
            type: 'integer',
            description: 'Identificador único do produto',
            example: 1,
          },
          name: {
            type: 'string',
            description: 'Nome do produto exibido no catálogo',
            example: 'Arroz integral 1kg',
          },
          priceInCents: {
            type: 'integer',
            minimum: 1,
            description: 'Preço unitário em centavos (ex.: 899 = R$ 8,99)',
            example: 899,
          },
          stock: {
            type: 'integer',
            minimum: 0,
            description: 'Quantidade disponível em estoque (0 = esgotado)',
            example: 24,
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Data e hora de criação do registro',
            example: '2026-12-11T00:43:51.459Z',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            description: 'Data e hora da última atualização (ex.: baixa de estoque)',
            example: '2026-12-11T00:48:38.170Z',
          },
        },
      },
      ProductSummary: {
        type: 'object',
        required: ['id', 'name'],
        properties: {
          id: {
            type: 'integer',
            description: 'Identificador do produto',
            example: 1,
          },
          name: {
            type: 'string',
            description: 'Nome do produto',
            example: 'Arroz integral 1kg',
          },
        },
      },
      OrderItem: {
        type: 'object',
        required: ['id', 'orderId', 'productId', 'quantity', 'unitPriceInCents'],
        properties: {
          id: {
            type: 'integer',
            description: 'Identificador único do item no pedido',
            example: 1,
          },
          orderId: {
            type: 'integer',
            description: 'ID do pedido ao qual o item pertence',
            example: 1,
          },
          productId: {
            type: 'integer',
            description: 'ID do produto comprado',
            example: 1,
          },
          quantity: {
            type: 'integer',
            minimum: 1,
            description: 'Quantidade comprada do produto',
            example: 2,
          },
          unitPriceInCents: {
            type: 'integer',
            minimum: 1,
            description: 'Preço unitário em centavos no momento da compra',
            example: 899,
          },
          product: {
            $ref: '#/components/schemas/ProductSummary',
          },
        },
      },
      Order: {
        type: 'object',
        required: ['id', 'totalInCents', 'createdAt', 'items'],
        properties: {
          id: {
            type: 'integer',
            description: 'Identificador único do pedido',
            example: 1,
          },
          totalInCents: {
            type: 'integer',
            minimum: 1,
            description: 'Valor total do pedido em centavos (ex.: 2557 = R$ 25,57)',
            example: 2557,
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Data e hora da confirmação do pedido',
            example: '2026-12-11T00:48:38.170Z',
          },
          items: {
            type: 'array',
            description: 'Itens incluídos no pedido',
            items: { $ref: '#/components/schemas/OrderItem' },
          },
        },
      },
      CheckoutItemInput: {
        type: 'object',
        required: ['productId', 'quantity'],
        properties: {
          productId: {
            type: 'integer',
            minimum: 1,
            description: 'ID do produto a ser comprado',
            example: 1,
          },
          quantity: {
            type: 'integer',
            minimum: 1,
            description: 'Quantidade desejada (inteiro maior que zero)',
            example: 2,
          },
        },
      },
      CheckoutRequest: {
        type: 'object',
        required: ['items'],
        properties: {
          items: {
            type: 'array',
            minItems: 1,
            description: 'Lista de produtos e quantidades do carrinho',
            items: { $ref: '#/components/schemas/CheckoutItemInput' },
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        required: ['message'],
        properties: {
          message: {
            type: 'string',
            description: 'Mensagem descritiva do erro em português',
            example: 'O carrinho não pode estar vazio.',
          },
        },
      },
    },
  },
};
