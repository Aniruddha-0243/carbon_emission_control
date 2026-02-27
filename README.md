# Carbon Footprint Calculator (Full Stack)

This project contains:

- `backend`: Express API for carbon calculations
- `frontend`: React + Tailwind multi-page website with navigation, modules, calculator, insights, and login dashboard

## 1) Install dependencies

Backend:

```bash
cd backend
npm install
```

Optional but recommended (Windows PowerShell):

```powershell
$env:JWT_SECRET="your-strong-secret"
$env:ADMIN_EMAIL="admin@example.com"
```

Frontend:

```bash
cd ../frontend
npm install
```

## 2) Run the backend

```bash
cd backend
npm start
```

Backend runs on `http://localhost:4000`.

## 3) Run the frontend

Open a second terminal:

```bash
cd frontend
npm run dev
```

Frontend runs on `http://localhost:5173` and proxies `/api/*` to the backend.

## Frontend routes

- `/` Home page
- `/modules` Module catalog
- `/calculator` Carbon calculator
- `/ai-lab` Advanced AI-based system page (requires login)
- `/insights` Climate insights
- `/login` Login page
- `/signup` Signup page
- `/forgot-password` Forgot password page
- `/reset-password` Reset password page
- `/dashboard` Protected dashboard (requires login)
- `/admin` Admin panel (admin role only)

## API endpoint

- `POST /api/calculate`
- `POST /api/ai/assessment` (Bearer token, runs advanced AI module and stores report)
- `GET /api/ai/reports` (Bearer token, user AI report history)
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET /api/auth/me` (Bearer token)
- `POST /api/records` (Bearer token, saves user calculation to DB)
- `GET /api/records` (Bearer token, fetches logged-in user records)
- `PUT /api/records/:id` (Bearer token, update own record)
- `DELETE /api/records/:id` (Bearer token, delete own record)
- `GET /api/admin/users` (Bearer token, admin only)
- `GET /api/admin/records` (Bearer token, admin only)
- `GET /api/admin/ai-reports` (Bearer token, admin only)

Request body:

```json
{
  "electricityKwh": 250,
  "gasTherms": 30,
  "carMiles": 600,
  "flightMiles": 100
}
```

## Database

- Backend uses SQLite.
- Database file is auto-created at:
  - `backend/data/carbon.sqlite`
- Tables:
  - `users`
  - `footprint_records`
  - `password_reset_tokens`
  - `ai_reports`
