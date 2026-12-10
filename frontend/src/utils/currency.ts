export function formatCurrencyFromCents(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100);
}

export function getProductVisuals(name: string): { category: string; emoji: string } {
  const lower = name.toLowerCase();
  if (lower.includes('arroz') || lower.includes('feijão') || lower.includes('macarrão')) {
    return {
      category: 'GRÃOS E MASSAS',
      emoji: lower.includes('feijão') ? '🫘' : lower.includes('macarrão') ? '🍝' : '🌾',
    };
  }
  if (lower.includes('café')) return { category: 'BEBIDAS', emoji: '☕' };
  if (lower.includes('leite')) return { category: 'LATICÍNIOS', emoji: '🥛' };
  if (lower.includes('azeite') || lower.includes('óleo') || lower.includes('açúcar')) {
    return {
      category: 'MERCEARIA',
      emoji: lower.includes('açúcar') ? '🧂' : '🫒',
    };
  }
  if (lower.includes('chocolate') || lower.includes('biscoito')) {
    return {
      category: 'DOCES E PADARIA',
      emoji: lower.includes('chocolate') ? '🍫' : '🍪',
    };
  }
  if (lower.includes('sabão') || lower.includes('papel')) {
    return {
      category: 'CASA E LIMPEZA',
      emoji: lower.includes('sabão') ? '🫧' : '🧻',
    };
  }
  return { category: 'FEIRA', emoji: '🧺' };
}