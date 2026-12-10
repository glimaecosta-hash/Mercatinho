import request from 'supertest';
import app from '../app';
import {
  closeTestDatabase,
  initTestDatabase,
  resetTestDatabase,
} from './helpers/testSetup';

describe('Catálogo de Produtos (GET /products)', () => {
  beforeAll(initTestDatabase);
  beforeEach(resetTestDatabase);
  afterAll(closeTestDatabase);

  it('deve listar todos os produtos ordenados por ID, incluindo itens esgotados', async () => {
    const response = await request(app).get('/products');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(4);

    expect(response.body[0]).toMatchObject({
      id: 1,
      name: 'Item Dez Centavos',
      priceInCents: 10,
      stock: 10,
    });

    const outOfStock = response.body.find((p: { id: number }) => p.id === 4);
    expect(outOfStock).toBeDefined();
    expect(outOfStock.stock).toBe(0);
  });
});