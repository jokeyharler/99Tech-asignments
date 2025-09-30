// User interface for our CRUD operations
export interface User {
  id?: number;
  name: string;
  email: string;
  age: number;
  createdAt?: string;
  updatedAt?: string;
}

// Request/Response types
export interface CreateUserRequest {
  name: string;
  email: string;
  age: number;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  age?: number;
}

export interface UserListResponse {
  users: User[];
  total: number;
  page: number;
  limit: number;
}

// Query parameters for filtering and pagination
export interface UserQueryParams {
  page?: number;
  limit?: number;
  name?: string;
  email?: string;
  minAge?: number;
  maxAge?: number;
  sortBy?: 'name' | 'email' | 'age' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

// API Response wrapper
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Database configuration
export interface DatabaseConfig {
  filename: string;
}
