import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import productRoutes from './routes/productRoutes';
import orderRoutes from './routes/orderRoutes';
import { swaggerDocument } from './docs/swagger';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api-docs.json', (_req, res) => {
  res.json(swaggerDocument);
});

app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, {
    customSiteTitle: 'Quitanda API — Swagger',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
    },
  })
);

app.use('/products', productRoutes);
app.use('/orders', orderRoutes);

export default app;