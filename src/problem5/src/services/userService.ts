import { DatabaseConnection } from '../database/connection';
import { User, CreateUserRequest, UpdateUserRequest, UserQueryParams, UserListResponse } from '../types';

export class UserService {
  private db: DatabaseConnection;

  constructor(db: DatabaseConnection) {
    this.db = db;
  }

  // Create a new user
  public async createUser(userData: CreateUserRequest): Promise<User> {
    return new Promise((resolve, reject) => {
      const { name, email, age } = userData;
      
      this.db.getDatabase().run(
        'INSERT INTO users (name, email, age) VALUES (?, ?, ?)',
        [name, email, age],
        function(err) {
          if (err) {
            reject(err);
          } else {
            // Get the created user
            this.db.get(
              'SELECT * FROM users WHERE id = ?',
              [this.lastID],
              (err, row) => {
                if (err) {
                  reject(err);
                } else {
                  resolve(row as User);
                }
              }
            );
          }
        }
      );
    });
  }

  // Get all users with filtering and pagination
  public async getUsers(queryParams: UserQueryParams = {}): Promise<UserListResponse> {
    const {
      page = 1,
      limit = 10,
      name,
      email,
      minAge,
      maxAge,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = queryParams;

    const offset = (page - 1) * limit;
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];

    // Build WHERE clause based on filters
    if (name) {
      whereClause += ' AND name LIKE ?';
      params.push(`%${name}%`);
    }
    if (email) {
      whereClause += ' AND email LIKE ?';
      params.push(`%${email}%`);
    }
    if (minAge !== undefined) {
      whereClause += ' AND age >= ?';
      params.push(minAge);
    }
    if (maxAge !== undefined) {
      whereClause += ' AND age <= ?';
      params.push(maxAge);
    }

    return new Promise((resolve, reject) => {
      // Get total count
      this.db.getDatabase().get(
        `SELECT COUNT(*) as total FROM users ${whereClause}`,
        params,
        (err, countRow) => {
          if (err) {
            reject(err);
            return;
          }

          const total = (countRow as any).total;

          // Get users with pagination
          this.db.getDatabase().all(
            `SELECT * FROM users ${whereClause} ORDER BY ${sortBy} ${sortOrder.toUpperCase()} LIMIT ? OFFSET ?`,
            [...params, limit, offset],
            (err, rows) => {
              if (err) {
                reject(err);
              } else {
                resolve({
                  users: rows as User[],
                  total,
                  page,
                  limit
                });
              }
            }
          );
        }
      );
    });
  }

  // Get user by ID
  public async getUserById(id: number): Promise<User | null> {
    return new Promise((resolve, reject) => {
      this.db.getDatabase().get(
        'SELECT * FROM users WHERE id = ?',
        [id],
        (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row as User || null);
          }
        }
      );
    });
  }

  // Update user
  public async updateUser(id: number, userData: UpdateUserRequest): Promise<User | null> {
    const fields: string[] = [];
    const values: any[] = [];

    // Build dynamic update query
    if (userData.name !== undefined) {
      fields.push('name = ?');
      values.push(userData.name);
    }
    if (userData.email !== undefined) {
      fields.push('email = ?');
      values.push(userData.email);
    }
    if (userData.age !== undefined) {
      fields.push('age = ?');
      values.push(userData.age);
    }

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    fields.push('updatedAt = CURRENT_TIMESTAMP');
    values.push(id);

    return new Promise((resolve, reject) => {
      this.db.getDatabase().run(
        `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
        values,
        function(err) {
          if (err) {
            reject(err);
          } else if (this.changes === 0) {
            resolve(null); // User not found
          } else {
            // Get updated user
            this.db.get(
              'SELECT * FROM users WHERE id = ?',
              [id],
              (err, row) => {
                if (err) {
                  reject(err);
                } else {
                  resolve(row as User);
                }
              }
            );
          }
        }
      );
    });
  }

  // Delete user
  public async deleteUser(id: number): Promise<boolean> {
    return new Promise((resolve, reject) => {
      this.db.getDatabase().run(
        'DELETE FROM users WHERE id = ?',
        [id],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve(this.changes > 0);
          }
        }
      );
    });
  }

  // Check if email exists
  public async emailExists(email: string, excludeId?: number): Promise<boolean> {
    return new Promise((resolve, reject) => {
      let query = 'SELECT COUNT(*) as count FROM users WHERE email = ?';
      const params: any[] = [email];

      if (excludeId) {
        query += ' AND id != ?';
        params.push(excludeId);
      }

      this.db.getDatabase().get(query, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve((row as any).count > 0);
        }
      });
    });
  }
}
