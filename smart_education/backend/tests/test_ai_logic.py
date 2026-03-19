import pandas as pd
import pytest
from app.ai.trainer import train_risk_model
from app.ai.predictor import explain_prediction

def test_ai_training_and_prediction():
    # 1. Create synthetic data
    data = {
        "avg_grade": [90.0, 50.0, 85.0, 45.0, 70.0, 40.0, 95.0, 35.0, 80.0, 30.0],
        "attendance_rate": [0.95, 0.60, 0.90, 0.55, 0.80, 0.50, 0.98, 0.45, 0.85, 0.40],
        "assignments_missing": [0, 4, 0, 5, 1, 5, 0, 5, 1, 5],
        "login_frequency": [8.0, 2.0, 7.0, 1.5, 5.0, 1.0, 9.0, 0.5, 6.0, 0.4],
        "submission_lag": [0.0, 5.0, 0.5, 6.0, 1.0, 7.0, 0.0, 8.0, 1.0, 9.0]
    }
    df = pd.DataFrame(data)
    
    # 2. Train model (Pure logic, no DB)
    model, explainer = train_risk_model(df)
    
    # 3. Test prediction (Pure logic, no files)
    high_risk_student = {
        "avg_grade": 40.0,
        "attendance_rate": 0.50,
        "assignments_missing": 5,
        "login_frequency": 1.0,
        "submission_lag": 7.0
    }
    
    result = explain_prediction(model, explainer, high_risk_student)
    
    assert result["is_at_risk"] is True
    assert result["risk_probability"] > 0.5
    assert len(result["top_features"]) == 3
    print("\nAI Unit Test Passed: Prediction logic works independently of infrastructure.")

if __name__ == "__main__":
    test_ai_training_and_prediction()
