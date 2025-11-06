# NPCore Frontend

A modern, responsive frontend application for the NPCore online coding platform built with React, TypeScript, and Tailwind CSS.

## 🚀 Features

- **Authentication**: Secure login and registration with JWT token management
- **Problem Management**: Browse, view, and solve coding problems
- **Code Editor**: Integrated Monaco Editor with syntax highlighting for multiple languages
- **Submissions**: View submission history with detailed results and test case outcomes
- **User Dashboard**: Track your progress with statistics and recent submissions
- **Admin Panel**: Manage problems and users (Admin only)
- **Responsive Design**: Beautiful UI/UX that works on all devices

## 🛠️ Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Monaco Editor** - Code editor component
- **React Hot Toast** - Toast notifications
- **Lucide React** - Icon library
- **date-fns** - Date formatting

## 📦 Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the frontend directory (optional):
```env
VITE_API_URL=http://localhost:8080/api
```

If not set, the app will use `/api` as the base URL and rely on the Vite proxy configuration.

3. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## 🔧 Configuration

The frontend is configured to proxy API requests to the backend. The proxy is configured in `vite.config.ts`:

```typescript
proxy: {
  '/api': {
    target: 'http://localhost:8080',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api/, '')
  }
}
```

This means requests to `/api/*` will be proxied to `http://localhost:8080/*`.

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── Layout.tsx
│   │   ├── CodeEditor.tsx
│   │   └── LoadingSpinner.tsx
│   ├── context/         # React context providers
│   │   └── AuthContext.tsx
│   ├── pages/           # Page components
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── Home.tsx
│   │   ├── ProblemDetail.tsx
│   │   ├── Submissions.tsx
│   │   ├── Dashboard.tsx
│   │   └── AdminPanel.tsx
│   ├── services/        # API service layer
│   │   └── api.ts
│   ├── types/           # TypeScript type definitions
│   │   └── index.ts
│   ├── App.tsx          # Main app component
│   ├── main.tsx         # Entry point
│   └── index.css        # Global styles
├── index.html
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── vite.config.ts
```

## 🎨 Features Overview

### Authentication
- Login with username and password
- User registration
- JWT token management
- Protected routes
- Role-based access control

### Problem Solving
- Browse all problems with search and filter
- View problem details with constraints and sample test cases
- Code editor with syntax highlighting
- Support for multiple languages (Java, C++, Python, JavaScript)
- Submit solutions

### Submissions
- View all your submissions
- See submission status and results
- Detailed test case results
- Code review

### Dashboard
- Statistics overview
- Total submissions count
- Accepted submissions
- Problems solved
- Acceptance rate
- Recent submissions

### Admin Panel
- Create, update, and delete problems
- Manage users
- Promote users to admin
- View all users

## 🔐 Authentication Flow

1. User registers or logs in
2. Backend returns JWT token
3. Token is stored in localStorage
4. Token is included in all API requests via Axios interceptor
5. On 401 response, user is redirected to login

## 🚦 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🌐 API Integration

The frontend communicates with the backend through the API service layer (`src/services/api.ts`). All API calls are centralized and include:

- Automatic JWT token injection
- Error handling
- Request/response interceptors

## 🎯 Environment Variables

- `VITE_API_URL` - Backend API URL (default: uses proxy)

## 📝 Notes

- Make sure the backend is running on `http://localhost:8080` (or update the proxy configuration)
- The frontend uses JWT tokens stored in localStorage
- Admin routes are protected and only accessible to users with ADMIN role

## 🤝 Contributing

1. Follow the existing code style
2. Use TypeScript for type safety
3. Follow React best practices
4. Ensure responsive design
5. Test all features before submitting

## 📄 License

Same as the main NPCore project.

