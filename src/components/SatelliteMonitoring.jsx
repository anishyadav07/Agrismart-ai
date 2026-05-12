import { useState } from "react";
import { motion } from "framer-motion";
import { FaExclamationTriangle, FaLeaf, FaMapMarkedAlt, FaSatellite, FaThermometerHalf, FaTint } from "react-icons/fa";
import { api, getApiError } from "../api";
import "../styles/satellite.css";

const copy = {
  en: {
    title: "Satellite Analytics / NDVI Farm Health",
    question: "Farm ke kis area me problem hai?",
    label: "NDVI-style prototype analysis; live satellite API is not connected.",
  },
  hi: {
    title: "सैटेलाइट एनालिटिक्स / NDVI फार्म हेल्थ",
    question: "फार्म के किस क्षेत्र में समस्या है?",
    label: "NDVI-स्टाइल प्रोटोटाइप विश्लेषण; लाइव सैटेलाइट API कनेक्ट नहीं है।",
  },
};

const fallback = {
  ndviScore: 0.82,
  vegetationHealth: 82,
  healthyZonePercent: 68,
  moderateRiskZonePercent: 20,
  criticalZonePercent: 12,
  zones: [
    { name: "Healthy Zone", health: 68, risk: "Low", issue: "Uniform vegetation", recommendation: "Continue normal monitoring." },
    { name: "Moderate Zone", health: 20, risk: "Medium", issue: "Mild crop stress", recommendation: "Scout east field within 24 hours." },
    { name: "Risk Zone", health: 12, risk: "High", issue: "Low vegetation health", recommendation: "Irrigate only stressed zone within 12 hours." },
  ],
  droughtRisk: "Medium",
  heatStress: "Medium",
  diseasePattern: "No strong disease pattern in prototype scan",
  aiSummary: "North-west plot shows low vegetation health. Irrigate only that zone within 12 hours.",
  precisionInsight: "Satellite data shows moderate stress in east field. Soil moisture is low and no rain is expected. AI recommends irrigation in east zone between 6 AM and 8 AM.",
  prototypeLabel: "NDVI-style prototype analysis; live satellite API is not connected.",
};

export default function SatelliteMonitoring({ language = "en" }) {
  const t = copy[language] || copy.en;
  const [form, setForm] = useState({ crop_type: "Wheat", farm_size_hectare: 2, location: "Bhopal", moisture_status: "Low", temperature: 34 });
  const [result, setResult] = useState(fallback);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const analyze = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.post("/satellite-analysis", form);
      setResult(response.data);
    } catch (err) {
      setError(getApiError(err, "Using local fallback satellite analysis."));
      setResult(fallback);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="satellite-section">
      <div className="satellite-hero">
        <div>
          <span className="eyebrow"><FaSatellite /> Remote sensing</span>
          <h2>{t.title}</h2>
          <p>{t.question}</p>
          <small>{result.prototypeLabel || t.label}</small>
        </div>
        <div className="satellite-scan-orb"><FaSatellite /></div>
      </div>

      <div className="satellite-input-panel">
        {[
          ["crop_type", "Crop type"],
          ["farm_size_hectare", "Farm size"],
          ["location", "Location"],
          ["moisture_status", "Moisture status"],
          ["temperature", "Temperature"],
        ].map(([key, label]) => (
          <label key={key}>{label}
            <input type={key.includes("temperature") || key.includes("size") ? "number" : "text"} value={form[key]} onChange={(event) => update(key, event.target.value)} />
          </label>
        ))}
        <button onClick={analyze} disabled={loading}>{loading ? "Scanning..." : "Run NDVI Prototype Scan"}</button>
      </div>
      {error && <p className="form-error">{error}</p>}

      <div className="satellite-grid">
        <motion.div className="satellite-card" whileHover={{ y: -8 }}>
          <FaSatellite className="satellite-icon" />
          <h3>{result.ndviScore} NDVI</h3>
          <p>NDVI-like vegetation strength across the monitored field.</p>
        </motion.div>
        <motion.div className="satellite-card" whileHover={{ y: -8 }}>
          <FaLeaf className="satellite-icon" />
          <h3>{result.vegetationHealth}% Health</h3>
          <p>Vegetation health score from simulated satellite indicators.</p>
        </motion.div>
        <motion.div className="satellite-card alert-card" whileHover={{ y: -8 }}>
          <FaExclamationTriangle className="satellite-icon" />
          <h3>{result.criticalZonePercent}% Risk Zone</h3>
          <p>{result.aiSummary}</p>
        </motion.div>
      </div>

      <div className="satellite-decision-layout">
        <div className="heatmap-panel">
          <div className="scan-line"></div>
          <div className="heatmap-grid">
            <span className="zone high"></span>
            <span className="zone high"></span>
            <span className="zone medium"></span>
            <span className="zone high"></span>
            <span className="zone medium"></span>
            <span className="zone low"></span>
            <span className="zone high"></span>
            <span className="zone high"></span>
            <span className="zone critical"></span>
          </div>
        </div>

        <div className="zone-action-list">
          {result.zones.map((zone) => (
            <motion.article className={`zone-card ${zone.risk.toLowerCase()}`} key={zone.name} whileHover={{ y: -5 }}>
              <span>{zone.name}</span>
              <h3>{zone.health}%</h3>
              <p><strong>Issue:</strong> {zone.issue}</p>
              <p><strong>Recommendation:</strong> {zone.recommendation}</p>
            </motion.article>
          ))}
        </div>
      </div>

      <div className="satellite-risk-grid">
        <article><FaTint /><span>Drought Risk</span><strong>{result.droughtRisk}</strong></article>
        <article><FaThermometerHalf /><span>Heat Stress</span><strong>{result.heatStress}</strong></article>
        <article><FaLeaf /><span>Disease Pattern</span><strong>{result.diseasePattern}</strong></article>
      </div>

      <div className="precision-insight-card satellite-insight">
        <span className="eyebrow"><FaMapMarkedAlt /> Precision Farming Insight</span>
        <h3>{result.precisionInsight}</h3>
        <button>View Zone Action Plan</button>
      </div>
    </section>
  );
}
