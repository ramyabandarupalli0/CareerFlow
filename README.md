# CareerFlow

CareerFlow is a full-stack Job Application Tracking platform built with React, Vite, FastAPI, SQLAlchemy 2.0, and MySQL. It helps job seekers organize applications, track pipeline stages, manage companies, schedule interviews, follow up on tasks, and analyze job search performance.

## Technology Stack

### Frontend
- React 18 & JavaScript
- Vite
- React Router DOM
- Axios
- Recharts
- Custom CSS (Dark Forest SaaS Design System)

### Backend
- Python 3.11+
- FastAPI
- SQLAlchemy 2.0 ORM
- Pydantic & Pydantic Settings
- PyMySQL
- Alembic (database migrations)

### Database
- MySQL 8.0 (`careerflow_db`)

---

## Project Architecture

```text
Career-flow/
├── backend/
│   ├── app/
│   │   ├── core/               # Environment config & settings
│   │   ├── database/           # SQLAlchemy engine, session factory, declarative base
│   │   ├── dependencies/       # FastAPI dependency injection
│   │   ├── models/             # SQLAlchemy ORM models (Phase 2)
│   │   ├── routers/            # Modular API route handlers
│   │   ├── schemas/            # Pydantic request/response schemas
│   │   ├── services/           # Business logic layer
│   │   └── main.py             # FastAPI app factory & middleware
│   ├── tests/                  # Pytest test suite
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── layouts/            # Application shell & navigation
│   │   ├── pages/              # Route views & module pages
│   │   ├── services/           # Centralized Axios API client
│   │   ├── styles/             # CSS variables, global & component styles
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
├── .gitignore
└── README.md
```

---

## Setup Instructions

### 1. MySQL Database Setup
Ensure MySQL 8.0 is running locally and create the `careerflow_db` database:

```sql
CREATE DATABASE IF NOT EXISTS careerflow_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

### 2. Backend Setup (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Update `backend/.env` with your local MySQL credentials (`DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `DB_NAME`).

Start the FastAPI development server:

```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Interactive API documentation:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### 3. Frontend Setup (React + Vite)

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Frontend runs at `http://localhost:5173`.

### 4. Database Migrations (Alembic)
Database schema migrations will be initialized and managed with Alembic starting in Phase 2 (no automatic table creation on server startup).

### 5. Running Tests

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

---

## Phase 1 Endpoints
- `GET /` — API root metadata and documentation links
- `GET /api/health` — FastAPI service health check
- `GET /api/health/db` — Live MySQL connectivity check (`SELECT 1`)

---

## Roadmap
- **Phase 1**: Project setup and foundation (Current)
- **Phase 2**: Database design & Alembic migrations
- **Phase 3**: JWT authentication & protected routes
- **Phase 4–11**: Applications, Companies, Pipeline, Interviews, Tasks, Dashboard, Analytics, Activity History
- **Phase 12**: End-to-end testing, refinement & deployment readiness
