import joblib
import os
import pandas as pd
from sqlalchemy.orm import Session
from app.models.models import StudentMetrics
from app.db.session import SessionLocal
from app.ai.trainer import train_risk_model
from app.ai.predictor import explain_prediction

MODEL_PATH = "models/risk_model.joblib"
EXPLAINER_PATH = "models/shap_explainer.joblib"

class AIService:
    @staticmethod
    def get_training_data(db: Session) -> pd.DataFrame:
        """Fetch metrics from DB and return as DataFrame."""
        query = db.query(StudentMetrics).all()
        if not query:
            return pd.DataFrame()
            
        return pd.DataFrame([{
            "avg_grade": m.avg_grade,
            "attendance_rate": m.attendance_rate,
            "assignments_missing": m.assignments_missing,
            "login_frequency": m.login_frequency,
            "submission_lag": m.submission_lag
        } for m in query])

    @staticmethod
    def train_and_persist():
        """Service layer logic to bridge DB and AI trainer."""
        db = SessionLocal()
        try:
            df = AIService.get_training_data(db)
            if df.empty or len(df) < 10:
                return "Insufficient data"

            model, explainer = train_risk_model(df)

            os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
            joblib.dump(model, MODEL_PATH)
            joblib.dump(explainer, EXPLAINER_PATH)
            
            return "Success"
        finally:
            db.close()

    @staticmethod
    def predict_for_student(features: dict):
        """Service layer logic to bridge I/O and AI predictor."""
        if not os.path.exists(MODEL_PATH):
            return {"error": "Model not trained"}

        model = joblib.load(MODEL_PATH)
        explainer = joblib.load(EXPLAINER_PATH)
        
        return explain_prediction(model, explainer, features)
