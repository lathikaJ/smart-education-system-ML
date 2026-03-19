import pandas as pd
import numpy as np
import joblib
import os
from sklearn.ensemble import RandomForestClassifier
from sqlalchemy.orm import Session
from app.models.models import StudentMetrics
from app.db.session import SessionLocal, engine
import shap

MODEL_PATH = "backend/models/risk_model.joblib"
EXPLAINER_PATH = "backend/models/shap_explainer.joblib"

def prepare_data(db: Session):
    """
    Fetches data from StudentMetrics and prepares features/labels.
    """
    query = db.query(StudentMetrics).all()
    if not query:
        return None, None

    df = pd.DataFrame([{
        "avg_grade": m.avg_grade,
        "attendance_rate": m.attendance_rate,
        "assignments_missing": m.assignments_missing,
        "login_frequency": m.login_frequency,
        "submission_lag": m.submission_lag
    } for m in query])

    # Simple heuristic to create 'is_at_risk' labels for training
    # In a real scenario, this would come from historical labels
    df['is_at_risk'] = ((df['avg_grade'] < 65) | 
                        (df['attendance_rate'] < 0.75) | 
                        (df['assignments_missing'] > 2)).astype(int)

    X = df.drop('is_at_risk', axis=1)
    y = df['is_at_risk']
    
    return X, y

def train_model():
    """
    Trains a RandomForestClassifier and saves the model and SHAP explainer.
    """
    db = SessionLocal()
    try:
        X, y = prepare_data(db)
        if X is None or len(X) < 10:
            print("Not enough data to train model. Run ingestion first.")
            return

        model = RandomForestClassifier(n_estimators=100, random_state=42)
        model.fit(X, y)

        # Ensure directory exists
        os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
        
        # Save model
        joblib.dump(model, MODEL_PATH)
        
        # Create and save SHAP explainer
        explainer = shap.TreeExplainer(model)
        joblib.dump(explainer, EXPLAINER_PATH)
        
        print(f"Model trained and saved to {MODEL_PATH}")
    finally:
        db.close()

def get_prediction_with_explanation(student_features: dict):
    """
    Returns risk probability and top 3 contributing features using SHAP.
    """
    if not os.path.exists(MODEL_PATH):
        return {"error": "Model not trained"}

    model = joblib.load(MODEL_PATH)
    explainer = joblib.load(EXPLAINER_PATH)

    # Convert features to DataFrame
    X_input = pd.DataFrame([student_features])
    
    # Get probability
    prob = model.predict_proba(X_input)[0][1] # Probability of class 1 (At-risk)
    
    # Get SHAP values for local explanation
    shap_values = explainer.shap_values(X_input)
    
    # In binary classification with TreeExplainer, shap_values can be a list [class0, class1]
    # We want features contributing to class 1 (at-risk)
    if isinstance(shap_values, list):
        vals = shap_values[1][0]
    else:
        vals = shap_values[0]

    # Map feature names to their SHAP values
    feature_names = X_input.columns.tolist()
    importance_map = dict(zip(feature_names, vals))
    
    # Sort by absolute impact and take top 3
    sorted_features = sorted(importance_map.items(), key=lambda x: abs(x[1]), reverse=True)
    top_3 = [{"feature": f, "impact": round(float(i), 4)} for f, i in sorted_features[:3]]

    return {
        "risk_probability": round(float(prob), 4),
        "is_at_risk": bool(prob > 0.5),
        "top_features": top_3
    }

if __name__ == "__main__":
    train_model()
    # Test prediction
    test_student = {
        "avg_grade": 55.0,
        "attendance_rate": 0.65,
        "assignments_missing": 4,
        "login_frequency": 2.0,
        "submission_lag": 5.0
    }
    print(get_prediction_with_explanation(test_student))
