// src/app.ts
import 'reflect-metadata'; // <-- Pastikan ini ada di baris pertama
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors'; 
import helmet from 'helmet'; 
import morgan from 'morgan'; 
import authRoutes from './api/routes/auth.routes';
import propertyRoutes from './api/routes/property.routes'; 
import { ApiError } from './utils/errorHandler';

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
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);

// === ERROR HANDLING MIDDLEWARE ===

// Handle 404 - Route not found
app.use((req: Request, res: Response, next: NextFunction) => {
  const error = new Error('Not Found - Route does not exist');
  res.status(404);
  next(error);
});

// Global Error Handler
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
      errors: error.errors.length > 0 ? error.errors : undefined,
    });
  }

  return res.status(500).json({
    success: false,
    message: 'An internal server error occurred.',
    error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
  });
});

export default app;