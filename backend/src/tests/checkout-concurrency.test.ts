import request from 'supertest';
import app from '../app';
import { Order, Product } from '../models';
import {
  closeTestDatabase,
  initTestDatabase,
  resetTestDatabase,
} from './helpers/testSetup';

describe('Checkout - Controle de Concorrência (Lock de Estoque)', () => {
  beforeAll(initTestDatabase);
  beforeEach(resetTestDatabase);
  afterAll(closeTestDatabase);

  it('deve impedir estoque negativo quando duas compras simultâneas disputam o mesmo produto', async () => {
    // Produto 2 possui estoque = 5. Duas compras simultâneas pedem 4 unidades cada (total = 8).
    const [res1, res2] = await Promise.all([
      request(app)
        .post('/orders')
        .send({ items: [{ productId: 2, quantity: 4 }] }),
      request(app)
        .post('/orders')
        .send({ items: [{ productId: 2, quantity: 4 }] }),
    ]);

    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([201, 400]);

    const updatedProduct = await Product.findByPk(2);
    expect(updatedProduct?.stock).toBe(1); // 5 - 4 = 1 (nunca negativo)
    expect(await Order.count()).toBe(1);
  });
});