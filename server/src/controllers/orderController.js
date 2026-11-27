import { sequelize, Order, OrderItem, Product, User } from '../models/index.js';

export const createOrder = async (req, res, next) => {
  const t = await sequelize.transaction();

  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      await t.rollback();
      return res.status(400).json({ message: 'Order items are required' });
    }

    // Consolidate duplicate products in the request payload if any
    const consolidatedItems = new Map();
    for (const item of items) {
      const pId = Number(item.productId);
      const qty = Number(item.quantity);

      if (!pId || !Number.isInteger(pId) || pId <= 0) {
        await t.rollback();
        return res.status(400).json({ message: `Invalid productId: ${item.productId}` });
      }

      if (!Number.isInteger(qty) || qty < 1) {
        await t.rollback();
        return res.status(400).json({ message: 'Item quantity must be an integer greater than or equal to 1' });
      }

      consolidatedItems.set(pId, (consolidatedItems.get(pId) || 0) + qty);
    }

    let calculatedTotal = 0;
    const orderItemsToCreate = [];
    const productsToUpdate = [];

    // Sort product IDs to prevent deadlocks when locking rows
    const sortedProductIds = Array.from(consolidatedItems.keys()).sort((a, b) => a - b);

    for (const productId of sortedProductIds) {
      const requestedQty = consolidatedItems.get(productId);

      // Lock product row using FOR UPDATE
      const product = await Product.findByPk(productId, {
        transaction: t,
        lock: t.LOCK.UPDATE
      });

      if (!product) {
        await t.rollback();
        return res.status(400).json({ message: `Product with ID ${productId} not found` });
      }

      if (requestedQty > product.stock) {
        await t.rollback();
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}, requested: ${requestedQty}`
        });
      }

      const unitPrice = parseFloat(product.price);
      calculatedTotal += unitPrice * requestedQty;

      product.stock -= requestedQty;
      productsToUpdate.push(product);

      orderItemsToCreate.push({
        productId: product.id,
        quantity: requestedQty,
        unit_price: unitPrice
      });
    }

    // Save stock decrements
    for (const product of productsToUpdate) {
      await product.save({ transaction: t });
    }

    // Create Order with server-calculated total
    const order = await Order.create(
      {
        userId: req.user.id,
        total_amount: calculatedTotal.toFixed(2),
        status: 'placed'
      },
      { transaction: t }
    );

    // Create OrderItems with snapshot unit prices
    for (const item of orderItemsToCreate) {
      await OrderItem.create(
        {
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          unit_price: item.unit_price
        },
        { transaction: t }
      );
    }

    await t.commit();

    const createdOrder = await Order.findByPk(order.id, {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Product, as: 'product' }]
        }
      ]
    });

    res.status(201).json(createdOrder);
  } catch (error) {
    if (t) {
      try {
        await t.rollback();
      } catch (rollbackError) {
        // Rollback completed or already rolled back
      }
    }
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [
            {
              model: Product,
              as: 'product',
              attributes: ['id', 'name', 'image', 'price']
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(orders);
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        },
        {
          model: OrderItem,
          as: 'items',
          include: [
            {
              model: Product,
              as: 'product',
              attributes: ['id', 'name', 'image', 'price']
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(orders);
  } catch (error) {
    next(error);
  }
};
