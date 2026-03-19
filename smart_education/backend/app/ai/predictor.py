import pandas as pd
import numpy as np

def explain_prediction(model, explainer, features: dict):
    """
    Pure logic: Returns features contributing to a prediction.
    """
    X_input = pd.DataFrame([features])
    
    # Get probability
    prob = model.predict_proba(X_input)[0][1]
    
    # Get SHAP values
    shap_values = explainer.shap_values(X_input)
    
    # Handle SHAP output format
    if isinstance(shap_values, list):
        vals = shap_values[1][0]
    else:
        vals = shap_values[0]

    feature_names = X_input.columns.tolist()
    importance_map = dict(zip(feature_names, vals))
    
    sorted_features = sorted(importance_map.items(), key=lambda x: abs(x[1]), reverse=True)
    
    top_3 = []
    # Explicit loop to avoid slicing/type issues in strict environments
    count = 0
    for f_name, f_val in sorted_features:
        if count >= 3:
            break
        # Use string formatting as a more robust 'round' for strict filters
        rounded_val = float(f"{float(f_val):.4f}")
        top_3.append({
            "feature": str(f_name), 
            "impact": rounded_val
        })
        count += 1

    return {
        "risk_probability": float(f"{float(prob):.4f}"),
        "is_at_risk": bool(prob > 0.5),
        "top_features": top_3
    }
