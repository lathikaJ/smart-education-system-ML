from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.services.ingestion import simulate_lms_data, ingest_student_data
from app.services.ai_service import AIService

router = APIRouter()

@router.post("/ingest")
async def trigger_ingestion(num_students: int = 100, db: Session = Depends(get_db)):
    """
    Triggers synthetic data ingestion.
    """
    data = simulate_lms_data(num_students)
    ingest_student_data(db, data)
    return {"status": "success", "message": f"Ingested {num_students} students"}

@router.post("/train")
async def trigger_training():
    """
    Triggers model training based on current database state.
    """
    result = AIService.train_and_persist()
    return {"status": "success", "message": f"Model training result: {result}"}
