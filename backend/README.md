# Quiz Show - backend

This is the NestJS backend for the Quiz Show app.
It provides REST and WebSocket APIs, authentication, room management, and game session logic.

## Prerequisites

- Node.js 20+ installed
- npm available
- A MongoDB URI for the database

## Setup

```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env` with your MongoDB connection and secret values.

## Run locally

```bash
npm run start:dev
```

The backend listens on port `3001` by default when run in development.

## Scripts

- `npm run start:dev` - start NestJS in watch mode
- `npm run start` - run the app in production mode
- `npm run build` - compile TypeScript to JavaScript
- `npm run lint` - run ESLint

## Required environment variables

- `MONGO_DB_URI`
- `ACCESS_TOKEN_EXPIRATION_MS`
- `REFRESH_TOKEN_EXPIRATION_MS`
- `REFRESH_TOKEN_SECRET`

## Notes

- Authentication uses cookie-based JWT access and refresh tokens.
- The backend includes MongoDB schemas under `src/*/schemas` and shared helpers in `src/mongo`.
- If you use `docker compose`, the backend is exposed on port `3001`.
