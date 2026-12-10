import request from 'supertest';
import app from '../app';
import { Order, Product } from '../models';
import {
  closeTestDatabase,
  initTestDatabase,
  resetTestDatabase,
} from './helpers/testSetup';

describe('Checkout - Validações e Atomicidade (Rollback)', () => {
  beforeAll(initTestDatabase);
  beforeEach(resetTestDatabase);
  afterAll(closeTestDatabase);

  it('deve aplicar rollback completo se um dos itens não tiver estoque suficiente', async () => {
    const response = await request(app)
      .post('/orders')
      .send({
        items: [
          { productId: 1, quantity: 3 }, // Tem estoque suficiente (10)
          { productId: 2, quantity: 99 }, // Excede o estoque disponível (5)
        ],
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('Estoque insuficiente');

    // Nenhum estoque pode ter sido alterado
    const p1 = await Product.findByPk(1);
    const p2 = await Product.findByPk(2);
    expect(p1?.stock).toBe(10);
    expect(p2?.stock).toBe(5);

    // Nenhum pedido parcial pode ter sido criado
    expect(await Order.count()).toBe(0);
  });

  it('deve recusar compra de produto já esgotado', async () => {
    const response = await request(app)
      .post('/orders')
      .send({
        items: [{ productId: 4, quantity: 1 }],
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('Estoque insuficiente');
    expect(await Order.count()).toBe(0);
  });

  it('deve recusar payloads inválidos (carrinho vazio, quantidade <= 0, decimal ou produto inexistente)', async () => {
    const emptyCart = await request(app).post('/orders').send({ items: [] });
    expect(emptyCart.status).toBe(400);

    const zeroQty = await request(app)
      .post('/orders')
      .send({ items: [{ productId: 1, quantity: 0 }] });
    expect(zeroQty.status).toBe(400);

    const negativeQty = await request(app)
      .post('/orders')
      .send({ items: [{ productId: 1, quantity: -2 }] });
    expect(negativeQty.status).toBe(400);

    const floatQty = await request(app)
      .post('/orders')
      .send({ items: [{ productId: 1, quantity: 1.5 }] });
    expect(floatQty.status).toBe(400);

    const unknownProduct = await request(app)
      .post('/orders')
      .send({ items: [{ productId: 9999, quantity: 1 }] });
    expect(unknownProduct.status).toBe(404);
  });
});