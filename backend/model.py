import pandas as pd
from pathlib import Path
from sklearn.ensemble import RandomForestClassifier

import joblib

BASE_DIR = Path(__file__).resolve().parent

data = pd.read_csv(BASE_DIR / "datasets" / "soil_data.csv")

X = data[[
    "nitrogen",
    "phosphorus",
    "potassium",
    "ph"
]]

y = data["status"]

model = RandomForestClassifier()

model.fit(X, y)

joblib.dump(model, BASE_DIR / "soil_model.pkl")

print("✅ ML Model Trained Successfully")
