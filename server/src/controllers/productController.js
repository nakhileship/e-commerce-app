import { Product, Category } from '../models/index.js';

export const getProducts = async (req, res, next) => {
  try {
    const { category } = req.query;
    const where = {};

    if (category) {
      where.categoryId = Number(category);
    }

    const products = await Product.findAll({
      where,
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name']
        }
      ],
      order: [['id', 'DESC']]
    });

    res.json(products);
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id, {
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name']
        }
      ]
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const { name, price, stock, categoryId } = req.body;

    if (categoryId) {
      const cat = await Category.findByPk(categoryId);
      if (!cat) {
        return res.status(400).json({ message: 'Invalid categoryId: Category does not exist' });
      }
    }

    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

    const product = await Product.create({
      name,
      price: parseFloat(price),
      stock: parseInt(stock, 10),
      categoryId: categoryId ? parseInt(categoryId, 10) : null,
      image: imagePath
    });

    const createdProduct = await Product.findByPk(product.id, {
      include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }]
    });

    res.status(201).json(createdProduct);
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, price, stock, categoryId } = req.body;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (categoryId) {
      const cat = await Category.findByPk(categoryId);
      if (!cat) {
        return res.status(400).json({ message: 'Invalid categoryId: Category does not exist' });
      }
    }

    if (name !== undefined) product.name = name;
    if (price !== undefined) product.price = parseFloat(price);
    if (stock !== undefined) product.stock = parseInt(stock, 10);
    if (categoryId !== undefined) product.categoryId = categoryId ? parseInt(categoryId, 10) : null;

    // On edit keep old image if no new file sent
    if (req.file) {
      product.image = `/uploads/${req.file.filename}`;
    }

    await product.save();

    const updatedProduct = await Product.findByPk(product.id, {
      include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }]
    });

    res.json(updatedProduct);
  } catch (error) {
    next(error);
  }
};
