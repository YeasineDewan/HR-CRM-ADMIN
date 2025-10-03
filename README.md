# MERN HR+CRM Web Application

A full-stack HR and CRM management system built with the MERN stack (MongoDB, Express.js, React, Node.js) and modern UI components.

## Features

- **HR Management**: Employee management, leave requests, attendance tracking
- **CRM System**: Contact management, lead tracking, deal pipeline
- **Task Management**: Create and track tasks across teams
- **Notes System**: Collaborative note-taking
- **Activity Tracking**: Monitor system activities and user actions
- **Role-based Access**: Admin, HR, Sales, and Employee roles
- **Modern UI**: Built with HeroUI and Tailwind CSS
- **Real-time Updates**: Socket.io integration
- **Authentication**: JWT-based auth with MFA support

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- HeroUI component library
- Tailwind CSS for styling
- Redux Toolkit for state management
- React Router for navigation
- React Hook Form for form handling

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT authentication
- Redis for caching
- Socket.io for real-time features
- Winston for logging

## Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB
- Redis (optional)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd "MERN HR+CRM WEB APP by yds"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   # Copy server environment file
   cp server/.env.example server/.env
   
   # Edit server/.env with your configuration
   ```

4. **Start the development servers**
   ```bash
   # Start both client and server
   npm run dev
   
   # Or start individually
   npm run dev:client  # Client on http://localhost:5173
   npm run dev:server  # Server on http://localhost:5000
   ```

5. **Seed the database (optional)**
   ```bash
   npm run seed
   ```

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── layouts/       # Layout components
│   │   ├── store/         # Redux store and API
│   │   └── lib/           # Utilities
│   └── package.json
├── server/                 # Express backend
│   ├── src/
│   │   ├── controllers/   # Route controllers
│   │   ├── models/        # MongoDB models
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Custom middleware
│   │   └── utils/         # Utilities
│   └── package.json
└── package.json           # Root package.json
```

## Available Scripts

- `npm run dev` - Start both client and server in development mode
- `npm run build` - Build both client and server for production
- `npm run start` - Start the production server
- `npm run seed` - Seed the database with sample data
- `npm run lint` - Run ESLint

## Demo Credentials

When you start the application, you can use these demo credentials:

- **Admin**: admin@local / Admin123!
- **Employee**: employee@local / Employee123!

## Environment Variables

See `server/.env.example` for all available environment variables.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is licensed under the MIT License.

