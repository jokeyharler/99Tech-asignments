# ExpressJS CRUD Backend Server

A complete RESTful API backend server built with ExpressJS and TypeScript, featuring full CRUD operations for user management with SQLite database integration.

## Features

- ✅ **Full CRUD Operations**: Create, Read, Update, Delete users
- ✅ **TypeScript**: Fully typed codebase for better development experience
- ✅ **SQLite Database**: Lightweight, file-based database for data persistence
- ✅ **Input Validation**: Comprehensive request validation using express-validator
- ✅ **Error Handling**: Centralized error handling with proper HTTP status codes
- ✅ **Filtering & Pagination**: Advanced query capabilities for listing users
- ✅ **Security**: Helmet.js for security headers, CORS support
- ✅ **Logging**: Morgan for HTTP request logging
- ✅ **API Documentation**: Built-in API documentation endpoint

## Project Structure

```
src/problem5/
├── src/
│   ├── database/
│   │   └── connection.ts          # Database connection and initialization
│   ├── middleware/
│   │   ├── errorHandler.ts        # Error handling middleware
│   │   └── validation.ts          # Input validation middleware
│   ├── routes/
│   │   ├── index.ts               # Main routes configuration
│   │   └── userRoutes.ts          # User CRUD routes
│   ├── services/
│   │   └── userService.ts         # Business logic layer
│   ├── types/
│   │   └── index.ts               # TypeScript type definitions
│   └── server.ts                  # Main server file
├── package.json                   # Dependencies and scripts
├── tsconfig.json                  # TypeScript configuration
└── README.md                      # This file
```

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager

## Installation

1. **Navigate to the project directory:**
   ```bash
   cd src/problem5
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Build the TypeScript code:**
   ```bash
   npm run build
   ```

## Running the Application

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3000` by default.

## API Endpoints

### Base URL
```
http://localhost:3000/api
```

### Health Check
- **GET** `/api/health` - Server health status

### API Documentation
- **GET** `/api` - Complete API documentation

### User Management

#### 1. Create User
- **POST** `/api/users`
- **Body:**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "age": 30
  }
  ```

#### 2. List Users (with filtering and pagination)
- **GET** `/api/users`
- **Query Parameters:**
  - `page` - Page number (default: 1)
  - `limit` - Items per page (default: 10, max: 100)
  - `name` - Filter by name (partial match)
  - `email` - Filter by email (partial match)
  - `minAge` - Minimum age filter
  - `maxAge` - Maximum age filter
  - `sortBy` - Sort by field (name, email, age, createdAt)
  - `sortOrder` - Sort order (asc, desc)

**Example:**
```
GET /api/users?page=1&limit=5&minAge=18&sortBy=name&sortOrder=asc
```

#### 3. Get User by ID
- **GET** `/api/users/:id`

#### 4. Update User
- **PUT** `/api/users/:id`
- **Body:** (all fields optional)
  ```json
  {
    "name": "John Smith",
    "email": "johnsmith@example.com",
    "age": 31
  }
  ```

#### 5. Delete User
- **DELETE** `/api/users/:id`

## Example API Usage

### Create a new user
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "age": 25
  }'
```

### Get all users with pagination
```bash
curl "http://localhost:3000/api/users?page=1&limit=10"
```

### Get user by ID
```bash
curl http://localhost:3000/api/users/1
```

### Update user
```bash
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Smith",
    "age": 26
  }'
```

### Delete user
```bash
curl -X DELETE http://localhost:3000/api/users/1
```

## Response Format

All API responses follow this format:

```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message",
  "error": "Error message if success is false"
}
```

### Success Response Example
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "age": 30,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "User created successfully"
}
```

### Error Response Example
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ]
}
```

## Database

The application uses SQLite database with the following schema:

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  age INTEGER NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

The database file (`database.sqlite`) will be created automatically when you first run the application.

## Environment Variables

You can configure the application using environment variables:

- `PORT` - Server port (default: 3000)
- `CORS_ORIGIN` - CORS origin (default: *)
- `NODE_ENV` - Environment (development/production)

## Error Handling

The application includes comprehensive error handling:

- **400 Bad Request** - Validation errors, invalid input
- **404 Not Found** - Resource not found
- **409 Conflict** - Duplicate email addresses
- **500 Internal Server Error** - Server errors

## Validation Rules

### User Creation/Update
- **name**: 2-50 characters, required for creation
- **email**: Valid email format, unique, required for creation
- **age**: Integer between 1-120, required for creation

### Query Parameters
- **page**: Positive integer
- **limit**: Integer between 1-100
- **minAge/maxAge**: Integer between 1-120
- **sortBy**: One of (name, email, age, createdAt)
- **sortOrder**: One of (asc, desc)

## Development

### Available Scripts
- `npm run dev` - Start development server with auto-reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests (if implemented)

### Adding New Features
1. Add new types in `src/types/index.ts`
2. Create service methods in `src/services/userService.ts`
3. Add routes in `src/routes/userRoutes.ts`
4. Update validation in `src/middleware/validation.ts`

## Testing the API

You can test the API using:
- **curl** (command line)
- **Postman** (GUI)
- **Thunder Client** (VS Code extension)
- **Any HTTP client**

## Troubleshooting

### Common Issues

1. **Port already in use**
   - Change the PORT environment variable
   - Kill the process using the port

2. **Database errors**
   - Ensure write permissions in the project directory
   - Delete `database.sqlite` to reset the database

3. **TypeScript compilation errors**
   - Run `npm run build` to see detailed error messages
   - Check TypeScript configuration in `tsconfig.json`

## License

MIT License - feel free to use this project for learning and development purposes.
