import { sequelize } from '../../config/database';
import { Order, OrderItem, Product } from '../../models';

export async function initTestDatabase(): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync({ force: true });
}

export async function resetTestDatabase(): Promise<void> {
  await OrderItem.destroy({ where: {} });
  await Order.destroy({ where: {} });
  await Product.destroy({ where: {} });

  await Product.bulkCreate([
    { id: 1, name: 'Item Dez Centavos', priceInCents: 10, stock: 10 },
    { id: 2, name: 'Item Vinte Centavos', priceInCents: 20, stock: 5 },
    { id: 3, name: 'Arroz Branco (5kg)', priceInCents: 2890, stock: 8 },
    { id: 4, name: 'Chocolate Esgotado (90g)', priceInCents: 699, stock: 0 },
  ]);
}

export async function closeTestDatabase(): Promise<void> {
  await sequelize.close();
}