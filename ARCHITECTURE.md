# Architecture Notes

```text
+-----------------------+
| React + Material UI   |
| Dashboard / Employees |
| Salary Insights       |
+-----------+-----------+
            | HTTP JSON
            v
+-----------------------+
| FastAPI REST API      |
| Validation / Routing  |
| Aggregation services  |
+-----------+-----------+
            | SQLAlchemy
            v
+-----------------------+
| SQLite                |
| employees             |
| indexed fields        |
+-----------------------+
```

## Employee data model
- id: integer primary key
- employee_code: unique business identifier
- full_name: required
- email: optional, unique
- job_title: required
- department: optional
- country: required
- city: optional
- salary: non-negative decimal
- currency: three-letter code
- employment_status: Active / On Leave / Inactive
- hire_date: optional date
- created_at / updated_at: timestamps

## Scaling for 10,000 employees
- Pagination and filtering happen in the database.
- Indexes support country, job title and employee code lookups.
- Salary insights use SQL aggregate queries rather than loading employee rows into Python.
- Seeding uses bulk insertion in a transaction.
- The API response returns only the requested page.

## Production hardening backlog
- Authentication and role-based access control (HR Admin, HR Viewer)
- Audit history for salary changes and employee deletion
- PostgreSQL, migration tooling and backup/restore
- Currency conversion for cross-currency comparisons
- PII encryption, retention policy and access logs
- Rate limiting, structured logs, metrics and alerting
- CI pipeline, container image scanning and deployment manifests
