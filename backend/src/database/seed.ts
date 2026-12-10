import { Product } from '../models';

const initialProducts = [
  { name: 'Arroz Branco Tipo 1 (5kg)', priceInCents: 2890, stock: 15 },
  { name: 'Feijão Carioca (1kg)', priceInCents: 850, stock: 20 },
  { name: 'Café Torrado e Moído (500g)', priceInCents: 1790, stock: 12 },
  { name: 'Azeite de Oliva Extra Virgem (500ml)', priceInCents: 4250, stock: 6 },
  { name: 'Leite Integral UHT (1L)', priceInCents: 549, stock: 30 },
  { name: 'Açúcar Refinado (1kg)', priceInCents: 480, stock: 18 },
  { name: 'Macarrão Espaguete (500g)', priceInCents: 420, stock: 25 },
  { name: 'Óleo de Soja (900ml)', priceInCents: 730, stock: 14 },
  { name: 'Sabão em Pó (1,6kg)', priceInCents: 2190, stock: 9 },
  { name: 'Papel Higiênico Folha Dupla (12 rolos)', priceInCents: 1990, stock: 10 },
  { name: 'Chocolate ao Leite (90g)', priceInCents: 699, stock: 0 },
  { name: 'Biscoito Recheado (130g)', priceInCents: 310, stock: 4 },
];

export async function seedDatabase(): Promise<void> {
  const count = await Product.count();
  if (count === 0) {
    await Product.bulkCreate(initialProducts);
    console.log('Seed executado: 12 produtos iniciais inseridos.');
  }
}