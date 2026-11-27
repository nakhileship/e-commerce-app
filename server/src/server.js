import dotenv from 'dotenv';
dotenv.config();

import { createApp } from './app.js';
import { sequelize } from './models/index.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await sequelize.authenticate();
    // Synchronize models with the database without migrations
    await sequelize.sync({ alter: true });

    const app = createApp();

    app.listen(PORT, () => {
      // Server started message
    });
  } catch (error) {
    process.exit(1);
  }
}

startServer();
