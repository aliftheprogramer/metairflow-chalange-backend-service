// src/app.ts
import 'reflect-metadata'; 
import express, { Request, Response, NextFunction } from 'express';
import cors, { CorsOptions } from 'cors'; 
import helmet from 'helmet'; 
import morgan from 'morgan'; 
import authRoutes from './api/features/auth/auth.routes';
import ownerRoutes from './api/features/role/owner/owner.route'; 
import adminRoutes from './api/features/role/admin/admin.routes'; 
import profileRoutes from './api/features/profile/profile.routes'; 
import { ApiError } from './api/core/utils/errorHandler';
import { ApiResponse } from './api/core/utils/apiResponse';
import tenantRoutes from './api/features/role/tenant/tenant.routes';
import guestPropertyRoutes from './api/features/role/guest/property.routes';

const app = express();

// === MIDDLEWARE ===
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const corsOptions: CorsOptions = {
  origin: true, 
  methods: ['GET','HEAD','PUT','PATCH','POST','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization','X-Requested-With'],
  exposedHeaders: ['Content-Length','X-Request-Id'],
  credentials: false,
  maxAge: 86400,
  optionsSuccessStatus: 204,
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(helmet());
app.use(morgan('dev'));

// === ROUTES ===
app.use('/api/auth', authRoutes);
app.use('/api/properties', guestPropertyRoutes); 
app.use('/api/owner', ownerRoutes);
app.use('/api/admin', adminRoutes); 
app.use('/api/tenant', tenantRoutes); 
app.use('/api/profile', profileRoutes); 

// === ERROR HANDLING MIDDLEWARE ===
app.use((req: Request, res: Response, next: NextFunction) => {
  next(new ApiError(404, 'Route not found'));
});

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
      console.error('UNHANDLED ERROR:', err);
    }

    const response = new ApiResponse(statusCode, null, message);
    if (errors.length > 0) {
      (response as any).errors = errors;
    }
    delete (response as any).success;

    res.status(statusCode).json(response);
  }
);

export default app;