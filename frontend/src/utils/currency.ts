export function formatCurrencyFromCents(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100);
}

export function getProductVisuals(name: string): {
  category: string;
  emoji: string;
  image: string;
} {
  const lower = name.toLowerCase();

  if (lower.includes('arroz')) {
    return { category: 'GRÃOS', emoji: '🌾', image: '/images/products/arroz.jpg' };
  }
  if (lower.includes('feijão') || lower.includes('feijao')) {
    return { category: 'GRÃOS', emoji: '🫘', image: '/images/products/feijao.jpg' };
  }
  if (lower.includes('café') || lower.includes('cafe')) {
    return { category: 'BEBIDAS', emoji: '☕', image: '/images/products/cafe.jpg' };
  }
  if (lower.includes('suco')) {
    return { category: 'BEBIDAS', emoji: '🍊', image: '/images/products/suco.jpg' };
  }
  if (lower.includes('leite')) {
    return { category: 'LATICÍNIOS', emoji: '🥛', image: '/images/products/leite.jpg' };
  }
  if (lower.includes('queijo')) {
    return { category: 'LATICÍNIOS', emoji: '🧀', image: '/images/products/queijo.jpg' };
  }
  if (lower.includes('banana')) {
    return { category: 'HORTIFRUTI', emoji: '🍌', image: '/images/products/banana.jpg' };
  }
  if (lower.includes('maçã') || lower.includes('maca')) {
    return { category: 'HORTIFRUTI', emoji: '🍎', image: '/images/products/maca.jpg' };
  }
  if (lower.includes('pão') || lower.includes('pao')) {
    return { category: 'PADARIA', emoji: '🍞', image: '/images/products/pao.jpg' };
  }
  if (lower.includes('azeite')) {
    return { category: 'MERCEARIA', emoji: '🫒', image: '/images/products/azeite.jpg' };
  }
  if (lower.includes('ovo')) {
    return { category: 'MERCEARIA', emoji: '🥚', image: '/images/products/ovos.jpg' };
  }
  if (lower.includes('chocolate')) {
    return { category: 'DOCES', emoji: '🍫', image: '/images/products/chocolate.jpg' };
  }

  return { category: 'FEIRA', emoji: '🧺', image: '' };
}