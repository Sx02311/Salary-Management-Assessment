# Salary Management System

A full-stack salary management application for an HR team managing up to 10,000 employees.

## Stack
- Frontend: React + Vite + Material UI
- Backend: Python + FastAPI + SQLAlchemy
- Database: SQLite
- Tests: Pytest + FastAPI TestClient

## Features
- Employee CRUD (create, read, update, delete)
- Search by employee name, employee code, or job title
- Country and job-title filters
- Server-side pagination and sorting
- Country salary insights: minimum, maximum, average and employee count
- Job-title salary averages within a country
- Dashboard summary: headcount, countries, job titles and global average salary
- Deterministic 10,000-row seed script using `first_names.txt` and `last_names.txt`
- API documentation at `/docs`

## Prerequisites
- Python 3.10+
- Node.js 18+
- npm

## Run locally

### 1. Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
source .venv/bin/activate
pip install -r requirements.txt
python seed.py --count 10000 --reset
uvicorn app.main:app --reload
```
Backend: http://localhost:8000  
Swagger: http://localhost:8000/docs

The database is created at `backend/salary_management.db`. Set `DATABASE_URL` to override it.

### 2. Frontend
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

Set `VITE_API_URL` if the API is hosted somewhere other than `http://localhost:8000/api`.

### 3. Tests
```bash
cd backend
pytest -q
```

## Seed script design
`seed.py` reads first and last names from the two text files, combines them deterministically, and uses a single bulk insert transaction. It avoids one database commit per employee. Re-running without `--reset` inserts only the requested number of additional records. `--reset` clears existing employees first.

## API overview
- `GET /api/health`
- `GET /api/employees?page=1&page_size=20&search=&country=&job_title=&sort_by=full_name&sort_order=asc`
- `POST /api/employees`
- `GET /api/employees/{employee_id}`
- `PUT /api/employees/{employee_id}`
- `DELETE /api/employees/{employee_id}`
- `GET /api/insights/dashboard`
- `GET /api/insights/countries/{country}`
- `GET /api/insights/job-titles?country=India`

All salary values are stored as decimal amounts and accompanied by a three-letter currency code. Country-level comparisons assume the records in that country use the same currency. For a production multi-currency deployment, add FX conversion and an explicit reporting currency.

## Product and engineering decisions
1. Server-side pagination is used so the UI does not fetch all 10,000 employees at once.
2. Search, filtering, sorting and aggregation are executed by SQLite.
3. Employee code is unique; salary must be non-negative; email is optional but unique when supplied.
4. Country and job title are indexed to support common HR queries.
5. Salary insights are derived from current employee records, avoiding stale duplicated totals.
6. SQLite is suitable for this assessment and a single-node demo. For concurrent multi-user production workloads, migrate to PostgreSQL and add authentication/authorization, audit logging, backups and deployment secrets management.
7. The frontend uses a configurable API base URL and the backend restricts CORS to local development origins by default.

## Demo walkthrough (recording script)
1. Open the dashboard and explain the headcount and salary overview.
2. Open Employees; search for a name or employee code.
3. Filter by country and job title; change page size and sort order.
4. Add an employee and show it in the directory.
5. Edit the employee's salary/job title and save.
6. Open Salary Insights; select a country and explain min/max/average.
7. Compare average salary by job title within that country.
8. Delete the demo employee.
9. Open `/docs` and show the REST API.
10. Run `pytest -q` and show the successful test output.

## Incremental Git commit plan
The assessment asks for incremental commits. Suggested sequence:
1. `chore: scaffold FastAPI and React application`
2. `feat(api): add employee model and CRUD endpoints`
3. `feat(api): add dashboard and salary insight aggregations`
4. `feat(seed): add deterministic bulk seed for 10000 employees`
5. `feat(ui): build HR dashboard and employee directory`
6. `feat(ui): add employee forms and salary insights`
7. `test: cover employee CRUD and salary aggregations`
8. `docs: add architecture, setup and demo walkthrough`

Do not represent these as actual historical commits unless you create them in your own Git repository.
