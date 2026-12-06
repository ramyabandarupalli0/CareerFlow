# CareerFlow – Job Application Tracking Platform

CareerFlow is a full-stack job application tracking platform designed to help job seekers organize and manage their job search in one place.

It provides a centralized workspace to track job applications, manage companies, monitor application pipeline stages, schedule interviews, organize tasks, and analyze job search progress.

**Live Application:** https://career-flow-zeta-nine.vercel.app/

**GitHub Repository:** https://github.com/ramyabandarupalli0/CareerFlow

---

## Features

### Authentication & Security
- User registration and login
- JWT-based authentication
- Password hashing
- Protected routes and authenticated API endpoints
- Password reset using email OTP

### Job Application Management
- Create, view, update, and delete job applications
- Track application statuses
- Store job titles, company details, locations, and job URLs
- Manage employment types and salary information
- Organize applications by application date

### Company Management
- Maintain company records
- Associate job applications with companies
- Manage company information

### Application Pipeline
- Track application progress across different stages
- Monitor Applied, Assessment, Interview, Offer, and Rejected statuses

### Interview Management
- Schedule and manage interviews
- Track interview status
- Store interview-related information

### Task Management
- Create and manage job-search tasks
- Set task priorities
- Track task completion status

### Dashboard & Analytics
- View job-search statistics
- Monitor application progress
- Analyze application trends and performance

### Activity Tracking
- Maintain a history of relevant application activities

---

## Technology Stack

### Frontend
- React 18
- JavaScript
- Vite
- React Router DOM
- Axios
- Recharts
- Custom CSS

### Backend
- Python 3.12
- FastAPI
- SQLAlchemy 2.0
- Pydantic
- Pydantic Settings
- PyMySQL
- Alembic
- JWT Authentication
- Argon2 password hashing

### Database
- MySQL 8.0 compatible database
- TiDB Cloud for production
- SQLAlchemy ORM
- Alembic database migrations

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting
- TiDB Cloud – Production database

---

## Project Architecture

```text
CareerFlow/
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   └── security.py
│   │   │
│   │   ├── database/
│   │   │   ├── connection.py
│   │   │   └── base.py
│   │   │
│   │   ├── dependencies/
│   │   │
│   │   ├── models/
│   │   │
│   │   ├── routers/
│   │   │
│   │   ├── schemas/
│   │   │
│   │   ├── services/
│   │   │
│   │   └── main.py
│   │
│   ├── alembic/
│   │   ├── versions/
│   │   └── env.py
│   │
│   ├── .env.example
│   ├── alembic.ini
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   └── styles/
│   │
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
│
├── .gitignore
└── README.md
```

## Screenshots

### Dashboard
![CareerFlow Dashboard](screenshots/dashboard.png)

### Applications
![Applications Management](screenshots/applications.png)

### Application Pipeline
![Application Pipeline](screenshots/pipeline.png)

### Analytics
![CareerFlow Analytics](screenshots/analytics.png)

### Profile
![Interview Management](screenshots/profile.png)

---

## Getting Started

Follow these instructions to run CareerFlow locally.

### Prerequisites

Install the following:

- Python 3.12
- Node.js and npm
- MySQL 8.0 or a compatible MySQL database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/ramyabandarupalli0/CareerFlow.git

cd CareerFlow
```

### 2. Database Setup

Start your local MySQL server and create the database:

```sql
CREATE DATABASE careerflow_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

### 3. Backend Setup

Navigate to the backend directory:

```powershell
cd backend
```

Create and activate a virtual environment:

```powershell
python -m venv .venv

.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create your environment configuration:

```powershell
Copy-Item .env.example .env
```

Update `backend/.env` with your local database credentials and other required configuration values.

Configure the database settings:

```env
APP_ENV=development
DEBUG=true

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=careerflow_db
```

Also configure the required authentication and email settings using the provided environment variable examples.

### 4. Apply Database Migrations

CareerFlow uses Alembic to manage database schema changes.

Run:

```bash
alembic upgrade head
```

This applies all pending migrations to the configured database.

### 5. Start the Backend

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend URL:

http://localhost:8000

Local API documentation:

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### 6. Frontend Setup

Open a separate terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create the frontend environment file:

```powershell
Copy-Item .env.example .env
```

Configure the API URL in `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_APP_NAME=CareerFlow
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

---

## Environment Variables

### Backend

The backend uses environment variables for application configuration, database connectivity, authentication, CORS, and email delivery.

Refer to:

`backend/.env.example`

Important configuration variables include:

| Variable | Purpose |
|---|---|
| APP_ENV | Application environment |
| DEBUG | Debug mode |
| CORS_ORIGINS | Allowed frontend origins |
| DB_HOST | Database hostname |
| DB_PORT | Database port |
| DB_USER | Database username |
| DB_PASSWORD | Database password |
| DB_NAME | Database name |
| SECRET_KEY | JWT signing secret |
| ACCESS_TOKEN_EXPIRE_MINUTES | JWT expiration |
| RESEND_API_KEY | Email service API key |
| EMAIL_FROM | Sender email address |

### Frontend

Refer to:

`frontend/.env.example`

| Variable | Purpose |
|---|---|
| VITE_API_BASE_URL | Backend API base URL |
| VITE_APP_NAME | Application name |

**Security:** Never commit `.env` files, database credentials, API keys, or production secrets to GitHub.

---

## Database Migrations

CareerFlow uses Alembic for database schema version control.

Useful commands:

```bash
# Apply all pending migrations
alembic upgrade head

# Display current migration revision
alembic current

# Display migration history
alembic history
```

Database migrations are managed independently of application startup.

---

## Deployment

CareerFlow is deployed using the following services:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | TiDB Cloud |

**Production Application:**

https://career-flow-zeta-nine.vercel.app/

---

## Learning Outcomes

Building CareerFlow provided practical experience in:

- Full-stack application development
- REST API design and integration
- JWT authentication and authorization
- Relational database design
- SQLAlchemy ORM and Alembic migrations
- Backend configuration and environment management
- Frontend and backend integration
- Cloud database connectivity
- Production deployment and debugging

---

## Future Improvements

- AI-powered job recommendations
- Resume analysis and matching
- Automated job application insights
- Enhanced reporting and analytics
- Additional workflow automation

---

## Author

**Ramya Bandarupalli**

GitHub: https://github.com/ramyabandarupalli0

---

If you find this project useful, consider giving the repository a star!