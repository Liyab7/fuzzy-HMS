# Premier Care Healthcare Dashboard - Backend API

Production-ready Node.js backend for the Premier Care Healthcare Dashboard System. Built with Express, MongoDB, Socket.io (WebRTC signaling), and Paystack for payments.

## Features

- **Authentication & Authorization**: JWT, refresh tokens, role-based access (8 roles)
- **Real-time**: Socket.io for video call signaling, chat, and notifications
- **Payments**: Paystack integration (sandbox supported)
- **Medical**: Appointments, consultations, prescriptions, lab, pharmacy
- **Insurance**: Health Connect plans, members, claims
- **Wellness**: Programs, activities, rewards, resources
- **Security**: Helmet, CORS, rate limiting, validation
- **Logging**: Winston file + console

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js 5
- **Database**: MongoDB with Mongoose
- **Real-time**: Socket.io
- **Payment**: Paystack API
- **Auth**: JWT (jsonwebtoken), bcryptjs
- **Validation**: express-validator
- **File upload**: Multer (local) / Cloudinary (config)
- **Logging**: Winston

## Project Structure

```
backend/
├── src/
│   ├── config/       # DB, Paystack, Socket, Cloudinary
│   ├── models/       # Mongoose schemas (User, Hospital, Appointment, etc.)
│   ├── controllers/  # Request handlers
│   ├── routes/       # API routes
│   ├── middleware/   # Auth, RBAC, validation, error, rate limit, upload
│   ├── services/     # Email, SMS, Paystack, notifications, PDF
│   ├── sockets/      # Video call, chat, notification handlers
│   ├── utils/        # Logger, API response, tokens, validators
│   └── server.js     # Entry point
├── docs/
│   └── API.md        # API documentation
├── .env.example
├── package.json
└── README.md
```

## Setup

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env` and set values:

```bash
cp .env.example .env
```

Required:

- `MONGODB_URI` – MongoDB connection string (e.g. `mongodb://localhost:27017/premier-care`)
- `JWT_SECRET` – Secret for access tokens
- `JWT_REFRESH_SECRET` – Secret for refresh tokens

Optional (for full functionality):

- `PAYSTACK_SECRET_KEY` / `PAYSTACK_PUBLIC_KEY` – Paystack (use test keys for sandbox)
- `FRONTEND_URL` – Frontend origin (e.g. `http://localhost:3000`)
- `SOCKET_CORS_ORIGIN` – Allowed Socket.io origins
- `SMTP_*` – Email (e.g. Nodemailer)
- `CLOUDINARY_*` – File uploads
- `SMS_*` – SMS provider

### 3. MongoDB

Ensure MongoDB is running locally or use a cloud instance and set `MONGODB_URI` in `.env`.

### 4. Run

**Development (with nodemon):**

```bash
npm run dev
```

**Production:**

```bash
npm start
```

Server listens on `PORT` (default `5000`). Health check: `GET http://localhost:5000/api/health`.

## API Overview

- **Base URL**: `http://localhost:5000/api`
- **Auth**: Send `Authorization: Bearer <accessToken>` for protected routes.
- **Docs**: See [docs/API.md](docs/API.md) for all endpoints, request/response formats, and WebSocket events.

### Main areas

- **Auth**: `/auth` – register, login, logout, refresh, forgot/reset password, verify email, me
- **Users**: `/users` – CRUD, profile picture, bulk schedule
- **Hospitals**: `/hospitals` – CRUD, stats, assign admin
- **Patients**: `/patients` – CRUD, medical history, vitals, documents, family doctor
- **Appointments**: `/appointments` – CRUD, status, reassign, start consultation
- **Consultations**: `/consultations` – update, notes
- **Prescriptions**: `/prescriptions` – CRUD, dispense, PDF
- **Lab**: `/lab` – tests, requests, results, inventory
- **Pharmacy**: `/pharmacy` – medications, dispensing, suppliers, orders
- **Schedules**: `/schedules` – CRUD, staff schedules, available slots, bulk update
- **Payments**: `/payments` – initialize, verify, webhook, history
- **Video calls**: `/video-calls` – create, get, end, by appointment
- **Health Connect**: `/health-connect` – plans, members, claims, verify coverage
- **Wellness**: `/wellness` – programs, participants, activities, rewards, resources
- **Messages**: `/messages` – list, conversation, send, mark read
- **Notifications**: `/notifications` – list, mark read, read-all, preferences

## WebSocket (Socket.io)

Connect to the same host and port as the API.

- **Video calls**: namespace `/video-call` – join-call, offer, answer, ice-candidate, leave-call
- **Chat**: namespace `/chat` – send-message, new-message, message-read
- **Notifications**: namespace `/notification` – join room `user-<userId>` for real-time notifications

Pass `userId` in `auth` or `query` when connecting so the server can map sockets to users.

## Paystack (Sandbox)

1. Get test keys from [Paystack Dashboard](https://dashboard.paystack.com).
2. Set `PAYSTACK_SECRET_KEY` and `PAYSTACK_PUBLIC_KEY` in `.env`.
3. Use test cards for payments; set webhook URL to `https://your-domain/api/payments/webhook` when deploying.

## Seed (development)

Create test users and a hospital for development:

```bash
node scripts/seed.js
```

Default password for all seeded users: **TestPass123**

| Portal            | Email                          | Role             |
|-------------------|--------------------------------|------------------|
| super-admin       | super-admin@premiercare.com    | SUPER_ADMIN      |
| hos-admin         | admin@premiercare.com          | HOSPITAL_ADMIN   |
| doctor            | doctor@premiercare.com         | DOCTOR           |
| (nurse)           | nurse@premiercare.com          | NURSE            |
| lab-technician    | lab-technician@premiercare.com | LAB_TECHNICIAN   |
| pharmacist        | pharmacist@premiercare.com     | PHARMACIST       |
| care-coordinator  | care-coordinator@premiercare.com | CARE_COORDINATOR |

## Frontend integration

- All frontend apps use the same API base URL.
- Set `NEXT_PUBLIC_API_URL=http://localhost:5000/api` in each frontend `.env.local` (optional).
- Auth uses **HttpOnly cookies** – no tokens in localStorage or response body.
- Login: `POST /api/auth/login`; backend sets `accessToken` and `refreshToken` cookies.
- All API requests use `credentials: 'include'` so cookies are sent automatically.
- Auth check: `GET /api/auth/me` with credentials; 401 means unauthenticated.
- Backend CORS: set `FRONTEND_URL` to your frontend origin(s); comma-separated for multiple.

## License

ISC
