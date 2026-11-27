import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

import { sequelize, User, Category, Product } from './src/models/index.js';

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    // 1. Create or update Admin User
    const adminEmail = 'admin@test.com';
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash('Admin@123', salt);

    let admin = await User.findOne({ where: { email: adminEmail } });
    if (!admin) {
      admin = await User.create({
        name: 'System Admin',
        email: adminEmail,
        password_hash,
        role: 'admin'
      });
    } else {
      admin.role = 'admin';
      admin.password_hash = password_hash;
      await admin.save();
    }

    // 2. Create 2 Categories
    const categoriesData = [
      { name: 'Electronics' },
      { name: 'Apparel & Accessories' }
    ];

    const categories = [];
    for (const catData of categoriesData) {
      let [category] = await Category.findOrCreate({
        where: { name: catData.name },
        defaults: catData
      });
      categories.push(category);
    }

    // 3. Create 4 Products
    const productsData = [
      {
        name: 'Wireless Noise-Canceling Headphones',
        price: 199.99,
        stock: 25,
        image: null,
        categoryId: categories[0].id
      },
      {
        name: 'Ultra-Fast Smartwatch Pro',
        price: 249.50,
        stock: 15,
        image: null,
        categoryId: categories[0].id
      },
      {
        name: 'Classic Ergonomic Backpack',
        price: 59.99,
        stock: 40,
        image: null,
        categoryId: categories[1].id
      },
      {
        name: 'Breathable Running Shoes',
        price: 89.00,
        stock: 30,
        image: null,
        categoryId: categories[1].id
      }
    ];

    for (const prodData of productsData) {
      const existing = await Product.findOne({ where: { name: prodData.name } });
      if (!existing) {
        await Product.create(prodData);
      }
    }

    process.exit(0);
  } catch (error) {
    process.exit(1);
  }
}

seed();
