import request from 'supertest';
import app from '../app';
import { Product } from '../models';
import {
  closeTestDatabase,
  initTestDatabase,
  resetTestDatabase,
} from './helpers/testSetup';

describe('Checkout - Fluxo de Sucesso e Histórico', () => {
  beforeAll(initTestDatabase);
  beforeEach(resetTestDatabase);
  afterAll(closeTestDatabase);

  it('deve finalizar compra com precisão financeira em centavos e abater estoque corretamente', async () => {
    const response = await request(app)
      .post('/orders')
      .send({
        items: [
          { productId: 1, quantity: 1 }, // R$ 0,10
          { productId: 2, quantity: 1 }, // R$ 0,20
        ],
      });

    expect(response.status).toBe(201);
    expect(response.body.totalInCents).toBe(30); // R$ 0,30 exatos
    expect(response.body.items).toHaveLength(2);

    const p1 = await Product.findByPk(1);
    const p2 = await Product.findByPk(2);
    expect(p1?.stock).toBe(9);
    expect(p2?.stock).toBe(4);
  });

  it('deve consolidar itens duplicados no mesmo carrinho e registrar o pedido no histórico', async () => {
    const createRes = await request(app)
      .post('/orders')
      .send({
        items: [
          { productId: 3, quantity: 1 },
          { productId: 3, quantity: 2 },
        ],
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.totalInCents).toBe(2890 * 3);

    const updatedProduct = await Product.findByPk(3);
    expect(updatedProduct?.stock).toBe(5); // 8 - 3

    const historyRes = await request(app).get('/orders');
    expect(historyRes.status).toBe(200);
    expect(historyRes.body).toHaveLength(1);
    expect(historyRes.body[0].items[0]).toMatchObject({
      productId: 3,
      quantity: 3,
      unitPriceInCents: 2890,
    });
  });
});