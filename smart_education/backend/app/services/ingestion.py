import random
from sqlalchemy.orm import Session
from app.models.models import User, StudentMetrics
from app.db.session import SessionLocal
import datetime

def simulate_lms_data(num_students: int = 100):
    """
    Simulates fetching student data from an LMS API.
    Generates synthetic metrics for a given number of students.
    """
    data = []
    for i in range(1, num_students + 1):
        # Generate raw values
        avg_grade_raw = random.uniform(50.0, 100.0)
        attendance_rate_raw = random.uniform(0.6, 1.0)
        login_freq_raw = random.uniform(1.0, 10.0)
        submission_lag_raw = random.uniform(0.0, 7.0)

        student_data = {
            "external_id": f"STU_{1000 + i}",
            "name": f"Student {i}",
            "email": f"student{i}@example.edu",
            "average_grade": float(f"{avg_grade_raw:.2f}"),
            "attendance_rate": float(f"{attendance_rate_raw:.2f}"),
            "assignments_missing": random.randint(0, 5),
            "login_frequency": float(f"{login_freq_raw:.1f}"),
            "submission_lag": float(f"{submission_lag_raw:.1f}"),
        }
        data.append(student_data)
    return data

def ingest_student_data(db: Session, lms_data: list):
    """
    Populates the PostgreSQL database with simulated LMS data.
    Ensures users exist before creating metrics.
    """
    for item in lms_data:
        # 1. Ensure User exists
        user = db.query(User).filter(User.encrypted_email == item["email"]).first()
        if not user:
            user = User(
                role="student",
                name=item["name"],
                encrypted_email=item["email"]
            )
            db.add(user)
            db.flush()

        # 2. Add New Metrics Entry
        metrics = StudentMetrics(
            student_id=user.id,
            timestamp=datetime.datetime.utcnow(),
            avg_grade=item["average_grade"],
            attendance_rate=item["attendance_rate"],
            assignments_missing=item["assignments_missing"],
            login_frequency=item["login_frequency"],
            submission_lag=item["submission_lag"]
        )
        db.add(metrics)
    
    db.commit()
    print(f"Successfully ingested {len(lms_data)} student records.")

if __name__ == "__main__":
    db = SessionLocal()
    try:
        data = simulate_lms_data(100)
        ingest_student_data(db, data)
    finally:
        db.close()
