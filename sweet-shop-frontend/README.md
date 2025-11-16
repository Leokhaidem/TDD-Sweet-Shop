# Sweet Shop Management System - Frontend

A modern React frontend application for managing a sweet shop inventory, built with React, Zustand, and shadcn/ui.

## Features

- **User Authentication**: Login and registration with JWT token stored in HTTP-only cookies
- **Sweet Management Dashboard**: View all available sweets with search and filter capabilities
- **Purchase Functionality**: Purchase sweets with automatic quantity updates
- **Admin Features**: 
  - Add new sweets
  - Edit existing sweets
  - Delete sweets
  - Restock inventory
- **Responsive Design**: Beautiful, modern UI that works on all devices
- **Role-Based Access Control**: Conditional rendering for admin vs regular users

## Tech Stack

- **React 19**: Modern React with hooks
- **Vite**: Fast build tool and dev server
- **React Router**: Client-side routing
- **Zustand**: Lightweight state management
- **shadcn/ui**: Beautiful, accessible UI components
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: HTTP client for API requests
- **Lucide React**: Icon library

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Backend API running on `http://localhost:5000`

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the Application

1. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

2. Make sure the backend API is running on `http://localhost:5000`

## Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn/ui components
│   ├── Login.jsx        # Login page
│   ├── Register.jsx     # Registration page
│   ├── Dashboard.jsx    # Main dashboard with sweets list
│   ├── Navbar.jsx       # Navigation bar
│   ├── AddSweetDialog.jsx    # Dialog for adding sweets (Admin)
│   ├── EditSweetDialog.jsx   # Dialog for editing sweets (Admin)
│   ├── RestockDialog.jsx     # Dialog for restocking (Admin)
│   └── ProtectedRoute.jsx    # Route protection component
├── services/
│   ├── api.js           # Axios instance configuration
│   ├── authService.js   # Authentication API calls
│   └── sweetService.js  # Sweet management API calls
├── store/
│   └── authStore.js     # Zustand store for authentication state
├── lib/
│   └── utils.js         # Utility functions
├── App.jsx              # Main app component with routing
└── main.jsx             # Application entry point
```

## Features in Detail

### Authentication
- JWT tokens are stored in HTTP-only cookies for security
- User state is persisted in localStorage using Zustand
- Protected routes redirect to login if not authenticated

### Dashboard
- Displays all sweets in a responsive grid
- Search by name, category, or price range
- Purchase button is disabled when quantity is 0
- Real-time updates after purchases

### Admin Features
- Only visible to users with `role: "admin"`
- Add new sweets with name, category, price, and quantity
- Edit existing sweet details
- Delete sweets (with confirmation)
- Restock inventory by adding quantity

## API Integration

The frontend communicates with the backend API at `/api` endpoints:
- `/api/auth/register` - User registration
- `/api/auth/login` - User login
- `/api/auth/logout` - User logout
- `/api/sweets` - Get all sweets, create sweet
- `/api/sweets/search` - Search sweets
- `/api/sweets/:id` - Get, update, delete sweet
- `/api/sweets/:id/purchase` - Purchase sweet
- `/api/sweets/:id/restock` - Restock sweet (Admin only)

All API requests include credentials (cookies) automatically via axios configuration.

## Environment Variables

The frontend uses Vite's proxy configuration in `vite.config.js` to forward API requests to the backend. If you need to change the backend URL, update the proxy target in `vite.config.js`.

## Testing

The project follows Test-Driven Development (TDD) principles with comprehensive test coverage.

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with UI
npm run test:ui

# Run tests with coverage report
npm run test:coverage
```

### Test Structure

Tests are organized in the `src/tests/` directory:
- **Services**: Unit tests for API service functions
- **Store**: Tests for Zustand state management
- **Components**: Component tests using React Testing Library

### Test Coverage

- ✅ Authentication services (register, login, logout)
- ✅ Sweet management services (CRUD, search, purchase, restock)
- ✅ Auth store (user state, authentication, admin role)
- ✅ Login and Register components
- ✅ Dashboard component with admin/user conditional rendering
- ✅ Protected routes

See `src/tests/README.md` for detailed test documentation.

## Notes

- The application uses conditional rendering to show/hide admin features based on user role
- All API calls handle errors gracefully with user-friendly error messages
- The UI is fully responsive and works on mobile, tablet, and desktop devices
- Tests follow TDD principles: Red-Green-Refactor cycle
