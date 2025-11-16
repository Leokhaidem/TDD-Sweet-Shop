# Sweet Shop Management System - Backend

A RESTful API backend for managing a sweet shop inventory, built with Node.js, Express, and MongoDB following Test-Driven Development (TDD) principles.

## Features

- **User Authentication**: JWT-based authentication with registration and login
- **Sweet Management**: Full CRUD operations for sweets
- **Search Functionality**: Search sweets by name, category, or price range
- **Inventory Management**: Purchase and restock operations
- **Role-Based Access Control**: Admin-only endpoints for deletion and restocking
- **Comprehensive Testing**: Full test coverage using Jest and Supertest

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Testing**: Jest, Supertest
- **Password Hashing**: bcrypt

## Project Structure

```
src/
├── config/
│   └── db.js              # MongoDB connection configuration
├── controllers/
│   ├── authController.js  # Authentication logic
│   └── sweetController.js # Sweet management logic
├── middleware/
│   ├── authMiddleware.js  # JWT authentication middleware
│   └── adminMiddleware.js # Admin role verification
├── models/
│   ├── User.js            # User schema
│   └── Sweet.js           # Sweet schema
├── routes/
│   ├── authRoutes.js      # Authentication routes
│   └── sweetRoutes.js     # Sweet management routes
├── tests/
│   ├── auth.test.js       # Authentication tests
│   ├── sweet.test.js      # Sweet management tests
│   └── setup.js           # Test configuration
├── utils/
│   └── generateToken.js   # JWT token generation
├── app.js                 # Express app configuration
└── server.js              # Server entry point
```

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd sweet-shop-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```env
MONGO_URI=mongodb://localhost:27017/sweet-shop
JWT_SECRET=your-secret-key-here-change-in-production
PORT=5000
```

4. Start MongoDB (if running locally):
```bash
# On Windows
mongod

# On macOS/Linux
sudo systemctl start mongod
# or
brew services start mongodb-community
```

## Running the Application

### Development Mode
```bash
npm run dev
```

The server will start on `http://localhost:5000` (or the port specified in your `.env` file).

### Production Mode
```bash
node src/server.js
```

## Running Tests

**Important**: Make sure MongoDB is running before running tests. Tests use a separate test database (`sweet-shop-test`).

Run all tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

**Note**: If you see connection timeout errors, ensure MongoDB is running:
- Check if MongoDB service is running: `mongod` or start the MongoDB service
- For MongoDB Atlas, update the `MONGO_URI` in your `.env` file with your connection string

## API Endpoints

### Authentication

#### Register User
- **POST** `/api/auth/register`
- **Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response**: `{ "token": "jwt-token" }`

#### Login
- **POST** `/api/auth/login`
- **Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response**: `{ "token": "jwt-token" }`

### Sweets Management (Protected - Requires Authentication)

#### Create Sweet
- **POST** `/api/sweets`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
  ```json
  {
    "name": "Chocolate Bar",
    "category": "Chocolate",
    "price": 5.99,
    "quantity": 50
  }
  ```

#### Get All Sweets
- **GET** `/api/sweets`
- **Headers**: `Authorization: Bearer <token>`

#### Get Sweet by ID
- **GET** `/api/sweets/:id`
- **Headers**: `Authorization: Bearer <token>`

#### Search Sweets
- **GET** `/api/sweets/search?name=chocolate&category=Chocolate&minPrice=2&maxPrice=10`
- **Headers**: `Authorization: Bearer <token>`
- **Query Parameters**:
  - `name` (optional): Search by name (case-insensitive)
  - `category` (optional): Filter by category (case-insensitive)
  - `minPrice` (optional): Minimum price
  - `maxPrice` (optional): Maximum price

#### Update Sweet
- **PUT** `/api/sweets/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Body** (all fields optional):
  ```json
  {
    "name": "Updated Name",
    "category": "Updated Category",
    "price": 7.99,
    "quantity": 60
  }
  ```

#### Delete Sweet (Admin Only)
- **DELETE** `/api/sweets/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Requires**: Admin role

#### Purchase Sweet
- **POST** `/api/sweets/:id/purchase`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
  ```json
  {
    "quantity": 5
  }
  ```
- **Note**: If quantity is not provided, defaults to 1

#### Restock Sweet (Admin Only)
- **POST** `/api/sweets/:id/restock`
- **Headers**: `Authorization: Bearer <token>`
- **Requires**: Admin role
- **Body**:
  ```json
  {
    "quantity": 20
  }
  ```

## User Roles

- **user**: Default role for registered users. Can create, view, search, update, and purchase sweets.
- **admin**: Can perform all user actions plus delete sweets and restock inventory.

To create an admin user, you can either:
1. Manually update the user document in MongoDB: `db.users.updateOne({email: "user@example.com"}, {$set: {role: "admin"}})`
2. Register a user and then update via MongoDB shell or Compass

## Testing

The project follows Test-Driven Development (TDD) principles. All endpoints have comprehensive test coverage including:

- Authentication tests (registration, login, validation)
- Sweet CRUD operations
- Search functionality
- Purchase and restock operations
- Authorization and role-based access control
- Error handling

Test files are located in `src/tests/`:
- `auth.test.js`: Authentication endpoint tests
- `sweet.test.js`: Sweet management endpoint tests

## Error Handling

The API returns appropriate HTTP status codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation errors, insufficient stock, etc.)
- `401`: Unauthorized (missing or invalid token)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `500`: Internal Server Error

## Development Workflow

This project follows TDD (Test-Driven Development):
1. **Red**: Write a failing test
2. **Green**: Write the minimum code to make the test pass
3. **Refactor**: Improve the code while keeping tests green

## My AI Usage

### AI Tools Used
- **Cursor AI Assistant**: Used throughout the development process for code generation, debugging, and implementation guidance.

### How AI Was Used
1. **Initial Setup**: Used AI to generate project structure and boilerplate code for Express routes, controllers, and middleware.
2. **Test Generation**: Leveraged AI to create comprehensive test suites following TDD principles, including edge cases and error scenarios.
3. **Code Implementation**: Used AI assistance for implementing authentication middleware, admin middleware, and sweet management controllers.
4. **Debugging**: Utilized AI to identify and fix issues in route ordering, database connections, and test setup.
5. **Documentation**: AI helped structure the README and API documentation.

### Reflection on AI Impact
AI significantly accelerated the development process by:
- Generating boilerplate code quickly, allowing focus on business logic
- Suggesting best practices for Express route organization and middleware patterns
- Helping identify potential issues early (like route parameter conflicts)
- Assisting with comprehensive test case generation

However, I ensured:
- All code was reviewed and understood before committing
- Tests were run and verified to work correctly
- Code follows project conventions and best practices
- Manual verification of all functionality

The AI acted as a pair programming partner, helping with implementation while I maintained control over architecture decisions and code quality.

## License

ISC

## Author

Built as part of a TDD Kata exercise.

