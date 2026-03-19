from sklearn.ensemble import RandomForestClassifier
import shap
import pandas as pd

def train_risk_model(df: pd.DataFrame):
    """
    Pure logic: Trains a model from a DataFrame.
    Expects columns: avg_grade, attendance_rate, assignments_missing, login_frequency, submission_lag.
    Returns: (fitted_model, fitted_explainer)
    """
    # Defensive check
    required_cols = ["avg_grade", "attendance_rate", "assignments_missing", "login_frequency", "submission_lag"]
    for col in required_cols:
        if col not in df.columns:
            raise ValueError(f"Missing required column: {col}")

    # Generate labels if not present (for demo/synthetic)
    if "is_at_risk" not in df.columns:
        df["is_at_risk"] = ((df["avg_grade"] < 65) | 
                            (df["attendance_rate"] < 0.75) | 
                            (df["assignments_missing"] > 2)).astype(int)

    X = df[required_cols]
    y = df["is_at_risk"]

    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X, y)

    explainer = shap.TreeExplainer(model)
    
    return model, explainer
