# QuizShow

QuizShow is a full-stack quiz game monorepo with a NestJS backend and a Next.js frontend. It is designed for real-time multiplayer play with room management, game sessions, user authentication, and live socket events.

## What's included

- `backend/` - NestJS REST + WebSocket backend with MongoDB, JWT auth, and room/game logic
- `frontend/` - Next.js app with React, socket client integration, protected routes, and admin UI
- `shared/` - shared TypeScript types, enums, and utilities used by both frontend and backend

## Features

- User registration and login
- Access + refresh token authentication using cookies
- Room creation and joining
- Real-time game session flow via sockets
- Question/answer management and admin UI
- Docker Compose for running frontend + backend together

## Prerequisites

- Node.js 20+ (recommended)
- npm 10+ or compatible package manager
- Docker and Docker Compose (optional, for containerized development)
- MongoDB connection string for backend

## Setup

### Backend

1. Open `backend/`
2. Copy `.env.example` to `.env`
3. Set required environment variables:
   - `MONGO_DB_URI`
   - `ACCESS_TOKEN_EXPIRATION_MS`
   - `REFRESH_TOKEN_EXPIRATION_MS`
   - `REFRESH_TOKEN_SECRET`
4. Install and start:

```bash
cd backend
npm install
npm run start:dev
```

### Frontend

1. Open `frontend/`
2. Copy `.env.example` to `.env.local`
3. Set frontend API URLs if needed
4. Install and start:

```bash
cd frontend
npm install
npm run dev
```

## Run with Docker

From the repository root:

```bash
docker compose up --build
```

This starts:

- frontend on `localhost:3000`
- backend on `localhost:3001`

## Useful commands

### Backend

- `npm run start:dev` - start backend in watch mode
- `npm run build` - build TypeScript
- `npm run lint` - lint source files

### Frontend

- `npm run dev` - start Next.js development server
- `npm run build` - production build
- `npm run start` - start production server
- `npm run lint` - run ESLint

## Project structure

### Backend

- `src/auth/` - authentication and refresh token handling
- `src/users/` - user management
- `src/rooms/` - room creation and membership
- `src/games/` - game session logic and socket events
- `src/questions/` - quiz questions and answers
- `src/categories/` - question categories
- `src/mongo/` - shared Mongo helpers and DTOs

### Frontend

- `src/components/` - app UI components
- `src/hooks/` - custom React hooks
- `src/socket-events/` - Socket.IO client wrappers
- `src/app/` - Next.js application layout and middleware

## License

MIT
