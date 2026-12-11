import { Product } from '../models';

const initialProducts = [
  { name: 'Arroz integral 1kg', priceInCents: 899, stock: 24 },
  { name: 'Feijão carioca 1kg', priceInCents: 759, stock: 18 },
  { name: 'Café torrado 500g', priceInCents: 1890, stock: 5 },
  { name: 'Leite integral 1L', priceInCents: 549, stock: 30 },
  { name: 'Queijo minas 500g', priceInCents: 2490, stock: 0 },
  { name: 'Banana prata (kg)', priceInCents: 650, stock: 12 },
  { name: 'Maçã gala (kg)', priceInCents: 990, stock: 9 },
  { name: 'Pão de forma', priceInCents: 879, stock: 7 },
  { name: 'Azeite extravirgem 500ml', priceInCents: 3290, stock: 3 },
  { name: 'Ovos caipira (12 un.)', priceInCents: 1450, stock: 15 },
  { name: 'Suco de laranja 1L', priceInCents: 1099, stock: 1 },
  { name: 'Chocolate 70% 100g', priceInCents: 1190, stock: 20 },
];

export async function seedDatabase(): Promise<void> {
  const count = await Product.count();
  if (count === 0) {
    await Product.bulkCreate(initialProducts);
    console.log('Seed executado: 12 produtos iniciais inseridos.');
  }
}