// src/app.ts

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors'; 
import helmet from 'helmet'; 
import morgan from 'morgan'; 
import authRoutes from './api/routes/auth.routes';

const app = express();

// === MIDDLEWARE ===
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// === ROUTES ===
app.get('/', (req: Request, res: Response) => {
  res.status(200).json({ message: 'API is running smoothly!' });
});
// Auth routes
app.use('/api/auth', authRoutes);


// === ERROR HANDLING MIDDLEWARE ===

// Handle 404 - Route not found
app.use((req: Request, res: Response, next: NextFunction) => {
  const error = new Error('Not Found - Route does not exist');
  res.status(404);
  next(error);
});

// General error handler
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  res.json({
    message: error.message,
    stack: process.env.NODE_ENV === 'production' ? 'development' : error.stack,
  });
});

export default app;