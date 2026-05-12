import base64
import hashlib
import hmac
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

import joblib
import pandas as pd
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

try:
    import google.generativeai as genai
except ImportError:
    genai = None


BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR.parent / ".env")

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": os.getenv("CORS_ORIGINS", "*").split(",")}})
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024 * 1024

SOIL_FEATURES = ["nitrogen", "phosphorus", "potassium", "ph"]
CROP_FEATURES = ["nitrogen", "phosphorus", "potassium", "ph"]
JWT_SECRET = os.getenv("JWT_SECRET", "agrismart-local-secret")


class FallbackSoilModel:
    def predict(self, frame):
        row = frame.iloc[0] if hasattr(frame, "iloc") else frame[0]
        nitrogen, phosphorus, potassium, ph = [float(row[key]) if isinstance(row, pd.Series) else float(value) for key, value in zip(SOIL_FEATURES, row)]
        if ph < 5.8 or ph > 7.8 or min(nitrogen, phosphorus, potassium) < 35:
            return ["Needs Attention"]
        if min(nitrogen, phosphorus, potassium) < 50:
            return ["Moderate"]
        return ["Healthy"]


class FallbackCropModel:
    def predict(self, frame):
        row = frame.iloc[0] if hasattr(frame, "iloc") else frame[0]
        nitrogen = float(row["nitrogen"]) if isinstance(row, pd.Series) else float(row[0])
        ph = float(row["ph"]) if isinstance(row, pd.Series) else float(row[3])
        if ph < 6:
            return ["Potato"]
        if nitrogen < 40:
            return ["Pulses"]
        if nitrogen > 70:
            return ["Wheat"]
        return ["Soybean"]


def load_model_or_fallback(path, fallback):
    try:
        return joblib.load(path)
    except Exception:
        app.logger.warning("Using fallback model for %s", path.name, exc_info=True)
        return fallback


soil_model = load_model_or_fallback(BASE_DIR / "soil_model.pkl", FallbackSoilModel())
crop_model = load_model_or_fallback(BASE_DIR / "crop_model.pkl", FallbackCropModel())

GEMINI_API_KEY = (os.getenv("GEMINI_API_KEY") or "").strip()
gemini_model = None
if GEMINI_API_KEY and not GEMINI_API_KEY.startswith("replace-with") and genai:
    genai.configure(api_key=GEMINI_API_KEY)
    gemini_model = genai.GenerativeModel(os.getenv("GEMINI_MODEL", "gemini-1.5-flash"))

USERS = {
    "farmer@agrismart.ai": {"id": "usr_farmer", "name": "Aarav Farmer", "email": "farmer@agrismart.ai", "phone": "Registered farmer number", "password": "password123", "role": "Farmer"},
    "buyer@agrismart.ai": {"id": "usr_buyer", "name": "Mandi Buyer", "email": "buyer@agrismart.ai", "phone": "Contact via platform", "password": "password123", "role": "Buyer"},
    "soilagent@agrismart.ai": {"id": "usr_agent", "name": "Soil Agent", "email": "soilagent@agrismart.ai", "phone": "Contact shared after confirmation", "password": "password123", "role": "Soil Agent"},
    "admin@agrismart.ai": {"id": "usr_admin", "name": "AgriSmart Admin", "email": "admin@agrismart.ai", "phone": "Internal admin profile", "password": "password123", "role": "Admin"},
}

MARKET_LISTINGS = [
    {"id": "lst_1", "seller": "Aarav Farmer", "crop": "Wheat", "product_type": "Raw Crop", "quantity": 40, "price": 2240, "quality": "A Grade", "packaging": "Loose", "brand": "Narmada Farms", "location": "Sehore, MP", "demand": "High", "profit_prediction": 89600, "contact": "Send enquiry via platform", "image_url": ""},
    {"id": "lst_2", "seller": "Aarav Farmer", "crop": "Tomato Sauce", "product_type": "Processed Goods", "quantity": 600, "price": 85, "quality": "Premium", "packaging": "500g bottle", "brand": "AgriSmart Fresh", "location": "Bhopal, MP", "demand": "Very High", "profit_prediction": 51000, "contact": "Request callback via platform", "image_url": ""},
]

MANDI_PRICE_SNAPSHOTS = [
    {"crop": "Wheat", "state": "Delhi", "district": "Delhi", "market": "Delhi Mandi", "variety": "HD-2967", "min_price": 2210, "max_price": 2325, "modal_price": 2275, "previous_price": 2240, "season": "Rabi", "unit": "Rs/quintal", "arrival_date": "08/05/2026", "history": [2190, 2215, 2220, 2240, 2255, 2268, 2275]},
    {"crop": "Rice (Paddy)", "state": "Punjab", "district": "Ludhiana", "market": "Punjab Mandi", "variety": "IR-64", "min_price": 2115, "max_price": 2240, "modal_price": 2183, "previous_price": 2160, "season": "Kharif", "unit": "Rs/quintal", "arrival_date": "08/05/2026", "history": [2138, 2144, 2152, 2160, 2172, 2178, 2183]},
    {"crop": "Maize", "state": "Madhya Pradesh", "district": "Bhopal", "market": "MP Mandi", "variety": "Hybrid", "min_price": 1880, "max_price": 2025, "modal_price": 1962, "previous_price": 1995, "season": "Kharif", "unit": "Rs/quintal", "arrival_date": "08/05/2026", "history": [2040, 2025, 2010, 1995, 1988, 1970, 1962]},
    {"crop": "Soybean", "state": "Madhya Pradesh", "district": "Indore", "market": "Indore Mandi", "variety": "JS-335", "min_price": 4620, "max_price": 4840, "modal_price": 4720, "previous_price": 4660, "season": "Kharif", "unit": "Rs/quintal", "arrival_date": "08/05/2026", "history": [4550, 4585, 4620, 4660, 4688, 4705, 4720]},
    {"crop": "Cotton", "state": "Maharashtra", "district": "Nagpur", "market": "Nagpur Mandi", "variety": "BT Cotton", "min_price": 6420, "max_price": 6740, "modal_price": 6580, "previous_price": 6650, "season": "Kharif", "unit": "Rs/quintal", "arrival_date": "08/05/2026", "history": [6810, 6760, 6715, 6650, 6620, 6590, 6580]},
    {"crop": "Tomato", "state": "Delhi", "district": "Delhi", "market": "Azadpur Mandi", "variety": "Local", "min_price": 1620, "max_price": 2040, "modal_price": 1850, "previous_price": 1710, "season": "Zaid", "unit": "Rs/quintal", "arrival_date": "08/05/2026", "history": [1420, 1495, 1580, 1710, 1775, 1815, 1850]},
    {"crop": "Potato", "state": "Uttar Pradesh", "district": "Agra", "market": "Agra Mandi", "variety": "Kufri", "min_price": 980, "max_price": 1190, "modal_price": 1100, "previous_price": 1145, "season": "Rabi", "unit": "Rs/quintal", "arrival_date": "08/05/2026", "history": [1220, 1195, 1180, 1145, 1130, 1110, 1100]},
    {"crop": "Onion", "state": "Maharashtra", "district": "Nashik", "market": "Lasalgaon Mandi", "variety": "Red", "min_price": 2260, "max_price": 2680, "modal_price": 2450, "previous_price": 2385, "season": "Rabi", "unit": "Rs/quintal", "arrival_date": "08/05/2026", "history": [2290, 2315, 2340, 2385, 2410, 2435, 2450]},
]

INPUT_SHOPS = [
    {"id": "shop_1", "name": "IFFCO Kisan Seva Kendra", "type": "Fertilizer + Seeds", "location": "Bhopal, Madhya Pradesh", "distance_km": 4.8, "phone": "Request callback", "hours": "9 AM - 7 PM"},
    {"id": "shop_2", "name": "Krishi Seva Agro Mart", "type": "Pesticides + Tools", "location": "Sehore Road, Bhopal", "distance_km": 7.2, "phone": "Send enquiry", "hours": "8 AM - 8 PM"},
    {"id": "shop_3", "name": "Agri Machinery Custom Hiring Center", "type": "Equipment Rental", "location": "Mandideep, MP", "distance_km": 18.5, "phone": "Contact via platform", "hours": "10 AM - 6 PM"},
    {"id": "shop_4", "name": "Organic Input Producer Group", "type": "Organic Fertilizer", "location": "Raisen Road, Bhopal", "distance_km": 11.4, "phone": "Request callback", "hours": "9 AM - 5 PM"},
]

