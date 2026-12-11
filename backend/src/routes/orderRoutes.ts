import { Router } from 'express';
import { Transaction } from 'sequelize';
import { sequelize } from '../config/database';
import { Order, OrderItem, Product } from '../models';

const router = Router();

interface CheckoutItemInput {
  productId: number;
  quantity: number;
}

router.get('/', async (_req, res) => {
  try {
    const orders = await Order.findAll({
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [
            {
              model: Product,
              as: 'product',
              attributes: ['id', 'name'],
            },
          ],
        },
      ],
    });
    return res.json(orders);
  } catch (error) {
    console.error('Erro ao buscar histórico de compras:', error);
    return res.status(500).json({ message: 'Erro interno ao buscar histórico de compras.' });
  }
});

router.post('/', async (req, res) => {
  const { items } = req.body as { items?: CheckoutItemInput[] };

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'O carrinho não pode estar vazio.' });
  }

  // Agrupa itens caso o mesmo productId venha repetido e valida quantidades
  const consolidated = new Map<number, number>();
  for (const item of items) {
    if (
      !item ||
      typeof item.productId !== 'number' ||
      !Number.isInteger(item.productId) ||
      typeof item.quantity !== 'number' ||
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0
    ) {
      return res.status(400).json({
        message: 'Dados inválidos: cada item deve ter productId e quantidade inteira maior que zero.',
      });
    }
    consolidated.set(item.productId, (consolidated.get(item.productId) || 0) + item.quantity);
  }

  const transaction = await sequelize.transaction();
  let committed = false;

  try {
    let totalInCents = 0;
    const preparedItems: Array<{
      product: Product;
      quantity: number;
      unitPriceInCents: number;
    }> = [];

    // Ordena os IDs para evitar deadlock em compras simultâneas
    const sortedProductIds = Array.from(consolidated.keys()).sort((a, b) => a - b);

    for (const productId of sortedProductIds) {
      const quantity = consolidated.get(productId)!;

      // LOCK.UPDATE trava a linha do produto no Postgres até o fim da transação
      const product = await Product.findByPk(productId, {
        transaction,
        lock: Transaction.LOCK.UPDATE,
      });

      if (!product) {
        await transaction.rollback();
        return res.status(404).json({
          message: `Produto com ID ${productId} não encontrado.`,
        });
      }

      if (product.stock < quantity) {
        await transaction.rollback();
        return res.status(400).json({
          message: `Estoque insuficiente para "${product.name}". Disponível: ${product.stock}, solicitado: ${quantity}.`,
        });
      }

      totalInCents += product.priceInCents * quantity;
      preparedItems.push({
        product,
        quantity,
        unitPriceInCents: product.priceInCents,
      });
    }

    const order = await Order.create(
      { totalInCents },
      { transaction }
    );

    for (const entry of preparedItems) {
      await OrderItem.create(
        {
          orderId: order.id,
          productId: entry.product.id,
          quantity: entry.quantity,
          unitPriceInCents: entry.unitPriceInCents,
        },
        { transaction }
      );

      entry.product.stock -= entry.quantity;
      await entry.product.save({ transaction });
    }

    await transaction.commit();
    committed = true;

    const createdOrder = await Order.findByPk(order.id, {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Product, as: 'product', attributes: ['id', 'name'] }],
        },
      ],
    });

    return res.status(201).json(createdOrder);
  } catch (error) {
    if (!committed) {
      await transaction.rollback();
    }
    console.error('Erro ao finalizar compra:', error);
    return res.status(500).json({ message: 'Erro interno ao processar a compra.' });
  }
});

export default router;