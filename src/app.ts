// src/app.ts
import 'reflect-metadata'; // <-- Pastikan ini ada di baris pertama
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors'; 
import helmet from 'helmet'; 
import morgan from 'morgan'; 
import authRoutes from './api/features/auth/auth.routes';
import ownerPropertyRoutes from './api/features/role/owner/property/property.routes'; 
import adminPropertyRoutes from './api/features/role/admin/property/property.routes';
import { ApiError } from './api/core/utils/errorHandler';
import { ApiResponse } from './api/core/utils/apiResponse';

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
app.use('/api/owner', ownerPropertyRoutes);
app.use('/api/admin', adminPropertyRoutes);

// === ERROR HANDLING MIDDLEWARE ===

// Handle 404 - Route not found
app.use((req: Request, res: Response, next: NextFunction) => {
  next(new ApiError(404, 'Route not found'));
});

// Global Error Handler
app.use(
  (err: Error, req: Request, res: Response, next: NextFunction) => {
    let statusCode = 500;
    let message = 'An internal server error occurred.';
    let errors: any[] = [];

    if (err instanceof ApiError) {
      statusCode = err.statusCode;
      message = err.message;
      errors = err.errors;
    } else {
      // Untuk error yang tidak terduga, log error-nya untuk debugging
      console.error('UNHANDLED ERROR:', err);
    }

    const response = new ApiResponse(statusCode, null, message);
    if (errors.length > 0) {
      (response as any).errors = errors;
    }
    
    // Hapus properti 'success' jika tidak diperlukan dalam respons error
    delete (response as any).success;


    res.status(statusCode).json(response);
  }
);

export default app;