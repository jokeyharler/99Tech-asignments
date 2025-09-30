import { Router, Request, Response } from 'express';
import { UserRoutes } from './userRoutes';
import { UserService } from '../services/userService';
import { ApiResponse } from '../types';

export class Routes {
  private router: Router;
  private userRoutes: UserRoutes;

  constructor(userService: UserService) {
    this.router = Router();
    this.userRoutes = new UserRoutes(userService);
    this.setupRoutes();
  }

  private setupRoutes(): void {
    // Health check endpoint
    this.router.get('/health', (req: Request, res: Response) => {
      res.json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
      } as ApiResponse);
    });

    // API documentation endpoint
    this.router.get('/', (req: Request, res: Response) => {
      res.json({
        success: true,
        message: 'ExpressJS CRUD API',
        version: '1.0.0',
        endpoints: {
          health: 'GET /api/health',
          users: {
            create: 'POST /api/users',
            list: 'GET /api/users',
            get: 'GET /api/users/:id',
            update: 'PUT /api/users/:id',
            delete: 'DELETE /api/users/:id'
          }
        },
        documentation: {
          filters: {
            name: 'Filter by name (partial match)',
            email: 'Filter by email (partial match)',
            minAge: 'Minimum age filter',
            maxAge: 'Maximum age filter'
          },
          pagination: {
            page: 'Page number (default: 1)',
            limit: 'Items per page (default: 10, max: 100)'
          },
          sorting: {
            sortBy: 'Sort by field (name, email, age, createdAt)',
            sortOrder: 'Sort order (asc, desc)'
          }
        }
      } as ApiResponse);
    });

    // Mount user routes
    this.router.use('/users', this.userRoutes.getRouter());
  }

  public getRouter(): Router {
    return this.router;
  }
}