FARM_INPUT_PRODUCTS = [
    {"id": "inp_1", "category": "Seeds", "name": "Wheat Seed HD-3086", "supplier": "ICAR Seed Partner", "price": 225, "unit": "10 kg bag", "rating": 4.6, "purpose": "High-yield wheat sowing with rust tolerance.", "crops": ["Wheat"], "dosage": "100 kg seed per hectare", "shop_id": "shop_1"},
    {"id": "inp_2", "category": "Seeds", "name": "Tomato Hybrid F1 Arka Rakshak", "supplier": "IIHR Partner", "price": 850, "unit": "10 g packet", "rating": 4.8, "purpose": "Hybrid tomato seed for disease resistant cultivation.", "crops": ["Tomato"], "dosage": "70-80 g per acre nursery", "shop_id": "shop_1"},
    {"id": "inp_3", "category": "Fertilizers", "name": "DAP Fertilizer 18-46-0", "supplier": "IFFCO", "price": 1350, "unit": "50 kg bag", "rating": 4.7, "purpose": "Phosphorus boost for root development.", "crops": ["Wheat", "Rice", "Maize"], "dosage": "Soil-test based basal dose", "shop_id": "shop_1"},
    {"id": "inp_4", "category": "Fertilizers", "name": "MOP Potash 0-0-60", "supplier": "Fertilizer Distributor", "price": 1700, "unit": "50 kg bag", "rating": 4.5, "purpose": "Potassium support for grain filling and fruit quality.", "crops": ["Wheat", "Tomato", "Potato"], "dosage": "Use after potassium deficiency check", "shop_id": "shop_1"},
    {"id": "inp_4a", "category": "Fertilizers", "name": "Urea Fertilizer", "supplier": "IFFCO", "price": 270, "unit": "10 kg pack", "rating": 4.7, "purpose": "Nitrogen correction for leaf growth and early crop vigor.", "crops": ["Wheat", "Maize", "Rice"], "dosage": "Use exactly as per soil prescription", "shop_id": "shop_1"},
    {"id": "inp_4b", "category": "Fertilizers", "name": "Zinc Sulphate", "supplier": "Agri Micronutrient Supplier", "price": 450, "unit": "5 kg pack", "rating": 4.5, "purpose": "Corrects zinc deficiency and supports crop growth.", "crops": ["Wheat", "Rice", "Maize"], "dosage": "Apply only after soil test shows zinc deficiency", "shop_id": "shop_1"},
    {"id": "inp_4c", "category": "Fertilizers", "name": "Borax Micronutrient", "supplier": "Agri Micronutrient Supplier", "price": 240, "unit": "2 kg pack", "rating": 4.4, "purpose": "Boron correction for flowering and fruit set.", "crops": ["Vegetables", "Oilseeds", "Fruits"], "dosage": "Use carefully as per soil recommendation", "shop_id": "shop_1"},
    {"id": "inp_4d", "category": "Fertilizers", "name": "Ferrous Sulphate", "supplier": "Agri Micronutrient Supplier", "price": 450, "unit": "10 kg pack", "rating": 4.3, "purpose": "Iron correction where soil test shows low iron.", "crops": ["Vegetables", "Pulses", "Oilseeds"], "dosage": "Follow soil prescription and local agronomist advice", "shop_id": "shop_1"},
    {"id": "inp_4e", "category": "Fertilizers", "name": "Magnesium Sulphate", "supplier": "Agri Micronutrient Supplier", "price": 550, "unit": "10 kg pack", "rating": 4.4, "purpose": "Magnesium correction for chlorophyll and crop vigor.", "crops": ["All crops"], "dosage": "Use only when deficiency is reported", "shop_id": "shop_1"},
    {"id": "inp_5", "category": "Organic Fertilizer", "name": "Vermicompost Premium", "supplier": "Organic Input Producer Group", "price": 420, "unit": "25 kg bag", "rating": 4.7, "purpose": "Improves soil carbon, microbial life and moisture retention.", "crops": ["All crops"], "dosage": "1-2 tons per acre", "shop_id": "shop_4"},
    {"id": "inp_6", "category": "Organic Fertilizer", "name": "Neem Cake", "supplier": "Bio Input Collective", "price": 650, "unit": "25 kg bag", "rating": 4.4, "purpose": "Organic soil amendment with nematode suppression support.", "crops": ["Vegetables", "Pulses", "Oilseeds"], "dosage": "100-200 kg per acre", "shop_id": "shop_4"},
    {"id": "inp_7", "category": "Pesticides", "name": "Neem Oil 1500 ppm", "supplier": "Krishi Seva", "price": 540, "unit": "1 litre", "rating": 4.5, "purpose": "Botanical pest control for sucking pests.", "crops": ["Tomato", "Cotton", "Vegetables"], "dosage": "3-5 ml per litre water", "shop_id": "shop_2"},
    {"id": "inp_8", "category": "Pesticides", "name": "Bio Fungicide Trichoderma", "supplier": "Bio Input Lab", "price": 290, "unit": "1 kg pack", "rating": 4.6, "purpose": "Soil-borne fungal disease management.", "crops": ["All crops"], "dosage": "Mix with compost/FYM before application", "shop_id": "shop_2"},
    {"id": "inp_9", "category": "Tools", "name": "Soil pH + Moisture Meter", "supplier": "Agri Tools India", "price": 780, "unit": "1 unit", "rating": 4.3, "purpose": "Quick field reading before irrigation and nutrient decisions.", "crops": ["All crops"], "dosage": "Use at 4-5 points per field", "shop_id": "shop_2"},
    {"id": "inp_10", "category": "Tools", "name": "Manual Seed Drill", "supplier": "Farm Implement Center", "price": 4200, "unit": "1 unit", "rating": 4.4, "purpose": "Line sowing to reduce seed wastage.", "crops": ["Wheat", "Pulses", "Maize"], "dosage": "Suitable for small plots", "shop_id": "shop_3"},
    {"id": "inp_11", "category": "Equipment", "name": "Battery Sprayer 16L", "supplier": "Krishi Seva Agro Mart", "price": 3200, "unit": "1 unit", "rating": 4.6, "purpose": "Uniform pesticide, micronutrient and bio-input spraying.", "crops": ["All crops"], "dosage": "Calibrate nozzle before spray", "shop_id": "shop_2"},
    {"id": "inp_12", "category": "Equipment", "name": "Mini Power Weeder Rental", "supplier": "Custom Hiring Center", "price": 900, "unit": "per day", "rating": 4.5, "purpose": "Fast interculture and weed control for small farms.", "crops": ["Vegetables", "Maize", "Soybean"], "dosage": "Book 1 day per 2-3 acres", "shop_id": "shop_3"},
]

HOME_INPUT_GUIDES = [
    {"title": "Vermicompost at Home", "category": "Organic Fertilizer", "time": "45-60 days", "materials": ["Cow dung", "Crop residue", "Earthworms", "Shade bed"], "steps": ["Prepare shaded bed", "Layer dung and dry biomass", "Release earthworms after cooling", "Maintain moisture", "Harvest dark granular compost"], "use": "Apply around root zone or mix with soil before sowing."},
    {"title": "Jeevamrit Bio Nutrient", "category": "Organic Fertilizer", "time": "5-7 days", "materials": ["Cow dung", "Cow urine", "Jaggery", "Pulse flour", "Soil"], "steps": ["Mix ingredients in drum", "Stir daily clockwise and anticlockwise", "Keep covered in shade", "Dilute before field application"], "use": "Use as microbial soil booster through irrigation water."},
    {"title": "Neem Leaf Pest Spray", "category": "Pesticides", "time": "24 hours", "materials": ["Neem leaves/seeds", "Water", "Mild soap"], "steps": ["Crush neem material", "Soak overnight", "Filter solution", "Add mild soap as spreader", "Spray in evening"], "use": "Use for early pest pressure; avoid spraying in harsh sun."},
]

SOIL_REQUESTS = [
    {
        "id": "soil_1",
        "farmer": "Aarav Farmer",
        "village": "Sehore",
        "location": "Sehore, Madhya Pradesh",
        "soil_type": "Black cotton soil",
        "crop": "Wheat",
        "test_types": ["Standard NPK Analysis", "Full Micronutrient Panel", "Organic Matter Analysis"],
        "agent": "Ravi Verma",
        "agent_phone": "Agent phone will be sent by SMS after approval",
        "lab": "ICAR Soil Testing Lab, Bhopal",
        "status": "Lab Testing",
        "timeline": ["Booked & Confirmed", "Agent Assigned", "Sample Collection", "Lab Testing"],
        "report_eta": "24 hours",
    }
]

RESEARCH_REPORTS = [
    {"id": "rep_1", "title": "Central India Wheat Profit Outlook", "category": "Market", "score": 92, "summary": "Processing wheat into branded atta has stronger demand than raw mandi sale in Tier-2 cities.", "insights": ["Retail atta margins remain above 45%.", "Storage for 21-35 days improves bargaining power.", "Small mills within 40 km reduce logistics cost."]},
    {"id": "rep_2", "title": "Tomato Value Addition Window", "category": "Processing", "score": 88, "summary": "Tomato sauce and puree reduce distress sale risk during harvest glut.", "insights": ["Paste has better shelf life.", "Local restaurants create steady demand.", "Quality sorting improves final product margin."]},
    {"id": "rep_3", "title": "Climate Stress Advisory", "category": "Climate", "score": 81, "summary": "High humidity weeks need disease scouting and delayed spray scheduling.", "insights": ["Morning irrigation lowers heat shock.", "Avoid spray before rain windows.", "Mulching reduces water loss."]},
]

TRENDING_OPPORTUNITIES = [
    {"name": "Mushroom Farming", "badge": "High Profit Opportunity", "investment": "Rs 35k-80k", "profit": "Rs 45k-1.2L per cycle", "land": "500-1000 sq ft", "climate": "Cool, humid, indoor", "difficulty": "Medium", "roi": "2.1x", "water": "Low", "demand": "Very High", "why": "Restaurants, hotels and urban consumers need fresh mushrooms year-round.", "guide": ["Prepare clean room and racks", "Buy quality spawn", "Maintain humidity", "Harvest in 25-35 days", "Sell to hotels and retail buyers"]},
    {"name": "Saffron Farming", "badge": "Premium Niche", "investment": "Rs 2L-5L", "profit": "Rs 4L-9L seasonal", "land": "0.25 acre or polyhouse", "climate": "Cold/dry or controlled", "difficulty": "High", "roi": "1.8x", "water": "Low", "demand": "High", "why": "High-value spice with strong medicinal and food demand.", "guide": ["Check climate feasibility", "Source quality corms", "Use raised beds", "Dry stigmas carefully", "Sell as branded premium spice"]},
    {"name": "Dragon Fruit", "badge": "Growing Demand", "investment": "Rs 3L-6L/acre", "profit": "Rs 4L-8L/year after maturity", "land": "1 acre scalable", "climate": "Warm, semi-arid", "difficulty": "Medium", "roi": "1.7x", "water": "Low", "demand": "High", "why": "Low water fruit crop with increasing urban demand.", "guide": ["Install poles", "Plant cuttings", "Use drip irrigation", "Prune canopy", "Market premium fruit"]},
    {"name": "Hydroponics", "badge": "Smart Farming", "investment": "Rs 1.5L-8L", "profit": "Rs 50k-2L/month", "land": "Rooftop/polyhouse", "climate": "Controlled", "difficulty": "High", "roi": "2.4x", "water": "Very Low", "demand": "Very High", "why": "Fresh pesticide-light greens command premium prices near cities.", "guide": ["Choose leafy greens", "Set nutrient system", "Monitor pH/EC", "Harvest weekly", "Sell subscription packs"]},
    {"name": "Medicinal Plants", "badge": "Contract Farming", "investment": "Rs 40k-1.2L/acre", "profit": "Rs 1L-3L/acre", "land": "1 acre+", "climate": "Crop-specific", "difficulty": "Medium", "roi": "1.9x", "water": "Medium", "demand": "High", "why": "Ayurveda and nutraceutical buyers need traceable raw material.", "guide": ["Select ashwagandha/tulsi", "Verify buyer contract", "Use organic protocol", "Dry properly", "Sell graded material"]},
    {"name": "Solar Farming Integration", "badge": "Dual Income", "investment": "Project based", "profit": "Power + crop income", "land": "Open farms", "climate": "High sunlight", "difficulty": "Medium", "roi": "Long-term", "water": "Low", "demand": "Rising", "why": "Agri-voltaics can add energy revenue while protecting selected crops.", "guide": ["Check DISCOM/scheme", "Design panel spacing", "Grow shade-tolerant crops", "Monitor yield", "Sell power surplus"]},
]

DISEASE_LIBRARY = [
    {"disease": "Leaf Blight", "confidence": 91, "treatment": "Remove badly affected leaves, improve airflow, avoid overhead irrigation and spray a copper-based fungicide if spread continues.", "pesticide": "Copper Oxychloride 50 WP", "quantity_per_acre": "500-700 g per acre in 200 litres water", "severity": "Medium"},
    {"disease": "Powdery Mildew", "confidence": 88, "treatment": "Spray sulphur-based fungicide during cool hours, reduce dense canopy and avoid excess nitrogen.", "pesticide": "Wettable Sulphur 80 WP", "quantity_per_acre": "1 kg per acre in 200 litres water", "severity": "Medium"},
    {"disease": "Rust", "confidence": 86, "treatment": "Use resistant varieties next season, remove volunteer hosts and apply triazole fungicide after local agronomist advice.", "pesticide": "Propiconazole 25 EC", "quantity_per_acre": "200 ml per acre in 200 litres water", "severity": "High"},
    {"disease": "Healthy Crop", "confidence": 94, "treatment": "No disease pattern detected in this demo inference. Continue weekly scouting and balanced nutrition.", "pesticide": "No pesticide required", "quantity_per_acre": "0", "severity": "Low"},
]

