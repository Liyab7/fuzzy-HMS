# Running backend and all 6 frontends

All 6 frontends are connected to the same backend. Each uses `http://localhost:5000/api` by default (override with `NEXT_PUBLIC_API_URL` in a `.env.local` file if needed).

Backend CORS and Socket.io allow all frontend origins on ports 3000–3005.

## Ports (fixed so you can run multiple at once)

| App               | Port | URL | Command |
|-------------------|------|-----|--------|
| Backend           | 5000 | http://localhost:5000 | `cd backend && npm run dev` |
| Care Coordinator  | 3000 | http://localhost:3000 | `cd care-coordinator && npm run dev` |
| Doctor            | 3001 | http://localhost:3001 | `cd doctor && npm run dev` |
| Hospital Admin    | 3002 | http://localhost:3002 | `cd hos-admin && npm run dev` |
| Lab Technician    | 3003 | http://localhost:3003 | `cd lab-technician && npm run dev` |
| Pharmacist        | 3004 | http://localhost:3004 | `cd pharmacist && npm run dev` |
| Super Admin       | 3005 | http://localhost:3005 | `cd super-admin && npm run dev` |

## Quick test (recommended: backend + one frontend)

1. Start backend: `cd backend && npm run dev` (wait for "Server running on port 5000").
2. Start one frontend, e.g. `cd care-coordinator && npm run dev` → open http://localhost:3000
3. Login: **care-coordinator@premiercare.com** / **TestPass123** (seeded when using in-memory DB).

## Running all 6 frontends at once

Running all 6 Next.js dev servers together uses a lot of RAM. If your machine has enough memory, start the backend first, then start each frontend in a separate terminal. If you see out-of-memory errors, run only one or two frontends at a time; they all use the same backend.
