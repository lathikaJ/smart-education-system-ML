from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ...db.session import get_db
from ...models.models import User, StudentMetrics, Prediction
from ...services.ai_service import AIService
import datetime

router = APIRouter()

@router.get("/predict/{student_id}")
async def predict_student_risk(student_id: int, db: Session = Depends(get_db)):
    # 1. Fetch Student
    student = db.query(User).filter(User.id == student_id, User.role == "student").first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # 2. Get latest metrics
    latest_metrics = db.query(StudentMetrics).filter(
        StudentMetrics.student_id == student_id
    ).order_by(StudentMetrics.timestamp.desc()).first()

    if not latest_metrics:
        raise HTTPException(status_code=400, detail="No metrics found for this student. Ingest data first.")

    # 3. Prepare features for AI engine
    features = {
        "avg_grade": latest_metrics.avg_grade,
        "attendance_rate": latest_metrics.attendance_rate,
        "assignments_missing": latest_metrics.assignments_missing,
        "login_frequency": latest_metrics.login_frequency,
        "submission_lag": latest_metrics.submission_lag
    }

    # 4. Get Prediction and Explanation
    result = AIService.predict_for_student(features)
    
    if "error" in result:
        raise HTTPException(status_code=503, detail=result["error"])

    # 5. Optional: Save prediction to DB for history/audit
    new_prediction = Prediction(
        student_id=student_id,
        risk_score=result["risk_probability"],
        feature_importance_json=result["top_features"],
        timestamp=datetime.datetime.utcnow()
    )
    db.add(new_prediction)
    db.commit()

@router.get("/predict/all")
async def get_all_predictions(db: Session = Depends(get_db)):
    """
    Fetches the latest prediction for all students to populate the dashboard.
    """
    # 1. Fetch all students
    students = db.query(User).filter(User.role == "student").all()
    
    response = []
    for student in students:
        # Get latest metrics
        latest_metrics = db.query(StudentMetrics).filter(
            StudentMetrics.student_id == student.id
        ).order_by(StudentMetrics.timestamp.desc()).first()

        # Get latest prediction
        latest_prediction = db.query(Prediction).filter(
            Prediction.student_id == student.id
        ).order_by(Prediction.timestamp.desc()).first()

        if latest_metrics and latest_prediction:
            response.append({
                "id": student.id,
                "name": student.name,
                "avg_grade": latest_metrics.avg_grade,
                "attendance": latest_metrics.attendance_rate,
                "risk": latest_prediction.risk_score,
                "top_features": latest_prediction.feature_importance_json,
                "last_active": student.metrics[0].timestamp.strftime("%Y-%m-%d") if student.metrics else "N/A"
            })
    
    return response
