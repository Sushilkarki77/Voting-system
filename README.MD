# Feature Voting System - Backend API

A Node.js Express backend for a feature voting system where users can post feature requests and upvote others' features.

## Features

- 🔐 **User Authentication** (JWT-based)
- 📝 **Feature Management** (Create, Read, Update votes)
- 👍 **Voting System** (Upvote/Remove vote)
- 💾 **JSON File Database** (Local storage)
- 🛡️ **Input Validation & Error Handling**
- 🔒 **Protected Routes**

## Quick Start

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd feature-voting-backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start the server
npm run dev
```

### Environment Variables

Create a `.env` file with:

```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1234567890",
    "username": "john_doe",
    "email": "john@example.com"
  }
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1234567890",
    "username": "john_doe",
    "email": "john@example.com"
  }
}
```

#### Verify Token
```http
GET /api/auth/verify
Authorization: Bearer <your-jwt-token>
```

### Feature Endpoints

#### Get All Features
```http
GET /api/features
```

**Response:**
```json
{
  "message": "Features retrieved successfully",
  "features": [
    {
      "id": 1,
      "title": "Dark Mode Support",
      "description": "Add dark theme option",
      "authorId": "1234567890",
      "authorUsername": "john_doe",
      "votes": 5,
      "voters": ["user1", "user2"],
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

#### Create Feature (Protected)
```http
POST /api/features
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "title": "Mobile App Support",
  "description": "Create native mobile applications"
}
```

#### Vote on Feature (Protected)
```http
POST /api/features/:id/vote
Authorization: Bearer <your-jwt-token>
```

**Response:**
```json
{
  "message": "Vote added successfully",
  "feature": {
    "id": 1,
    "title": "Dark Mode Support",
    "votes": 6,
    "hasVoted": true
  },
  "hasVoted": true
}
```

#### Get Single Feature
```http
GET /api/features/:id
```

### Health Check

```http
GET /api/health
```

## Database Structure

The system uses JSON files for data storage:

### `data/users.json`
```json
[
  {
    "id": "1234567890",
    "username": "john_doe",
    "email": "john@example.com",
    "password": "$2a$10$hashed_password",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
]
```

### `data/features.json`
```json
[
  {
    "id": 1,
    "title": "Dark Mode Support",
    "description": "Add dark theme option",
    "authorId": "1234567890",
    "authorUsername": "john_doe",
    "votes": 5,
    "voters": ["user1", "user2"],
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
]
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "error": "Description of the error"
}
```

Common HTTP status codes:
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (token expired)
- `404` - Not Found
- `500` - Internal Server Error

## Security Features

- 🔒 **Password Hashing** with bcryptjs
- 🎫 **JWT Authentication** with expiration
- 🛡️ **Input Validation** on all endpoints
- 🚫 **Duplicate Prevention** (features, users)
- ✅ **Protected Routes** for sensitive operations

## Testing the API

### Using cURL

```bash
# Register a user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get features
curl http://localhost:3000/api/features

# Create feature (replace TOKEN with actual JWT)
curl -X POST http://localhost:3000/api/features \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"New Feature","description":"Feature description"}'

# Vote on feature
curl -X POST http://localhost:3000/api/features/1/vote \
  -H "Authorization: Bearer TOKEN"
```

## Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon

## Future Enhancements

- [ ] Database migration to PostgreSQL/MongoDB
- [ ] Rate limiting
- [ ] Feature categories/tags
- [ ] User roles and permissions
- [ ] Feature comments system
- [ ] Email notifications
- [ ] API documentation with Swagger

## License

MIT License





# Feature Voting System - Frontend

A modern React frontend built with Vite for the Feature Voting System.

## Features

- 🔐 **User Authentication** (Login/Register)
- 🏠 **Dashboard** with feature listing
- 👍 **Voting System** (upvote/remove vote)
- ➕ **Create Features** 
- 📱 **Responsive Design**
- 🔄 **Real-time Updates**
- 🚀 **Fast Development** with Vite

## Tech Stack

- **React 18** - Modern React with hooks
- **Vite** - Fast build tool and dev server
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API calls
- **Core CSS** - Custom styling without frameworks
- **ESLint** - Code linting

## Quick Start

### Prerequisites

1. **Node.js 14+** - Install from [nodejs.org](https://nodejs.org)
2. **Backend API** - Make sure the Node.js backend is running on `http://localhost:3000`

### Installation

```bash
# 1. Extract the project files
# 2. Navigate to project directory
cd feature-voting-frontend

# 3. Install dependencies
npm install

# 4. Start development server
npm run dev
```

The application will open automatically at `http://localhost:3001`

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── AuthGuard.jsx   # Redirect authenticated users from login
│   ├── FeatureForm.jsx # Feature creation form
│   ├── Header.jsx      # App header with user info
│   └── ProtectedRoute.jsx # Route protection
├── context/            # React context providers
│   └── AuthContext.jsx # Authentication state management
├── pages/              # Page components
│   ├── Dashboard.jsx   # Main dashboard page
│   └── Login.jsx       # Login/Register page
├── App.jsx             # Main app component
├── App.css             # App-specific styles
├── index.css           # Global styles
└── main.jsx            # App entry point
```

## API Integration

The frontend connects to the backend API at `http://localhost:3000/api`:

- **Authentication**: JWT-based login/register
- **Features**: CRUD operations for features
- **Voting**: Toggle voting on features

### API Configuration

API base URL can be modified in `src/context/AuthContext.jsx`:

```javascript
const API_BASE_URL = 'http://localhost:3000/api'
```

## Authentication Flow

1. **Login/Register**: User authenticates via `/login` page
2. **Token Storage**: JWT token stored in localStorage
3. **Auto-redirect**: Authenticated users redirect to dashboard
4. **Protected Routes**: Dashboard requires authentication
5. **Auto-logout**: Invalid tokens trigger automatic logout

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Features Overview

### Dashboard
- View all feature requests sorted by votes
- Create new feature requests
- Vote/unvote on features
- Real-time vote count updates

### Authentication
- Email/password login
- User registration with username
- Persistent login sessions
- Secure logout

### Responsive Design
- Mobile-first approach
- Tablet and desktop optimized
- Touch-friendly vote buttons
- Readable typography

## Styling

The application uses core CSS with modern features:

- **CSS Grid & Flexbox** for layouts
- **CSS Custom Properties** for theming
- **CSS Animations** for interactions
- **Media Queries** for responsiveness

## Error Handling

- Form validation with user feedback
- API error display with dismiss option
- Loading states for better UX
- Graceful fallbacks for empty states

## Development Tips

1. **Hot Reload**: Vite provides instant hot module replacement
2. **React DevTools**: Install browser extension for debugging
3. **API Testing**: Use browser network tab to monitor API calls
4. **Responsive Testing**: Use browser dev tools device simulation

## Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

The built files will be in the `dist` directory.

## Troubleshooting

### Common Issues

1. **API Connection Failed**
   - Ensure backend is running on port 3000
   - Check CORS configuration in backend
   - Verify API_BASE_URL in AuthContext

2. **Login Not Working**
   - Check browser console for errors
   - Verify backend user registration
   - Clear localStorage and try again

3. **Voting Not Updating**
   - Check authentication token validity
   - Verify user permissions in backend
   - Refresh the page to sync state

### Browser Compatibility

- Chrome 88+
- Firefox 85+
- Safari 14+
- Edge 88+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details