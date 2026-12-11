import app from './app';
import { sequelize } from './config/database';
import { seedDatabase } from './database/seed';
import './models';

const PORT = Number(process.env.PORT) || 3001;

async function startServer() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    await seedDatabase();

    app.listen(PORT, () => {
      console.log(`API rodando na porta ${PORT}`);
      console.log(`Swagger UI disponível em http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    console.error('Falha ao iniciar o servidor:', error);
    process.exit(1);
  }
}

startServer();