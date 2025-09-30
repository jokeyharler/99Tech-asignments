import { Router, Request, Response } from 'express';
import { UserService } from '../services/userService';
import { 
  validateCreateUser, 
  validateUpdateUser, 
  validateQueryParams, 
  validateId 
} from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { ApiResponse, UserQueryParams } from '../types';

export class UserRoutes {
  private router: Router;
  private userService: UserService;

  constructor(userService: UserService) {
    this.router = Router();
    this.userService = userService;
    this.setupRoutes();
  }

  private setupRoutes(): void {
    // Create a new user
    this.router.post('/', 
      validateCreateUser,
      asyncHandler(this.createUser.bind(this))
    );

    // Get all users with filtering and pagination
    this.router.get('/', 
      validateQueryParams,
      asyncHandler(this.getUsers.bind(this))
    );

    // Get user by ID
    this.router.get('/:id', 
      validateId,
      asyncHandler(this.getUserById.bind(this))
    );

    // Update user
    this.router.put('/:id', 
      validateId,
      validateUpdateUser,
      asyncHandler(this.updateUser.bind(this))
    );

    // Delete user
    this.router.delete('/:id', 
      validateId,
      asyncHandler(this.deleteUser.bind(this))
    );
  }

  // Create a new user
  private async createUser(req: Request, res: Response): Promise<void> {
    const { name, email, age } = req.body;

    // Check if email already exists
    const emailExists = await this.userService.emailExists(email);
    if (emailExists) {
      res.status(409).json({
        success: false,
        error: 'Email already exists'
      } as ApiResponse);
      return;
    }

    const user = await this.userService.createUser({ name, email, age });
    
    res.status(201).json({
      success: true,
      data: user,
      message: 'User created successfully'
    } as ApiResponse<User>);
  }

  // Get all users with filtering and pagination
  private async getUsers(req: Request, res: Response): Promise<void> {
    const queryParams: UserQueryParams = {
      page: req.query.page ? parseInt(req.query.page as string) : undefined,
      limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
      name: req.query.name as string,
      email: req.query.email as string,
      minAge: req.query.minAge ? parseInt(req.query.minAge as string) : undefined,
      maxAge: req.query.maxAge ? parseInt(req.query.maxAge as string) : undefined,
      sortBy: req.query.sortBy as any,
      sortOrder: req.query.sortOrder as any
    };

    const result = await this.userService.getUsers(queryParams);
    
    res.json({
      success: true,
      data: result
    } as ApiResponse);
  }

  // Get user by ID
  private async getUserById(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id);
    const user = await this.userService.getUserById(id);

    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found'
      } as ApiResponse);
      return;
    }

    res.json({
      success: true,
      data: user
    } as ApiResponse<User>);
  }

  // Update user
  private async updateUser(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id);
    const updateData = req.body;

    // Check if email is being updated and if it already exists
    if (updateData.email) {
      const emailExists = await this.userService.emailExists(updateData.email, id);
      if (emailExists) {
        res.status(409).json({
          success: false,
          error: 'Email already exists'
        } as ApiResponse);
        return;
      }
    }

    const updatedUser = await this.userService.updateUser(id, updateData);

    if (!updatedUser) {
      res.status(404).json({
        success: false,
        error: 'User not found'
      } as ApiResponse);
      return;
    }

    res.json({
      success: true,
      data: updatedUser,
      message: 'User updated successfully'
    } as ApiResponse<User>);
  }

  // Delete user
  private async deleteUser(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id);
    const deleted = await this.userService.deleteUser(id);

    if (!deleted) {
      res.status(404).json({
        success: false,
        error: 'User not found'
      } as ApiResponse);
      return;
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    } as ApiResponse);
  }

  public getRouter(): Router {
    return this.router;
  }
}
