import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './swagger.json';

import apiRouter from './routes/api.routes';
import { socketService } from './sockets/socket.service';
import { errorHandler } from './middleware/error';
import { apiLimiter } from './middleware/rate-limiter';

dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

app.use(helmet());

const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';
app.use(cors({
  origin: corsOrigin,
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  credentials: true,
}));
app.use(express.json());

socketService.init(server);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api', apiLimiter, apiRouter);

app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'OMS API is running',
    docs: `http://localhost:${PORT}/api-docs`
  });
});

app.use((req, res) => {
  res.status(404).json({
    status: 'fail',
    message: `Endpoint ${req.method} ${req.originalUrl} not found`,
  });
});

app.use(errorHandler);

server.listen(PORT, () => {
  console.log(`🚀 Server is listening on http://localhost:${PORT}`);
  console.log(`📖 API Docs available at http://localhost:${PORT}/api-docs`);
});
