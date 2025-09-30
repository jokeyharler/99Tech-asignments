import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';

// Global error handler middleware
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', err);

  // Handle specific error types
  if (err.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      error: 'Validation Error',
      message: err.message
    } as ApiResponse);
    return;
  }

  if (err.message.includes('UNIQUE constraint failed')) {
    res.status(409).json({
      success: false,
      error: 'Conflict',
      message: 'Email already exists'
    } as ApiResponse);
    return;
  }

  if (err.message.includes('SQLITE_CONSTRAINT')) {
    res.status(400).json({
      success: false,
      error: 'Database Constraint Error',
      message: 'Invalid data provided'
    } as ApiResponse);
    return;
  }

  // Default error response
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'production' 
      ? 'Something went wrong' 
      : err.message
  } as ApiResponse);
};

// 404 handler for undefined routes
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} not found`
  } as ApiResponse);
};

// Async error wrapper
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
