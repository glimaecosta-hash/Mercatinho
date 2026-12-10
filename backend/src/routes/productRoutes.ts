import { Router } from 'express';
import { Product } from '../models';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const products = await Product.findAll({
      order: [['id', 'ASC']],
    });
    return res.json(products);
  } catch (error) {
    console.error('Erro ao listar produtos:', error);
    return res.status(500).json({ message: 'Erro interno ao buscar produtos.' });
  }
});

export default router;