PROCESSING_KNOWLEDGE = {
    "wheat": [
        {"name": "Flour (Atta)", "multiplier": 1.65, "cost": 380, "demand": "Very High", "steps": ["Cleaning", "Grinding", "Sieving", "Packaging"], "machines": ["Cleaner", "Stone mill", "Sealer"], "setup_cost": 85000, "time": "1 day", "skill": "Medium"},
        {"name": "Bread", "multiplier": 2.75, "cost": 1150, "demand": "High", "steps": ["Milling", "Dough mixing", "Baking", "Packing"], "machines": ["Mixer", "Oven", "Packaging unit"], "setup_cost": 240000, "time": "2 days", "skill": "High"},
        {"name": "Biscuits", "multiplier": 3.1, "cost": 1320, "demand": "High", "steps": ["Milling", "Mixing", "Baking", "Brand packaging"], "machines": ["Mixer", "Rotary oven", "Sealer"], "setup_cost": 310000, "time": "2-3 days", "skill": "High"},
    ],
    "tomato": [
        {"name": "Sauce", "multiplier": 3.2, "cost": 620, "demand": "Very High", "steps": ["Washing", "Pulping", "Cooking", "Bottling"], "machines": ["Pulper", "Steam kettle", "Bottle sealer"], "setup_cost": 180000, "time": "1-2 days", "skill": "Medium"},
        {"name": "Ketchup", "multiplier": 3.8, "cost": 780, "demand": "High", "steps": ["Sorting", "Pulping", "Seasoning", "Bottling"], "machines": ["Pulper", "Blender", "Filler"], "setup_cost": 220000, "time": "2 days", "skill": "Medium"},
        {"name": "Paste", "multiplier": 2.9, "cost": 480, "demand": "High", "steps": ["Pulping", "Concentration", "Sterilizing", "Packing"], "machines": ["Pulper", "Evaporator", "Retort"], "setup_cost": 260000, "time": "2 days", "skill": "High"},
    ],
    "milk": [
        {"name": "Paneer", "multiplier": 2.1, "cost": 18, "demand": "Very High", "steps": ["Boiling", "Coagulation", "Pressing", "Chilling"], "machines": ["Boiler", "Paneer press", "Cold storage"], "setup_cost": 120000, "time": "Same day", "skill": "Medium"},
        {"name": "Cheese", "multiplier": 3.4, "cost": 35, "demand": "Medium", "steps": ["Pasteurizing", "Culturing", "Pressing", "Aging"], "machines": ["Pasteurizer", "Cheese vat", "Cold room"], "setup_cost": 420000, "time": "7-30 days", "skill": "High"},
        {"name": "Ghee", "multiplier": 2.7, "cost": 22, "demand": "High", "steps": ["Cream separation", "Churning", "Heating", "Packing"], "machines": ["Separator", "Kettle", "Filler"], "setup_cost": 180000, "time": "1 day", "skill": "Medium"},
    ],
}


def payload():
    return request.get_json(silent=True) or {}


def number(data, key, default=None):
    value = data.get(key, default)
    if value in (None, ""):
        if default is None:
            raise ValueError(f"Missing required field: {key}")
        return float(default)
    return float(value)


def api_error(message, status=400):
    return jsonify({"error": message}), status


FERTILIZER_COSTS = {
    "Urea": 27,
    "DAP": 35,
    "Potash": 32,
    "Zinc Sulphate": 90,
    "Ferrous Sulphate": 45,
    "Borax": 120,
    "Magnesium Sulphate": 55,
}


def fertilizer_item(nutrient, fertilizer, dose, farm_size, timing, reason):
    total = round(dose * farm_size, 2)
    return {
        "nutrient": nutrient,
        "deficiency": "Low",
        "fertilizer": fertilizer,
        "dosePerHectareKg": dose,
        "totalRequiredKg": total,
        "timing": timing,
        "estimatedCost": round(total * FERTILIZER_COSTS[fertilizer], 2),
        "reason": reason,
    }


def enriched_mandi_row(row):
    change = row["modal_price"] - row["previous_price"]
    history_labels = ["D-6", "D-5", "D-4", "D-3", "D-2", "Yesterday", "Today"]
    return {
        **row,
        "change": change,
        "change_percent": round((change / max(row["previous_price"], 1)) * 100, 2),
        "trend": "up" if change >= 0 else "down",
        "history": [{"day": label, "price": price} for label, price in zip(history_labels, row["history"])],
    }


def fetch_live_mandi_prices(filters):
    api_key = os.getenv("DATA_GOV_API_KEY", "").strip()
    if not api_key:
        return None
    params = {
        "api-key": api_key,
        "format": "json",
        "limit": 60,
    }
    if filters.get("crop"):
        params["filters[commodity]"] = filters["crop"]
    if filters.get("state"):
        params["filters[state]"] = filters["state"]
    if filters.get("market"):
        params["filters[market]"] = filters["market"]
    url = "https://api.data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi?" + urllib.parse.urlencode(params)
    try:
        with urllib.request.urlopen(url, timeout=6) as response:
            payload_data = json.loads(response.read().decode("utf-8"))
    except Exception:
        app.logger.exception("Live mandi price fetch failed")
        return None

    records = payload_data.get("records") or []
    rows = []
    for record in records:
        modal = float(record.get("modal_price") or record.get("Modal_Price") or 0)
        if modal <= 0:
            continue
        previous = round(modal * 0.985, 2)
        history = [round(modal * factor, 2) for factor in [0.94, 0.955, 0.967, 0.985, 0.992, 0.997, 1]]
        rows.append(enriched_mandi_row({
            "crop": record.get("commodity") or "Commodity",
            "state": record.get("state") or "",
            "district": record.get("district") or "",
            "market": record.get("market") or "",
            "variety": record.get("variety") or "FAQ",
            "min_price": float(record.get("min_price") or 0),
            "max_price": float(record.get("max_price") or 0),
            "modal_price": modal,
            "previous_price": previous,
            "season": "Live",
            "unit": "Rs/quintal",
            "arrival_date": record.get("arrival_date") or "",
            "history": history,
        }))
    return rows or None


