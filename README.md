# PIA LMS

PIA LMS is a full-stack Learning Management System built with a React and TypeScript frontend and an Express and MySQL backend. The application is designed to support core LMS features such as authentication, user management, course management, dashboard views, certificates, and notifications.

## Features

- User authentication and role-based access
- Dashboard overview for administrators and learners
- Course management APIs and UI
- User and profile management
- Certificate generation and access
- Notifications and activity handling
- Swagger-based API documentation

## Tech Stack

### Frontend
- React 19
- TypeScript
- Vite
- React Router DOM
- Tailwind CSS
- TanStack Query
- Zod and React Hook Form

### Backend
- Node.js
- Express
- MySQL
- JWT authentication
- CORS and rate limiting
- Multer for file uploads
- Swagger UI for API docs

## Project Structure

```text
client/          # Vite + React frontend
server/          # Express API and database setup
```

## Prerequisites

Make sure the following are installed on your machine:

- Node.js 18 or newer
- npm
- MySQL Server
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd PIA-LMS
```

### 2. Set up the database

Create a MySQL database named `pia_elms` (or update the database name in the server environment file if you prefer a different name).

### 3. Configure the backend environment

Update the environment variables in [server/.env](server/.env) if needed.

Key variables include:

- `PORT`
- `HOST`
- `JWT_SECRET`
- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `CORS_ORIGIN`

### 4. Install dependencies and run the server

```bash
cd server
npm install
npm run dev
```

The backend will start on:

- http://localhost:5000

### 5. Run the frontend

In a new terminal:

```bash
cd client
npm install
npm run dev
```

The frontend will be available at:

- http://localhost:5173

## Available Scripts

### Server

```bash
cd server
npm run dev      # start the API in watch mode
npm start        # start the API normally
npm run migrate  # run database migration tasks
```

### Client

```bash
cd client
npm run dev      # start the Vite development server
npm run build    # build the frontend for production
npm run preview  # preview the production build locally
npm run lint     # run ESLint
```

## API Documentation

Swagger documentation is available at:

- http://localhost:5000/api-docs

## Notes

- Uploaded files are served from the `/uploads` directory.
- The server uses input sanitization and rate limiting for basic security protection.
- HTTPS can be enabled by setting `ENABLE_HTTPS=true` and providing valid SSL certificate paths.

## License

This project is licensed under the ISC license.
