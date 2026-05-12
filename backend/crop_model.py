import pandas as pd
from pathlib import Path
from sklearn.ensemble import RandomForestClassifier

import joblib

BASE_DIR = Path(__file__).resolve().parent

data = pd.read_csv(BASE_DIR / "crop_data.csv")

X = data[
    [
        "nitrogen",
        "phosphorus",
        "potassium",
        "ph",
    ]
]

y = data["crop"]

model = RandomForestClassifier()

model.fit(X, y)

joblib.dump(
    model,
    BASE_DIR / "crop_model.pkl"
)

print("✅ Crop model trained!")
