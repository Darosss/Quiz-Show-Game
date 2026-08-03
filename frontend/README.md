# Quiz Show - frontend

This is the Next.js frontend for the Quiz Show app.
It connects to the backend API and uses socket events for real-time game flow.

## Prerequisites

- Node.js 20+ installed
- npm available
- Backend running locally or accessible via configured API URL

## Setup

```bash
cd frontend
npm install
cp .env.example .env.local
Update `frontend/.env.local` with your backend API URL and other frontend-specific values.
```

Then start the app:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Scripts

- `npm run dev` - start development server
- `npm run build` - build production assets
- `npm run start` - start production server after build
- `npm run lint` - run ESLint

## Notes

- The frontend uses `src/middleware.ts` for route protection via cookies.
- If you use `docker compose`, the frontend is exposed on port `3000`.
