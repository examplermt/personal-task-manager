# Personal Task Manager with Reminders

A full-stack task manager with JWT authentication, MongoDB persistence, reminders, recurring tasks, analytics, charts, calendar view, drag-and-drop organization, WebSocket updates, PWA support, browser notifications, optional email reminders, and AI-style priority suggestions.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Axios, Context API, Recharts, Socket.IO client, Framer Motion, React Hot Toast, dnd-kit
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, Joi validation, Socket.IO, Nodemailer, node-cron

## Setup

1. Install root tooling and app dependencies:

```bash
npm install
npm run install:all
```

2. Create environment files:

```bash
copy server\.env.example server\.env
copy client\.env.example client\.env
```

3. Start MongoDB locally, use Docker, or set `MONGO_URI` to MongoDB Atlas.

```bash
docker compose up -d mongo
```

4. Seed dummy data:

```bash
npm run seed
```

5. Run both apps:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## Demo Login

- Email: `demo@example.com`
- Password: `Password123!`

## Notes

- Browser notifications require permission from the browser.
- Email reminders are optional. Set SMTP values in `server/.env` to enable them.
- The reminder scheduler runs every minute and emits real-time reminder events to connected clients.
- PWA support includes a manifest and service worker for offline app shell caching.