def b64url(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def sign_token(user):
    header = b64url(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())
    claims = b64url(json.dumps({"sub": user["id"], "email": user["email"], "name": user["name"], "role": user["role"], "iat": int(time.time()), "exp": int(time.time()) + 43200}).encode())
    signing_input = f"{header}.{claims}"
    signature = hmac.new(JWT_SECRET.encode(), signing_input.encode(), hashlib.sha256).digest()
    return f"{signing_input}.{b64url(signature)}"


def public_user(user):
    return {key: user.get(key, "") for key in ("id", "name", "email", "phone", "role")}


def farmer_profile(user=None):
    return {
        "name": (user or {}).get("name", "Aarav Farmer"),
        "phone": (user or {}).get("phone", "Registered farmer number"),
        "village": "Sehore",
        "district": "Bhopal Rural",
        "land_size": "4.5 acres",
        "main_crop": "Wheat",
        "soil_test_history": [
            {"date": "08/05/2026", "score": 72, "status": "Nitrogen low"},
            {"date": "21/04/2026", "score": 81, "status": "Balanced"},
        ],
        "last_recommendation": "Apply nitrogen correction, then process wheat into flour if mandi price stays below Rs 2,350/quintal.",
    }


def processing_options(crop, quantity, market_price):
    knowledge = PROCESSING_KNOWLEDGE.get(crop.strip().lower()) or [
        {"name": "Cleaned and Graded Pack", "multiplier": 1.45, "cost": 260, "demand": "Medium", "steps": ["Cleaning", "Grading", "Packing"], "machines": ["Grader", "Sealer"], "setup_cost": 65000, "time": "1 day", "skill": "Low"}
    ]
    raw_income = market_price * quantity
    options = []
    for item in knowledge:
        revenue = market_price * item["multiplier"] * quantity
        cost = item["cost"] * quantity
        profit = revenue - cost
        options.append({**item, "expected_selling_price": round(market_price * item["multiplier"], 2), "processing_cost": round(cost, 2), "revenue": round(revenue, 2), "profit": round(profit, 2), "profit_increase": round(((profit - raw_income) / max(raw_income, 1)) * 100, 1)})
    best = max(options, key=lambda item: item["profit"])
    decision = "Process First" if best["profit_increase"] > 25 else "Sell Now"
    if best["demand"] == "Medium" and best["profit_increase"] < 35:
        decision = "Store"
    return raw_income, options, best, decision


@app.route("/")
def home():
    return jsonify({"message": "AgriSmart AI Backend Running", "gemini_ready": bool(gemini_model), "routes": ["/auth/login", "/auth/signup", "/analyze", "/upload-soil-report", "/predict-crop", "/ai-chat", "/weather", "/weather-intelligence", "/process-crop", "/assign-agent", "/offline-sms", "/disease-detect", "/market-predict", "/marketplace/listings", "/farm-inputs", "/mandi-prices", "/soil-requests", "/research", "/research-insights"]})


@app.route("/auth/login", methods=["POST"])
def login():
    data = payload()
    phone = (data.get("phone") or "").strip()
    otp = (data.get("otp") or "").strip()
    if phone:
        if otp != "123456":
            return api_error("Invalid OTP. Use 123456 for the demo.", 401)
        role = data.get("role") or "Farmer"
        user = {"id": f"usr_phone_{hashlib.sha1(phone.encode()).hexdigest()[:8]}", "name": data.get("name") or "Phone Farmer", "email": data.get("email") or "", "phone": phone, "password": "", "role": role}
        return jsonify({"token": sign_token(user), "user": public_user(user)})
    user = USERS.get((data.get("email") or "").strip().lower())
    if not user or user["password"] != (data.get("password") or ""):
        return api_error("Invalid email or password", 401)
    return jsonify({"token": sign_token(user), "user": public_user(user)})


@app.route("/auth/signup", methods=["POST"])
def signup():
    data = payload()
    email = (data.get("email") or "").strip().lower()
    phone = (data.get("phone") or "").strip()
    if not email and not phone:
        return api_error("Phone number or email is required")
    user_key = email or f"phone:{phone}"
    if user_key in USERS:
        return api_error("Account already exists", 409)
    user = {"id": f"usr_{uuid.uuid4().hex[:8]}", "name": data.get("name") or "AgriSmart User", "email": email, "phone": phone, "password": data.get("password") or "", "role": data.get("role") or "Farmer"}
    USERS[user_key] = user
    return jsonify({"token": sign_token(user), "user": public_user(user)}), 201


@app.route("/analyze", methods=["POST"])
def analyze():
    try:
        data = payload()
        nitrogen, phosphorus, potassium, ph = number(data, "nitrogen"), number(data, "phosphorus"), number(data, "potassium"), number(data, "ph")
        farm_size = max(number(data, "farm_size_hectare", 1), 0.1)
        moisture = number(data, "moisture", 45)
        temperature = number(data, "temperature", 28)
        rainfall = number(data, "rainfall", 650)
        zinc = number(data, "zinc", 1.2)
        iron = number(data, "iron", 3.5)
        boron = number(data, "boron", 0.7)
        magnesium = number(data, "magnesium", 2.4)
        score = 100
        suggestions = []
        deficiencies = []
        fertilizer_plan = []
        checks = [
            (nitrogen < 40, 20, "Nitrogen is low. Apply urea or nitrogen-rich compost.", "Nitrogen"),
            (phosphorus < 40, 20, "Phosphorus is low. Use DAP or bone meal.", "Phosphorus"),
            (potassium < 40, 20, "Potassium is low. Add potash.", "Potassium"),
            (zinc < 1, 8, "Zinc is low. Apply zinc sulphate.", "Zinc"),
            (iron < 3, 8, "Iron is low. Apply ferrous sulphate.", "Iron"),
            (boron < 0.5, 8, "Boron is low. Use borax carefully in micro dose.", "Boron"),
            (magnesium < 2, 8, "Magnesium is low. Apply magnesium sulphate.", "Magnesium"),
            (ph < 6, 15, "Soil is acidic. Add agricultural lime.", "pH"),
            (ph > 7.5, 15, "Soil is alkaline. Add organic compost or gypsum after local advice.", "pH"),
        ]
        for condition, penalty, suggestion, nutrient in checks:
            if condition:
                score -= penalty
                suggestions.append(suggestion)
                deficiencies.append({"nutrient": nutrient, "status": "Low" if nutrient != "pH" else "Correction Needed", "message": suggestion})
        if nitrogen < 40:
            fertilizer_plan.append(fertilizer_item("Nitrogen", "Urea", 45, farm_size, "Apply in 2 split doses during early growth stage", "Nitrogen is below optimal threshold and may reduce yield."))
        if phosphorus < 40:
            fertilizer_plan.append(fertilizer_item("Phosphorus", "DAP", 25, farm_size, "Apply as basal dose before sowing or early growth", "Phosphorus supports root growth and early crop establishment."))
        if potassium < 40:
            fertilizer_plan.append(fertilizer_item("Potassium", "Potash", 20, farm_size, "Apply during basal dose or before flowering depending on crop", "Potassium improves grain filling, stress tolerance and crop quality."))
        if zinc < 1:
            fertilizer_plan.append(fertilizer_item("Zinc", "Zinc Sulphate", 5, farm_size, "Apply once as soil application before irrigation", "Zinc deficiency can reduce tillering and leaf growth."))
        if iron < 3:
            fertilizer_plan.append(fertilizer_item("Iron", "Ferrous Sulphate", 10, farm_size, "Apply as soil application or foliar correction after expert confirmation", "Iron deficiency can cause chlorosis and weak photosynthesis."))
        if boron < 0.5:
            fertilizer_plan.append(fertilizer_item("Boron", "Borax", 2, farm_size, "Apply carefully in micro dose; do not overdose", "Boron supports flowering, fruiting and cell development."))
        if magnesium < 2:
            fertilizer_plan.append(fertilizer_item("Magnesium", "Magnesium Sulphate", 10, farm_size, "Apply during vegetative stage or as advised for crop", "Magnesium supports chlorophyll and plant energy production."))
        total_cost = round(sum(item["estimatedCost"] for item in fertilizer_plan), 2)
        irrigation_advice = "Moisture is low. Irrigate lightly before fertilizer application." if moisture < 35 else "Moisture is adequate. Avoid excess irrigation before rain." if rainfall > 800 else "Maintain normal irrigation; apply fertilizer after light watering."
        ph_advice = "Apply agricultural lime after soil expert confirmation." if ph < 6 else "Use organic compost or gypsum after expert confirmation." if ph > 7.5 else "pH is suitable for most crops."
        expected_yield = min(24, 6 + len(fertilizer_plan) * 3)
        status = soil_model.predict(pd.DataFrame([[nitrogen, phosphorus, potassium, ph]], columns=SOIL_FEATURES))[0]
        return jsonify({
            "score": max(score, 0),
            "status": str(status),
            "deficiencies": deficiencies,
            "suggestions": suggestions or ["Soil profile is balanced. Maintain organic matter and irrigation rhythm."],
            "fertilizerPlan": fertilizer_plan,
            "totalEstimatedCost": total_cost,
            "expectedYieldImprovement": f"+{expected_yield}%",
            "irrigationAdvice": irrigation_advice,
            "phAdvice": ph_advice,
            "farmSizeHectare": farm_size,
            "climateContext": {"moisture": moisture, "temperature": temperature, "rainfall": rainfall},
        })
    except ValueError as exc:
        return api_error(str(exc))
    except Exception as exc:
        app.logger.exception("Soil analysis failed")
        return api_error(f"Soil analysis failed: {exc}", 500)


@app.route("/upload-soil-report", methods=["POST"])
def upload_soil_report():
    allowed_extensions = {"pdf", "png", "jpg", "jpeg"}
    try:
        if "report" not in request.files:
            return api_error("Soil report file is required")
        report = request.files["report"]
        filename = Path(report.filename or "").name
        if not filename:
            return api_error("Invalid file name")
        extension = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
        if extension not in allowed_extensions:
            return api_error("Unsupported file type. Upload PDF, PNG, JPG or JPEG only.", 415)

        report.seek(0, os.SEEK_END)
        size = report.tell()
        report.seek(0)
        if size > app.config["MAX_CONTENT_LENGTH"]:
            return api_error("File is too large. Please upload a report below 8 MB.", 413)

        return jsonify({
            "success": True,
            "filename": filename,
            "message": "Report uploaded successfully. Manual verification required for this prototype.",
            "extractedData": None,
            "prototype": True,
        })
    except Exception as exc:
        app.logger.exception("Soil report upload failed")
        return api_error(f"Soil report upload failed: {exc}", 500)


@app.route("/predict-crop", methods=["POST"])
def predict_crop():
    try:
        data = payload()
        nitrogen, phosphorus, potassium, ph = number(data, "nitrogen"), number(data, "phosphorus"), number(data, "potassium"), number(data, "ph")
        temperature, humidity, rainfall = number(data, "temperature", 28), number(data, "humidity", 65), number(data, "rainfall", 800)
        crop = crop_model.predict(pd.DataFrame([[nitrogen, phosphorus, potassium, ph]], columns=CROP_FEATURES))[0]
        micronutrients = []
        for key, minimum, message in [("iron", 3, "Iron deficiency detected. Use ferrous sulphate foliar spray."), ("zinc", 1, "Zinc deficiency detected. Apply zinc sulphate."), ("boron", .5, "Boron deficiency detected. Use borax in micro doses."), ("magnesium", 2, "Magnesium deficiency detected. Add Epsom salt.")]:
            if number(data, key, minimum) < minimum:
                micronutrients.append(message)
        climate_notes = []
        if temperature > 35:
            climate_notes.append("High heat stress risk. Schedule irrigation during early morning.")
        if humidity > 85:
            climate_notes.append("High humidity can increase fungal disease pressure.")
        if rainfall < 350:
            climate_notes.append("Rainfall is low. Prefer drip irrigation and mulching.")
        return jsonify({"crop": str(crop), "confidence": 91, "suitability": 91, "profit_estimate": 72000, "water_need": "Medium", "growth_time": "95-125 days", "micronutrients": micronutrients, "climate_notes": climate_notes})
    except ValueError as exc:
        return api_error(str(exc))
    except Exception as exc:
        app.logger.exception("Crop prediction failed")
        return api_error(f"Crop prediction failed: {exc}", 500)


def build_weather_decisions(current, forecast, crop="Wheat"):
    rain_probability = float(current.get("rainProbability", 0))
    temperature = float(current.get("temperature", 0))
    humidity = float(current.get("humidity", 0))
    wind = float(current.get("wind", 0))
    heavy_rain = max(day.get("rainProbability", 0) for day in forecast[:3]) >= 70
    dry_days = [day for day in forecast[:3] if day.get("rainProbability", 0) < 35 and day.get("rainfallMm", 0) < 2]

    if rain_probability > 60:
        irrigation = {
            "level": "Avoid",
            "title": "Avoid irrigation today",
            "detail": "Rain probability is high, so irrigation may waste water and increase disease pressure.",
            "waterSavingLitres": 900,
        }
    elif temperature > 35 and rain_probability < 30:
        irrigation = {
            "level": "Required",
            "title": "Irrigate in early morning",
            "detail": "High temperature and low rain probability may stress the crop.",
            "waterSavingLitres": 0,
        }
    else:
        irrigation = {
            "level": "Monitor",
            "title": "Light irrigation only if soil is dry",
            "detail": "Weather is moderate. Check soil moisture before watering.",
            "waterSavingLitres": 350,
        }

    rain_soon = forecast[0].get("rainProbability", rain_probability) > 55 or forecast[0].get("rainfallMm", 0) > 2
    high_wind = wind >= 18
    spray = {
        "level": "Postpone" if rain_soon or high_wind else "Safe",
        "title": "Postpone pesticide spray" if rain_soon else "Avoid spraying in high wind" if high_wind else "Safe spray window available",
        "detail": "Rain within 24 hours may wash pesticide away." if rain_soon else "Wind may cause spray drift and uneven coverage." if high_wind else "Spray in the calm early morning or evening window.",
        "safeWindow": "Tomorrow 6 AM - 8 AM" if rain_soon or high_wind else "Today 5 PM - 7 PM",
    }

    fertilizer = {
        "level": "Delay" if heavy_rain else "Good",
        "title": "Delay urea/fertilizer application" if heavy_rain else "Fertilizer window is good",
        "detail": "Heavy rain may cause nutrient leaching and fertilizer loss." if heavy_rain else "Apply after light irrigation or when soil has mild moisture.",
        "bestWindow": "After rain stops and field drains" if heavy_rain else "Today evening or tomorrow morning",
    }

    fungal_high = humidity > 75 and 20 <= temperature <= 30
    disease = {
        "level": "High" if fungal_high else "Medium" if humidity > 65 else "Low",
        "title": "Fungal disease risk high" if fungal_high else "Disease risk moderate" if humidity > 65 else "Disease risk low",
        "detail": "High humidity and mild temperature can trigger fungal spread." if fungal_high else "Scout leaves and avoid dense wet canopy." if humidity > 65 else "Continue weekly scouting.",
        "preventiveAction": "Improve airflow, avoid overhead irrigation and inspect lower leaves.",
    }

    harvest = {
        "level": "Good" if len(dry_days) >= 2 else "Delay",
        "title": "Good Harvest Window" if len(dry_days) >= 2 else "Delay harvest if possible",
        "detail": "Next 2-3 days look mostly dry." if len(dry_days) >= 2 else "Rain risk may reduce quality and storage life.",
        "window": "Next 48-72 hours" if len(dry_days) >= 2 else "After rain clears",
    }

    market = {
        "level": "Hold" if heavy_rain else "Sell Now" if crop.lower() in ("tomato", "vegetables") and not heavy_rain else "Monitor",
        "title": "Possible supply disruption" if heavy_rain else "Stable market weather signal",
        "detail": "Heavy rain may reduce arrivals and lift prices; hold if storage is available." if heavy_rain else "No major weather disruption. Sell per current mandi signal.",
        "crop": crop,
    }

    return irrigation, spray, fertilizer, disease, harvest, market


WEATHER_FALLBACKS = {
    "bhopal": {"location": "Bhopal, Madhya Pradesh", "temperature": 29, "condition": "Cloudy", "humidity": 68, "windSpeed": 12, "rainChance": 58, "feelsLike": 31},
    "indore": {"location": "Indore, Madhya Pradesh", "temperature": 30, "condition": "Partly Cloudy", "humidity": 61, "windSpeed": 14, "rainChance": 34, "feelsLike": 32},
    "nagpur": {"location": "Nagpur, Maharashtra", "temperature": 36, "condition": "Hot and Dry", "humidity": 38, "windSpeed": 10, "rainChance": 18, "feelsLike": 39},
    "pune": {"location": "Pune, Maharashtra", "temperature": 28, "condition": "Clear", "humidity": 54, "windSpeed": 11, "rainChance": 22, "feelsLike": 29},
    "delhi": {"location": "Delhi, India", "temperature": 37, "condition": "Hot", "humidity": 32, "windSpeed": 18, "rainChance": 12, "feelsLike": 40},
    "sehore": {"location": "Sehore, Madhya Pradesh", "temperature": 30, "condition": "Cloudy", "humidity": 66, "windSpeed": 13, "rainChance": 52, "feelsLike": 32},
}


def fallback_weather_for_location(location):
    key = (location or "Bhopal").strip().lower()
    if key in WEATHER_FALLBACKS:
        return {**WEATHER_FALLBACKS[key]}
    return None


def simple_weather_advisory(weather):
    temperature = float(weather.get("temperature", 0))
    humidity = float(weather.get("humidity", 0))
    wind = float(weather.get("windSpeed", 0))
    rain = float(weather.get("rainChance", 0))
    actions = []
    if rain >= 55:
        actions.append("Avoid irrigation and pesticide spray because rain may wash inputs away.")
    if temperature >= 35 and rain < 30:
        actions.append("Irrigate in early morning or evening to reduce heat stress.")
    if humidity >= 75:
        actions.append("Fungal disease risk may increase; scout leaves and improve airflow.")
    if wind >= 18:
        actions.append("Avoid pesticide spraying because high wind can cause spray drift.")
    if not actions:
        actions.append("Weather is suitable for normal field work. Check soil moisture before irrigation.")
    return actions


def weather_to_engine_payload(weather, source="Stable fallback weather model", crop="Wheat"):
    current = {
        "location": weather["location"],
        "temperature": weather["temperature"],
        "humidity": weather["humidity"],
        "wind": weather["windSpeed"],
        "rainProbability": weather["rainChance"],
        "rainfallMm": round(weather["rainChance"] / 20, 1),
        "condition": weather["condition"],
        "feelsLike": weather["feelsLike"],
    }
    forecast = []
    for index, shift in enumerate([0, 2, 4, -1, 1, 0, -2]):
        rain = max(5, min(90, int(weather["rainChance"] + (index - 1) * 8)))
        forecast.append({
            "day": "Today" if index == 0 else f"Day {index + 1}",
            "temperature": int(weather["temperature"] + shift),
            "humidity": max(25, min(95, int(weather["humidity"] - index * 3))),
            "wind": max(4, int(weather["windSpeed"] + index)),
            "rainProbability": rain,
            "rainfallMm": round(rain / 22, 1) if rain > 45 else 0.2,
            "condition": "Rain risk" if rain > 55 else "Dry window" if rain < 30 else "Cloudy",
        })
    irrigation, spray, fertilizer, disease, harvest, market = build_weather_decisions(current, forecast, crop)
    return {
        "currentWeather": current,
        "forecast": forecast,
        "irrigationAdvice": irrigation,
        "sprayAdvice": spray,
        "fertilizerAdvice": fertilizer,
        "diseaseRisk": disease,
        "harvestWindow": harvest,
        "marketImpact": market,
        "source": source,
    }


@app.route("/weather", methods=["GET"])
def weather_by_location():
    location = (request.args.get("location") or "Bhopal").strip()
    if not location:
        location = "Bhopal"
    api_key = (os.getenv("OPENWEATHER_API_KEY") or os.getenv("WEATHER_API_KEY") or "").strip()
    fallback_weather = fallback_weather_for_location(location)
    source = "fallback"
    weather = fallback_weather
    message = "Live weather API key not configured. Demo weather advisory shown."

    if api_key and not api_key.startswith("replace-with"):
        try:
            params = urllib.parse.urlencode({"q": location, "appid": api_key, "units": "metric"})
            url = f"https://api.openweathermap.org/data/2.5/weather?{params}"
            with urllib.request.urlopen(url, timeout=5) as response:
                data = json.loads(response.read().decode("utf-8"))
            main = data.get("main") or {}
            wind = data.get("wind") or {}
            clouds = data.get("clouds") or {}
            rain = data.get("rain") or {}
            weather_raw = (data.get("weather") or [{}])[0]
            rain_chance = int(min(95, max(clouds.get("all", 0), float(rain.get("1h", 0)) * 22)))
            weather = {
                "location": f"{data.get('name', location)}, {data.get('sys', {}).get('country', '')}".strip(", "),
                "temperature": round(float(main.get("temp", 0))),
                "condition": weather_raw.get("description", "Weather").title(),
                "humidity": round(float(main.get("humidity", 0))),
                "windSpeed": round(float(wind.get("speed", 0)) * 3.6),
                "rainChance": rain_chance,
                "feelsLike": round(float(main.get("feels_like", main.get("temp", 0)))),
            }
            source = "live"
            message = "Live weather data loaded."
        except urllib.error.HTTPError as exc:
            if exc.code == 404:
                return api_error("Location not found. Please check spelling.", 404)
            app.logger.info("Weather lookup fallback used", exc_info=True)
            if not fallback_weather:
                return api_error("Weather data unavailable for this location. Please try another city or district.", 503)
            weather = fallback_weather
            source = "fallback"
            message = "Live weather API failed. Demo weather advisory shown."
        except Exception:
            app.logger.info("Weather lookup fallback used", exc_info=True)
            if not fallback_weather:
                return api_error("Weather data unavailable for this location. Please try another city or district.", 503)
            weather = fallback_weather
            source = "fallback"
            message = "Live weather API failed. Demo weather advisory shown."
    elif not weather:
        return api_error("Live weather API key not configured. Demo fallback is available for Bhopal, Indore, Nagpur, Pune, Delhi and Sehore only.", 404)

    advisory = simple_weather_advisory(weather)
    engine_source = "OpenWeather live feed" if source == "live" else "Demo fallback weather advisory"
    engine = weather_to_engine_payload(weather, source=engine_source, crop=request.args.get("crop", "Wheat"))
    return jsonify({
        **weather,
        "advisory": advisory,
        "source": source,
        "message": message,
        "lastUpdated": time.strftime("%d %b %Y, %I:%M %p"),
        "engine": engine,
    })


@app.route("/weather-intelligence", methods=["GET"])
def weather_intelligence():
    crop = request.args.get("crop", "Wheat")
    fallback_current = {"location": "Bhopal", "temperature": 29, "humidity": 78, "wind": 14, "rainProbability": 68, "rainfallMm": 4.5, "condition": "Cloudy with rain chance"}
    fallback_forecast = [
        {"day": "Today", "temperature": 29, "humidity": 78, "wind": 14, "rainProbability": 68, "rainfallMm": 4.5, "condition": "Rain likely"},
        {"day": "Tomorrow", "temperature": 31, "humidity": 72, "wind": 12, "rainProbability": 48, "rainfallMm": 1.8, "condition": "Cloudy"},
        {"day": "Day 3", "temperature": 33, "humidity": 62, "wind": 10, "rainProbability": 22, "rainfallMm": 0.2, "condition": "Dry"},
        {"day": "Day 4", "temperature": 34, "humidity": 58, "wind": 11, "rainProbability": 18, "rainfallMm": 0, "condition": "Sunny"},
        {"day": "Day 5", "temperature": 32, "humidity": 64, "wind": 9, "rainProbability": 28, "rainfallMm": 0.4, "condition": "Partly cloudy"},
    ]
    current = fallback_current
    forecast = fallback_forecast
    source = "Stable fallback weather model"
    try:
        url = (
            "https://api.open-meteo.com/v1/forecast?"
            "latitude=23.2599&longitude=77.4126&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation"
            "&daily=temperature_2m_max,relative_humidity_2m_mean,precipitation_probability_max,precipitation_sum,wind_speed_10m_max"
            "&timezone=auto&forecast_days=5"
        )
        with urllib.request.urlopen(url, timeout=4) as response:
            data = json.loads(response.read().decode("utf-8"))
        current_raw = data.get("current", {})
        daily = data.get("daily", {})
        current = {
            "location": "Bhopal",
            "temperature": round(float(current_raw.get("temperature_2m", fallback_current["temperature"]))),
            "humidity": round(float(current_raw.get("relative_humidity_2m", fallback_current["humidity"]))),
            "wind": round(float(current_raw.get("wind_speed_10m", fallback_current["wind"]))),
            "rainProbability": int((daily.get("precipitation_probability_max") or [fallback_current["rainProbability"]])[0]),
            "rainfallMm": float(current_raw.get("precipitation", fallback_current["rainfallMm"])),
            "condition": "Live weather synced",
        }
        days = daily.get("time") or []
        forecast = []
        for index in range(min(5, len(days))):
            forecast.append({
                "day": "Today" if index == 0 else f"Day {index + 1}",
                "date": days[index],
                "temperature": round(float((daily.get("temperature_2m_max") or [fallback_current["temperature"]])[index])),
                "humidity": round(float((daily.get("relative_humidity_2m_mean") or [fallback_current["humidity"]])[index])),
                "wind": round(float((daily.get("wind_speed_10m_max") or [fallback_current["wind"]])[index])),
                "rainProbability": int((daily.get("precipitation_probability_max") or [fallback_current["rainProbability"]])[index]),
                "rainfallMm": float((daily.get("precipitation_sum") or [0])[index]),
                "condition": "Rain risk" if int((daily.get("precipitation_probability_max") or [0])[index]) > 55 else "Dry window",
            })
        source = "Open-Meteo live feed"
    except Exception:
        app.logger.info("Using fallback weather intelligence", exc_info=True)

    irrigation, spray, fertilizer, disease, harvest, market = build_weather_decisions(current, forecast, crop)
    return jsonify({
        "currentWeather": current,
        "forecast": forecast,
        "irrigationAdvice": irrigation,
        "sprayAdvice": spray,
        "fertilizerAdvice": fertilizer,
        "diseaseRisk": disease,
        "harvestWindow": harvest,
        "marketImpact": market,
        "source": source,
    })


@app.route("/irrigation-advice", methods=["POST"])
def irrigation_advice():
    try:
        data = payload()
        crop = str(data.get("crop_type") or data.get("crop") or "Wheat").strip()
        stage = str(data.get("growth_stage") or "Vegetative")
        farm_size = max(number(data, "farm_size_hectare", 1), 0.1)
        moisture = number(data, "soil_moisture", 42)
        temperature = number(data, "temperature", 31)
        humidity = number(data, "humidity", 55)
        rain_probability = number(data, "rain_probability", 68)
        soil_type = str(data.get("soil_type") or "Black soil")
        last_irrigation = str(data.get("last_irrigation_date") or "3 days ago")
        crop_key = crop.lower()
        base_need = 4200
        if crop_key == "rice":
            base_need = 7000
        elif crop_key in ("wheat", "maize"):
            base_need = 4200
        elif crop_key in ("onion", "tomato"):
            base_need = 3600
        if "sandy" in soil_type.lower():
            base_need += 700
        if stage.lower() in ("flowering", "fruiting", "grain filling"):
            base_need += 600

        urgency = 0
        reason_parts = []
        if rain_probability > 60:
            irrigation_needed = False
            water_per_hectare = 0
            saving = round(base_need * farm_size)
            reason_parts.append(f"Irrigation not required today because rain probability is {round(rain_probability)}% in next 24 hours.")
        elif moisture < 35 and rain_probability < 40:
            irrigation_needed = True
            water_per_hectare = base_need
            saving = 0
            urgency += 2
            reason_parts.append("Soil moisture is below 35% and rain probability is low.")
        else:
            irrigation_needed = moisture < 45 and rain_probability < 55
            water_per_hectare = round(base_need * 0.55) if irrigation_needed else 0
            saving = round(base_need * farm_size * (0.45 if irrigation_needed else 0.8))
            reason_parts.append("Conditions are moderate. Use soil moisture and rain forecast before irrigating.")
        if temperature > 35 and humidity < 45:
            urgency += 2
            reason_parts.append("High temperature and low humidity increase crop water stress.")
        if moisture > 70:
            overwatering = "High"
            irrigation_needed = False
            water_per_hectare = 0
            reason_parts.append("Soil moisture is already high; overwatering can damage roots.")
        elif crop_key in ("onion", "tomato") and moisture > 60:
            overwatering = "Medium-High"
            reason_parts.append(f"{crop} is sensitive to overwatering and disease under wet conditions.")
        else:
            overwatering = "Low" if moisture < 60 else "Medium"
        if crop_key == "rice" and irrigation_needed:
            reason_parts.append("Rice has high water requirement, so maintain field moisture carefully.")

        if not irrigation_needed:
            stress = "Low" if rain_probability > 60 or moisture >= 45 else "Medium"
        elif urgency >= 3:
            stress = "High"
        elif moisture < 35:
            stress = "Medium"
        else:
            stress = "Low"

        best_window = "6 AM - 8 AM" if irrigation_needed else "After rain window clears"
        actions = [
            "Check soil at 3-4 points before pump operation.",
            "Use drip or furrow irrigation to reduce wastage.",
            "Avoid afternoon irrigation during high heat.",
        ]
        if not irrigation_needed:
            actions.insert(0, "Do not irrigate today; monitor rainfall and soil moisture.")
        total_water = round(water_per_hectare * farm_size)
        return jsonify({
            "irrigationNeeded": irrigation_needed,
            "waterLitersPerHectare": water_per_hectare,
            "totalWaterRequired": total_water,
            "bestTimeWindow": best_window,
            "waterSavingEstimate": saving,
            "overwateringRisk": overwatering,
            "cropStressLevel": stress,
            "reason": " ".join(reason_parts),
            "actions": actions,
            "precisionInsight": f"{crop} field moisture is {round(moisture)}%, rain probability is {round(rain_probability)}%. AI recommends {'irrigation' if irrigation_needed else 'avoiding irrigation'} around {best_window}.",
            "inputSummary": {"crop": crop, "growthStage": stage, "soilType": soil_type, "lastIrrigation": last_irrigation},
        })
    except ValueError as exc:
        return api_error(str(exc))
    except Exception as exc:
        app.logger.exception("Irrigation advice failed")
        return api_error(f"Irrigation advice failed: {exc}", 500)


@app.route("/satellite-analysis", methods=["POST"])
def satellite_analysis():
    try:
        data = payload()
        crop = str(data.get("crop_type") or data.get("crop") or "Wheat").strip()
        farm_size = max(number(data, "farm_size_hectare", 2), 0.1)
        location = str(data.get("location") or "Bhopal")
        moisture_status = str(data.get("moisture_status") or "Moderate").lower()
        temperature = number(data, "temperature", 32)
        moisture_penalty = 10 if "low" in moisture_status else -2 if "high" in moisture_status else 0
        heat_penalty = 8 if temperature > 35 else 3 if temperature > 32 else 0
        vegetation = max(48, min(92, round(84 - moisture_penalty - heat_penalty + min(farm_size, 5))))
        ndvi = round(vegetation / 100, 2)
        critical = max(6, min(28, 100 - vegetation - 8))
        moderate = max(12, min(38, 100 - vegetation - critical))
        healthy = max(45, 100 - moderate - critical)
        drought = "High" if "low" in moisture_status and temperature > 34 else "Medium" if "low" in moisture_status else "Low"
        heat = "High" if temperature > 35 else "Medium" if temperature > 32 else "Low"
        disease = "Possible fungal patch in dense canopy" if "high" in moisture_status else "No strong disease pattern in prototype scan"
        zones = [
            {"name": "Healthy Zone", "health": healthy, "risk": "Low", "issue": "Uniform vegetation", "recommendation": "Continue normal monitoring and avoid excess irrigation."},
            {"name": "Moderate Zone", "health": moderate, "risk": "Medium", "issue": "Mild crop stress signal", "recommendation": "Scout east field and check soil moisture within 24 hours."},
            {"name": "Risk Zone", "health": critical, "risk": "High", "issue": "Low vegetation health in north-west/east patch", "recommendation": "Irrigate only stressed zone within 12 hours if no rain is expected."},
        ]
        summary = f"NDVI-style prototype analysis for {crop} near {location}: vegetation health is {vegetation}%. Risk zone is {critical}%. Focus scouting and irrigation on the stressed zone instead of watering the whole farm."
        return jsonify({
            "ndviScore": ndvi,
            "vegetationHealth": vegetation,
            "healthyZonePercent": healthy,
            "moderateRiskZonePercent": moderate,
            "criticalZonePercent": critical,
            "zones": zones,
            "droughtRisk": drought,
            "heatStress": heat,
            "diseasePattern": disease,
            "aiSummary": summary,
            "precisionInsight": f"Satellite data shows {moderate}% moderate stress and {critical}% critical zone. Soil moisture is {moisture_status}. AI recommends zone-wise irrigation and field scouting before applying inputs.",
            "prototypeLabel": "NDVI-style prototype analysis; live satellite API is not connected.",
        })
    except ValueError as exc:
        return api_error(str(exc))
    except Exception as exc:
        app.logger.exception("Satellite analysis failed")
        return api_error(f"Satellite analysis failed: {exc}", 500)


@app.route("/ai-chat", methods=["POST"])
def ai_chat():
    data = payload()
    message = (data.get("message") or "").strip()
    if not message:
        return api_error("Message is required")
    intent = classify_intent(message)
    fallback = fallback_ai_reply(intent, message, data.get("language"))
    memory = data.get("memory") or []
    memory_text = " ".join(str(item.get("text", "")) for item in memory[-4:] if isinstance(item, dict))
    system_prompt = (
        "You are AgriSmart AI, an Indian agriculture and farmer business advisor. "
        "Answer with practical, specific, concise Hindi/English guidance. "
        f"Detected intent: {intent}. Recent context: {memory_text}. Farmer question: {message}"
    )
    if gemini_model:
        try:
            response = gemini_model.generate_content(system_prompt, request_options={"timeout": 8})
            return jsonify({"reply": response.text, "provider": "gemini", "intent": intent, "suggestions": suggested_prompts(intent, data.get("language"))})
        except Exception:
            app.logger.exception("Gemini request failed")
    return jsonify({"reply": fallback, "provider": "smart-fallback", "intent": intent, "suggestions": suggested_prompts(intent, data.get("language"))})


def classify_intent(message):
    text = message.lower()
    groups = [
        ("fertilizer", ["fertilizer", "urea", "dap", "potash", "zinc", "boron", "iron", "magnesium", "sulphate", "micronutrient", "खाद", "उर्वरक", "जिंक", "बोरोन"]),
        ("soil", ["soil", "npk", "ph", "compost", "black soil", "मिट्टी", "काली मिट्टी"]),
        ("crop", ["crop", "best crop", "sowing", "variety", "black soil", "फसल"]),
        ("weather", ["weather", "rain", "temperature", "humidity", "wind", "spray window", "मौसम", "बारिश"]),
        ("disease", ["disease", "leaf", "rust", "mildew", "blight", "pest", "fungus", "रोग", "कीट"]),
        ("market", ["sell", "mandi", "price", "market", "hold", "store", "बेच", "मंडी"]),
        ("irrigation", ["water", "irrigation", "drip", "sprinkler", "सिंचाई", "पानी"]),
        ("processing", ["process", "processing", "tomato", "flour", "atta", "paneer", "profit", "प्रोसेस"]),
        ("scheme", ["scheme", "pm-kisan", "fasal bima", "kcc", "subsidy", "yojana", "सरकारी", "योजना", "सब्सिडी"]),
        ("trending_farming", ["mushroom", "hydroponic", "saffron", "dragon fruit", "bee", "fish farming", "organic farming", "मशरूम", "हाइड्रोपोनिक", "केसर"]),
        ("greeting", ["hello", "hi", "namaste", "thanks", "thank you", "नमस्ते", "धन्यवाद"]),
    ]
    for intent, keywords in groups:
        if any(keyword in text for keyword in keywords):
            return intent
    return "general"


def suggested_prompts(intent, language=None):
    if language and "Hindi" in str(language):
        prompts_hi = {
            "soil": ["नाइट्रोजन कैसे बढ़ाएं?", "कम NPK के बाद कौन सी खाद?", "काली मिट्टी गेहूं के लिए सही है?"],
            "fertilizer": ["जिंक कैसे बढ़ाएं?", "DAP कितनी दें?", "यूरिया कब डालें?"],
            "crop": ["काली मिट्टी के लिए कौन सी फसल?", "कम पानी में कौन सी फसल?", "इस सीजन सबसे अच्छी फसल?"],
            "weather": ["बारिश से पहले स्प्रे करूं?", "यूरिया पर बारिश का असर?", "कल कटाई ठीक है?"],
            "disease": ["पत्ती जंग का इलाज?", "फफूंदी कैसे रोकें?", "कौन सा कीटनाशक सही है?"],
            "market": ["गेहूं कब बेचूं?", "टमाटर रोकूं या बेचूं?", "मंडी भाव कैसे देखें?"],
            "irrigation": ["गेहूं में सिंचाई कब करें?", "ड्रिप सिंचाई के फायदे?", "बारिश से पहले पानी दें?"],
            "processing": ["टमाटर कैसे प्रोसेस करें?", "गेहूं से आटा बनाना सही है?", "लाभ कैसे बढ़ाएं?"],
            "scheme": ["PM-KISAN कैसे आवेदन करें?", "फसल बीमा जानकारी?", "सिंचाई सब्सिडी कौन सी है?"],
            "trending_farming": ["मशरूम खेती शुरू करूं?", "हाइड्रोपोनिक्स खर्च?", "ड्रैगन फ्रूट लाभ?"],
            "general": ["मेरी मिट्टी जांचें", "फसल सुझाव दें", "लाभ कैसे बढ़ाएं?"],
        }
        return prompts_hi.get(intent, prompts_hi["general"])
    prompts = {
        "soil": ["How to increase nitrogen?", "Best fertilizer after low NPK?", "Is black soil good for wheat?"],
        "fertilizer": ["How to increase zinc?", "DAP dose per hectare?", "When should I apply urea?"],
        "crop": ["Best crop for black soil?", "Which crop gives high profit?", "Crop for low rainfall?"],
        "weather": ["Can I spray before rain?", "Will rain affect urea?", "Is tomorrow good for harvest?"],
        "disease": ["Leaf rust treatment?", "Which pesticide for mildew?", "How to prevent fungal disease?"],
        "market": ["When should I sell wheat?", "Should I hold tomato?", "Best mandi timing today?"],
        "irrigation": ["When should I irrigate wheat?", "Drip irrigation benefits?", "Can I spray before rain?"],
        "processing": ["How to process tomato?", "Should I make atta from wheat?", "How to increase farm profit?"],
        "scheme": ["Which scheme helps irrigation?", "How to apply PM-KISAN?", "Soil Health Card details?"],
        "trending_farming": ["Should I start mushroom farming?", "Hydroponics investment?", "Dragon fruit profit?"],
        "greeting": ["Analyze my soil", "Best crop this season", "How to increase profit?"],
        "general": ["Analyze my soil", "Increase farm profit", "Best crop this season"],
    }
    return prompts.get(intent, prompts["general"])


def fallback_ai_reply(intent, message, language=None):
    replies = {
        "soil": "For nitrogen improvement: first confirm with soil test. If nitrogen is low, apply split-dose urea instead of one heavy dose, add compost/vermicompost to improve organic carbon, and use legume rotation after harvest. For wheat, apply basal fertilizer at sowing and top dress nitrogen near crown-root initiation. सिंचाई के बाद हल्की मात्रा में यूरिया देना बेहतर रहता है.",
        "fertilizer": "Use fertilizer only after soil-test confirmation. For zinc deficiency, Zinc Sulphate is commonly used as a micronutrient correction; for low phosphorus use DAP, and for low potassium use MOP/potash. Apply in recommended dose per hectare, avoid application just before heavy rain, and split nitrogen doses to reduce loss.",
        "crop": "For black cotton soil, strong options are soybean, cotton, wheat, gram, maize and vegetables with drainage. If pH is 6.5-7.5 and irrigation is available, wheat and gram are safe. For higher profit near markets, add tomato, onion or processing-grade wheat after soil testing.",
        "weather": "Check rain probability, wind and humidity before field work. If rain chance is above 60%, avoid irrigation and postpone pesticide spray. If heavy rain is likely, delay urea/fertilizer because nutrients may leach. A dry 2-3 day window is better for harvest and storage quality.",
        "disease": "Upload a leaf photo in Disease Detection for a stable result. For fungal symptoms like rust/blight, avoid overhead irrigation, remove infected leaves, improve spacing, and use the recommended fungicide dose per acre only after confirming disease severity.",
        "market": "For wheat, compare mandi modal price with storage and processing margin. If price trend is rising and storage is available, hold 7-10 days. If raw price is flat but flour margin is above 35-40%, process first. Use Best Time to Sell for a price graph and risk score.",
        "irrigation": "Irrigate early morning or evening. Avoid spraying pesticide before rain or during high wind. For wheat, critical irrigation stages are crown-root initiation, tillering, flowering and grain filling. Drip/sprinkler saves water if pressure and filtration are maintained.",
        "processing": "Tomato can become sauce, ketchup or paste. Sort damaged fruit, pulp, cook with preservation standards, bottle safely and sell to local shops/restaurants. If raw tomato prices fall during glut, processing reduces distress selling and improves shelf life.",
        "scheme": "Useful farmer schemes include PM-KISAN for income support, PM Fasal Bima Yojana for crop insurance, Soil Health Card for nutrient advice, Kisan Credit Card for credit, e-NAM for market linkage and PM Krishi Sinchai Yojana for irrigation support. Use only official portals or local agriculture office/CSC for applications.",
        "trending_farming": "For high-profit farming, start with a small pilot. Mushroom farming suits low land and low water with 30-45 day cycles. Hydroponics needs more investment and skill but has urban demand. Dragon fruit is long-term and low-water. Choose based on budget, water, market distance and training availability.",
        "greeting": "Namaste. I can help with soil, fertilizer, crop choice, disease, weather, irrigation, mandi price, processing profit, government schemes and modern farming ideas. Share your crop, location and main problem for a specific answer.",
        "general": "Tell me crop, district, soil values, water availability and current market price. I can advise crop choice, soil correction, disease treatment, mandi timing or processing profit.",
    }
    return replies.get(intent, replies["general"])


@app.route("/process-crop", methods=["POST"])
def process_crop():
    try:
        data = payload()
        crop = (data.get("crop") or "wheat").strip().lower()
        quantity = number(data, "quantity", 10)
        base_price = number(data, "market_price", {"wheat": 2100, "rice": 3000, "tomato": 1200, "maize": 1900, "milk": 42}.get(crop, 1800))
        raw_income, options, best, decision = processing_options(crop, quantity, base_price)
        return jsonify({"crop": crop.title(), "raw_income": round(raw_income, 2), "options": options, "best": best, "decision": decision, "demand_graph": [{"name": option["name"], "demand": {"Medium": 58, "High": 78, "Very High": 92}.get(option["demand"], 65)} for option in options], "nearby_units": [{"name": "Shakti Flour Mill", "type": "Flour mill", "distance_km": 7.2, "contact": "Request callback via platform", "lat": 23.25, "lng": 77.41}, {"name": "MP Food Processing Hub", "type": "Processing unit", "distance_km": 18.4, "contact": "Request callback via platform", "lat": 23.31, "lng": 77.52}], "recommendation": f"AI Recommendation: {decision}. Convert {crop.title()} into {best['name']} for {best['profit_increase']}% higher profit."})
    except ValueError as exc:
        return api_error(str(exc))
    except Exception as exc:
        app.logger.exception("Processing analysis failed")
        return api_error(f"Processing analysis failed: {exc}", 500)


@app.route("/assign-agent", methods=["POST"])
def assign_agent():
    data = payload()
    task = (data.get("task") or "soil testing").lower()
    agent = {
        "name": "Ravi Verma",
        "role": "Certified Soil Agent",
        "phone": "Agent phone will be sent by SMS after approval",
        "distance_km": 6.4,
        "rating": 4.8,
        "eta": "Today, 4:30 PM",
    }
    if "market" in task or "profit" in task or "process" in task:
        agent.update({"name": "Neha Sharma", "role": "Agri Business Advisor", "phone": "Advisor contact shared after confirmation", "distance_km": 8.1, "rating": 4.7})
    elif "weather" in task or "irrigation" in task:
        agent.update({"name": "Arjun Patel", "role": "Climate Field Advisor", "phone": "Advisor contact shared after confirmation", "distance_km": 5.9, "rating": 4.6})
    timeline = ["Pending", "Agent Assigned", "Sample Collected", "Testing", "AI Report Ready"]
    return jsonify({
        "assigned_agent": agent,
        "task": task,
        "status": "Agent Assigned",
        "timeline": timeline,
        "current_step": 1,
        "request_id": f"agent_{uuid.uuid4().hex[:8]}",
        "message": f"{agent['name']} assigned for {task}. Sample collection ETA: {agent['eta']}.",
    })


@app.route("/offline-sms", methods=["POST"])
def offline_sms():
    data = payload()
    text = (data.get("message") or "").upper()
    if not text:
        return api_error("SMS message is required")
    values = {}
    for token in text.replace(",", " ").split():
        if ":" in token:
            key, raw_value = token.split(":", 1)
            try:
                values[key] = float(raw_value)
            except ValueError:
                values[key] = raw_value
    n = float(values.get("N", 30))
    p = float(values.get("P", 40))
    k = float(values.get("K", 20))
    ph = float(values.get("PH", values.get("P H", 6.5)))
    alerts = []
    if n < 40:
        alerts.append("Nitrogen low, apply urea or nitrogen-rich compost.")
    if p < 35:
        alerts.append("Phosphorus low, use DAP after soil test confirmation.")
    if k < 35:
        alerts.append("Potassium low, add potash for root and grain strength.")
    crop = "Wheat" if 6 <= ph <= 7.5 else "Millet"
    return jsonify({
        "farmer_sms": data.get("message"),
        "reply": f"{' '.join(alerts) or 'Soil looks balanced.'} Best crop: {crop}.",
        "channels": ["IVR voice call", "SMS query", "Local soil agent"],
        "parsed": {"nitrogen": n, "phosphorus": p, "potassium": k, "ph": ph},
    })


@app.route("/disease-detect", methods=["POST"])
def disease_detect():
    data = payload()
    filename = (data.get("filename") or data.get("image_name") or "").lower()
    index = sum(ord(char) for char in filename) % len(DISEASE_LIBRARY) if filename else 0
    result = DISEASE_LIBRARY[index]
    return jsonify({
        **result,
        "model_type": "safe simulated CV inference",
        "note": "Demo inference only. Confirm pesticide use with a local agronomist before spraying.",
        "marketplace_query": result["pesticide"].split()[0] if result["pesticide"] != "No pesticide required" else "Pesticides",
    })


@app.route("/market-predict", methods=["POST"])
def market_predict():
    try:
        data = payload()
        crop = (data.get("crop") or "Wheat").title()
        current_price = number(data, "current_price", 2200)
        quantity = number(data, "quantity", 10)
        storage = str(data.get("storage") or "Available").lower()
        demand = str(data.get("demand_trend") or "Rising").lower()
        weather = str(data.get("weather") or "Stable").lower()
        crop_factor = {"Wheat": 1.12, "Tomato": 1.08, "Onion": 1.045, "Maize": .985, "Rice": 1.015}.get(crop, 1.02)
        if "fall" in demand or "low" in demand:
            crop_factor -= 0.04
        if "rain" in weather and crop in ("Tomato", "Onion"):
            crop_factor += 0.025
        if "none" in storage or "no" in storage:
            crop_factor -= 0.03
        predicted_price = round(current_price * crop_factor, 2)
        delta = predicted_price - current_price
        recommendation = "Hold crop" if delta > current_price * .06 and "no" not in storage else "Sell now"
        if crop in ("Wheat", "Tomato") and delta < current_price * .08:
            recommendation = "Process first"
        if "no" in storage and delta > 0:
            recommendation = "Sell now or process immediately"
        risk_level = "Low" if recommendation == "Sell now" else "Medium"
        if "rain" in weather or "none" in storage:
            risk_level = "High"
        chart = [
            {"day": "Today", "price": round(current_price, 2)},
            {"day": "D+2", "price": round(current_price + delta * .35, 2)},
            {"day": "D+4", "price": round(current_price + delta * .68, 2)},
            {"day": "D+7", "price": round(current_price + delta * .86, 2)},
            {"day": "D+10", "price": predicted_price},
        ]
        return jsonify({
            "crop": crop,
            "current_price": current_price,
            "predicted_price": predicted_price,
            "quantity": quantity,
            "movement_percent": round((delta / max(current_price, 1)) * 100, 2),
            "recommendation": recommendation,
            "expected_revenue_change": round(delta * quantity, 2),
            "chart": chart,
            "risk_level": risk_level,
            "confidence": 87 if risk_level != "High" else 73,
            "trend_indicator": "Rising" if delta >= 0 else "Falling",
            "profit_comparison": [
                {"name": "Sell now", "value": round(current_price * quantity, 2)},
                {"name": "Hold", "value": round(predicted_price * quantity, 2)},
                {"name": "Process", "value": round(predicted_price * quantity * (1.18 if crop in ("Wheat", "Tomato") else 1.08), 2)},
            ],
            "reason": f"{crop} price is expected to move {round((delta / max(current_price, 1)) * 100, 2)}% based on demand, storage and weather signals.",
        })
    except ValueError as exc:
        return api_error(str(exc))


@app.route("/marketplace/listings", methods=["GET", "POST"])
def marketplace_listings():
    if request.method == "GET":
        return jsonify({"listings": MARKET_LISTINGS})
    data = payload()
    quantity, price = number(data, "quantity", 1), number(data, "price", 2000)
    product_type = data.get("product_type") or "Raw Crop"
    demand = "Very High" if product_type != "Raw Crop" else "High"
    listing = {"id": f"lst_{uuid.uuid4().hex[:8]}", "seller": data.get("seller") or "Aarav Farmer", "crop": data.get("crop") or product_type, "product_type": product_type, "quantity": quantity, "price": price, "quality": data.get("quality") or "A Grade", "packaging": data.get("packaging") or "Loose", "brand": data.get("brand") or "AgriSmart Farm", "location": data.get("location") or "Bhopal, MP", "demand": demand, "profit_prediction": round(quantity * price, 2), "contact": data.get("contact") or "Send enquiry via platform", "image_url": data.get("image_url") or ""}
    MARKET_LISTINGS.insert(0, listing)
    return jsonify({"listing": listing, "ai_price_suggestion": round(price * (1.08 if product_type == "Raw Crop" else 1.22), 2), "demand_insight": f"{product_type} demand is {demand} in nearby buyer networks."}), 201


@app.route("/farm-inputs", methods=["GET"])
def farm_inputs():
    category = (request.args.get("category") or "").strip().lower()
    search = (request.args.get("search") or "").strip().lower()
    products = FARM_INPUT_PRODUCTS
    if category and category != "all":
        products = [item for item in products if item["category"].lower() == category]
    if search:
        products = [
            item for item in products
            if search in item["name"].lower()
            or search in item["category"].lower()
            or search in item["purpose"].lower()
            or any(search in crop.lower() for crop in item["crops"])
        ]
    shops_by_id = {shop["id"]: shop for shop in INPUT_SHOPS}
    enriched_products = [{**item, "shop": shops_by_id.get(item["shop_id"])} for item in products]
    return jsonify({
        "products": enriched_products,
        "categories": ["All"] + sorted({item["category"] for item in FARM_INPUT_PRODUCTS}),
        "shops": INPUT_SHOPS,
        "home_guides": HOME_INPUT_GUIDES,
        "source_note": "Catalogue modelled on common Indian farmer inputs, organic input practices and small-farm mechanization requirements.",
    })


@app.route("/mandi-prices", methods=["GET"])
def mandi_prices():
    filters = {
        "crop": (request.args.get("crop") or "").strip(),
        "state": (request.args.get("state") or "").strip(),
        "market": (request.args.get("market") or "").strip(),
    }
    live_rows = fetch_live_mandi_prices(filters)
    if live_rows:
        rows = live_rows
        source = "Data.gov.in AGMARKNET live feed"
        live = True
    else:
        rows = [enriched_mandi_row(item) for item in MANDI_PRICE_SNAPSHOTS]
        source = "AGMARKNET-style fallback snapshot"
        live = False
        for key, value in filters.items():
            if value:
                rows = [item for item in rows if value.lower() in item[key].lower()]

    all_rows = [enriched_mandi_row(item) for item in MANDI_PRICE_SNAPSHOTS]
    best_sell = max(rows or all_rows, key=lambda item: item["change_percent"])
    risk_row = min(rows or all_rows, key=lambda item: item["change_percent"])
    return jsonify({
        "prices": rows,
        "crops": sorted({item["crop"] for item in all_rows}),
        "states": sorted({item["state"] for item in all_rows}),
        "markets": sorted({item["market"] for item in all_rows}),
        "last_updated": rows[0]["arrival_date"] if rows else "08/05/2026",
        "source": source,
        "source_url": "https://agmarknet.gov.in/",
        "live": live,
        "summary": {
            "best_sell_now": f"{best_sell['crop']} at {best_sell['market']} is up {best_sell['change_percent']}%",
            "watchlist": f"{risk_row['crop']} is down {abs(risk_row['change_percent'])}%; avoid distress selling if storage is available.",
            "recommendation": "Use modal price for decision-making, then compare processing profit before posting a listing.",
        },
    })


@app.route("/soil-requests", methods=["GET", "POST", "PATCH"])
def soil_requests():
    if request.method == "GET":
        return jsonify({"requests": SOIL_REQUESTS})
    if request.method == "POST":
        data = payload()
        location = data.get("location") or data.get("village") or "Sehore, Madhya Pradesh"
        request_item = {
            "id": f"soil_{uuid.uuid4().hex[:8]}",
            "farmer": data.get("farmer") or "Aarav Farmer",
            "village": data.get("village") or location,
            "location": location,
            "soil_type": data.get("soil_type") or "Black cotton soil",
            "crop": data.get("crop") or "Wheat",
            "test_types": data.get("test_types") or ["Standard NPK Analysis"],
            "agent": "Ravi Verma",
            "agent_phone": "Agent phone will be sent by SMS after approval",
            "lab": "ICAR Soil Testing Lab, Bhopal",
            "status": "Agent Assigned",
            "timeline": ["Booked & Confirmed", "Agent Assigned"],
            "report_eta": "48 hours",
        }
        SOIL_REQUESTS.insert(0, request_item)
        return jsonify({"request": request_item}), 201
    data = payload()
    for item in SOIL_REQUESTS:
        if item["id"] == data.get("id"):
            item["status"] = data.get("status")
            if item["status"] not in item["timeline"]:
                item["timeline"].append(item["status"])
            return jsonify({"request": item})
    return api_error("Soil request not found", 404)


@app.route("/research", methods=["GET"])
def research():
    return jsonify(research_payload())


@app.route("/research-insights", methods=["GET"])
def research_insights():
    return jsonify(research_payload())


def research_payload():
    return {
        "reports": RESEARCH_REPORTS,
        "charts": [
            {"name": "Atta", "demand": 92, "margin": 58},
            {"name": "Tomato Sauce", "demand": 88, "margin": 64},
            {"name": "Paneer", "demand": 84, "margin": 49},
            {"name": "Ghee", "demand": 79, "margin": 52},
        ],
        "ai_insights": [
            {"title": "Soil Health", "value": "82%", "description": "Balanced NPK in latest model sample; monitor phosphorus before sowing."},
            {"title": "Yield Pred.", "value": "+18%", "description": "Processing-oriented wheat farms show higher net realization after grading."},
            {"title": "AI Insights", "value": "7", "description": "Seven business alerts generated from market, climate and soil patterns."},
        ],
        "papers": [
            {"title": "Precision Nutrient Management for Wheat", "source": "ICAR Extension", "year": 2026, "tag": "Soil", "summary": "Split nitrogen application and pH correction improve fertilizer efficiency."},
            {"title": "Value Addition in Tomato Supply Chains", "source": "KVK Food Processing Cell", "year": 2026, "tag": "Processing", "summary": "Sauce and paste units reduce harvest-glut distress sales."},
            {"title": "Climate Resilient Irrigation Scheduling", "source": "Agro Climate Bulletin", "year": 2025, "tag": "Climate", "summary": "Humidity and heat-index alerts help reduce crop stress during flowering."},
        ],
        "industry_news": [
            {"headline": "Mandi demand rises for branded atta packs", "impact": "High", "region": "Central India"},
            {"headline": "Tomato puree buyers active before monsoon", "impact": "Medium", "region": "Maharashtra / MP"},
            {"headline": "Soil testing subsidy window open for smallholders", "impact": "High", "region": "India"},
        ],
        "quote": "Research Quote: Farmers should not only grow more; they should capture more value from what they grow.",
        "weekly_report": {
            "title": "Weekly Market Analysis Report",
            "summary": "Processed staples are outperforming raw crops this week. Atta, tomato sauce and paneer remain strong demand categories.",
            "actions": ["Process wheat into flour where mill access is below 20 km.", "Store tomato only if cold-chain is available.", "Prefer soil testing before fertilizer purchase."],
        },
        "trends": [
            {"title": "AI Agriculture Trend", "value": "Input cost optimization", "detail": "Farmers are bundling soil-test based fertilizer purchase with mandi timing decisions."},
            {"title": "Climate Risk Insight", "value": "Humidity spike", "detail": "Disease risk is elevated for dense vegetable canopies after rainfall."},
            {"title": "Soil Health Insight", "value": "Nitrogen watch", "detail": "Low nitrogen is the most common constraint in recent demo soil profiles."},
        ],
        "sustainability_score": 84,
        "opportunities": TRENDING_OPPORTUNITIES,
    }


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 5050)), debug=True)
