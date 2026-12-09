import argparse
import random
from datetime import date, timedelta
from decimal import Decimal
from pathlib import Path
from sqlalchemy import delete
from app.database import Base, SessionLocal, engine
from app.models import Employee

ROOT = Path(__file__).resolve().parent
COUNTRIES = [
    ("India", "INR", 900000, 3200000),
    ("United States", "USD", 65000, 180000),
    ("United Kingdom", "GBP", 42000, 110000),
    ("Canada", "CAD", 60000, 140000),
    ("Germany", "EUR", 48000, 125000),
    ("Singapore", "SGD", 55000, 145000),
]
TITLES = ["Software Engineer", "Senior Software Engineer", "Technical Lead",
          "Engineering Manager", "QA Engineer", "Data Analyst", "Product Manager",
          "DevOps Engineer", "HR Specialist", "Business Analyst"]
DEPARTMENTS = ["Engineering", "Quality Assurance", "Data", "Product", "Operations", "Human Resources"]
CITIES = {
    "India": ["Bengaluru", "Hyderabad", "Pune", "Chennai", "Mumbai"],
    "United States": ["Austin", "Seattle", "New York", "Chicago"],
    "United Kingdom": ["London", "Manchester", "Bristol"],
    "Canada": ["Toronto", "Vancouver", "Montreal"],
    "Germany": ["Berlin", "Munich", "Hamburg"],
    "Singapore": ["Singapore"],
}

def main():
    parser = argparse.ArgumentParser(description="Bulk seed employee records.")
    parser.add_argument("--count", type=int, default=10000)
    parser.add_argument("--reset", action="store_true")
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()
    if args.count < 0:
        raise SystemExit("--count must be non-negative")

    random.seed(args.seed)
    first = [x.strip() for x in (ROOT / "first_names.txt").read_text().splitlines() if x.strip()]
    last = [x.strip() for x in (ROOT / "last_names.txt").read_text().splitlines() if x.strip()]
    if not first or not last:
        raise SystemExit("Name files must contain at least one name")

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if args.reset:
            db.execute(delete(Employee))
            db.commit()

        start_id = (db.query(Employee.id).order_by(Employee.id.desc()).first() or (0,))[0]
        records = []
        for i in range(1, args.count + 1):
            country, currency, low, high = random.choice(COUNTRIES)
            full_name = f"{first[(i - 1) % len(first)]} {last[((i - 1) // len(first)) % len(last)]}"
            # Unique deterministic suffix protects uniqueness while preserving readable generated names.
            records.append({
                "employee_code": f"EMP-{start_id + i:06d}",
                "full_name": full_name,
                "email": f"employee{start_id + i}@example.test",
                "job_title": random.choice(TITLES),
                "department": random.choice(DEPARTMENTS),
                "country": country,
                "city": random.choice(CITIES[country]),
                "salary": Decimal(random.randrange(low, high + 1)).quantize(Decimal("0.01")),
                "currency": currency,
                "employment_status": random.choices(["Active", "On Leave", "Inactive"], [88, 7, 5])[0],
                "hire_date": date.today() - timedelta(days=random.randint(30, 3650)),
            })
        db.bulk_insert_mappings(Employee, records)
        db.commit()
        print(f"Inserted {len(records):,} employees.")
    finally:
        db.close()

if __name__ == "__main__":
    main()
