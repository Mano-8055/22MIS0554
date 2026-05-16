# AFFORDMED - Notification System

Campus Hiring Evaluation — Full Stack Track

## Project Structure

```
AFFMED/
├── notification_app_be/        # Node.js + Express + TypeScript backend
├── notification_app_fe/        # React.js + TypeScript + Material UI frontend
├── notification_app_db/        # PostgreSQL schema
├── notification_system_design.md  # Stages 1–5 design answers
└── README.md
```

## Setup

### 1. Register & Authenticate

Register via the evaluation service to obtain your `CLIENT_ID` and `CLIENT_SECRET`:

```bash
POST http://4.224.186.213/evaluation-service/register
{
  "email": "your@email.com",
  "name": "Your Name",
  "mobileNo": "9999999999",
  "rollNo": "yourRollNo",
  "accessCode": "xgAsNC",
  "github": "your-github-username"
}
```

Then get your access token:

```bash
POST http://4.224.186.213/evaluation-service/auth
{
  "email": "...",
  "name": "...",
  "mobileNo": "...",
  "rollNo": "...",
  "clientId": "...",
  "clientSecret": "..."
}
```

### 2. Backend

```bash
cd notification_app_be
cp .env.example .env
# Fill CLIENT_ID, CLIENT_SECRET, ACCESS_TOKEN in .env

npm install
npm run dev        # http://localhost:5000
```

### 3. Frontend

```bash
cd notification_app_fe
npm install
npm run dev        # http://localhost:3000
```

### 4. Database

Apply the schema to a PostgreSQL instance:

```bash
psql -U <user> -d <database> -f notification_app_db/schema.sql
```

## Features

- **All Notifications tab** — paginated list with type filter and read/unread toggle
- **Priority Inbox tab** — top notifications ranked by type weight (Placement > Result > Event) then recency
- **Mark as read** — per-notification read tracking
- **Logging Middleware** — all backend actions POST logs to the evaluation service
- **In-memory cache** — 60-second TTL cache for notification pages, invalidated every 5 minutes by a cron job
- **Responsive UI** — Material UI, works on mobile and desktop

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js 24, Express 4, TypeScript 5 |
| Frontend | React 18, Vite, TypeScript 5, Material UI v5 |
| Database | PostgreSQL 14 |
| Styling | Material UI only |
