from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from app.db.session import get_db, SessionLocal
from app.models.models import User, Prediction, Intervention
from app.schemas.intervention import InterventionCreate, InterventionResponse
import datetime
import time

router = APIRouter()

def evaluate_intervention_impact(intervention_id: int):
    """
    Background task to simulate monitoring a student's risk post-intervention.
    In a real scenario, this might schedule a check 14 days later.
    """
    # Create a new session for background task
    db = SessionLocal()
    try:
        # Simulate 'waiting' for data update (in reality this is async/delayed)
        # Here we just flag it for future evaluation
        intervention = db.query(Intervention).filter(Intervention.id == intervention_id).first()
        if intervention:
            print(f"DEBUG: Background evaluation started for Intervention {intervention_id}")
            # Mark as completed (simplification for this task)
            intervention.is_completed = True
            db.commit()
    finally:
        db.close()

@router.post("/intervention", response_model=InterventionResponse)
async def log_intervention(
    intervention_in: InterventionCreate, 
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    # 1. Verify Student
    student = db.query(User).filter(User.id == intervention_in.student_id, User.role == "student").first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # 2. Get latest risk score to baseline the intervention
    latest_prediction = db.query(Prediction).filter(
        Prediction.student_id == intervention_in.student_id
    ).order_by(Prediction.timestamp.desc()).first()

    risk_score = latest_prediction.risk_score if latest_prediction else 0.0

    # 3. Create Intervention
    intervention = Intervention(
        student_id=intervention_in.student_id,
        type=intervention_in.type,
        notes=intervention_in.notes,
        risk_score_at_intervention=risk_score,
        timestamp=datetime.datetime.utcnow()
    )
    db.add(intervention)
    db.commit()
    db.refresh(intervention)

    # 4. Schedule evaluation background task
    background_tasks.add_task(evaluate_intervention_impact, intervention.id)

    return intervention
