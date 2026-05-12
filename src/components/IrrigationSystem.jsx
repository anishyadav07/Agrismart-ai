import { useState } from "react";
import { motion } from "framer-motion";
import { FaBolt, FaClock, FaCloudRain, FaExclamationTriangle, FaTint, FaWater } from "react-icons/fa";
import { api, getApiError } from "../api";
import "../styles/irrigation.css";

const labels = {
  en: {
    title: "Smart Irrigation Decision Engine",
    question: "Kitna pani, kab dena hai, aur kyu?",
    needed: "Irrigation Needed",
    water: "Water Required",
    window: "Best Irrigation Window",
    saving: "Water Saving",
    risk: "Overwatering Risk",
    stress: "Crop Stress",
  },
  hi: {
    title: "स्मार्ट सिंचाई निर्णय इंजन",
    question: "कितना पानी, कब देना है, और क्यों?",
    needed: "सिंचाई जरूरी",
    water: "पानी की जरूरत",
    window: "सबसे अच्छा सिंचाई समय",
    saving: "पानी बचत",
    risk: "अधिक पानी जोखिम",
    stress: "फसल तनाव",
  },
};

const fallback = {
  irrigationNeeded: false,
  waterLitersPerHectare: 0,
  totalWaterRequired: 0,
  bestTimeWindow: "After rain window clears",
  waterSavingEstimate: 900,
  overwateringRisk: "Low",
  cropStressLevel: "Low",
  reason: "Irrigation not required today because rain probability is high in next 24 hours.",
  actions: ["Do not irrigate today.", "Monitor rainfall and soil moisture."],
  precisionInsight: "Rain probability is high and soil moisture is moderate. AI recommends avoiding irrigation today to save water.",
};

export default function IrrigationSystem({ language = "en" }) {
  const t = labels[language] || labels.en;
  const [form, setForm] = useState({
    crop_type: "Wheat",
    growth_stage: "Vegetative",
    farm_size_hectare: 2,
    soil_moisture: 42,
    temperature: 31,
    humidity: 55,
    rain_probability: 72,
    soil_type: "Black soil",
    last_irrigation_date: "2026-05-06",
  });
  const [result, setResult] = useState(fallback);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const analyze = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.post("/irrigation-advice", form);
      setResult(response.data);
    } catch (err) {
      setError(getApiError(err, "Using local fallback irrigation advice."));
      setResult(fallback);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="irrigation-section">
      <div className="irrigation-hero">
        <div>
          <span className="eyebrow"><FaTint /> Precision irrigation</span>
          <h2>{t.title}</h2>
          <p>{t.question}</p>
        </div>
        <div className="water-drop-orbit"><FaWater /></div>
      </div>

      <div className="irrigation-layout">
        <motion.div className="irrigation-form-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
          <h3>Farm Inputs</h3>
          <div className="irrigation-form-grid">
            {[
              ["crop_type", "Crop type"],
              ["growth_stage", "Growth stage"],
              ["farm_size_hectare", "Farm size (ha)"],
              ["soil_moisture", "Soil moisture %"],
              ["temperature", "Temperature"],
              ["humidity", "Humidity"],
              ["rain_probability", "Rain probability %"],
              ["soil_type", "Soil type"],
              ["last_irrigation_date", "Last irrigation date"],
            ].map(([key, label]) => (
              <label key={key}>{label}
                <input type={key.includes("date") ? "date" : key.includes("type") || key.includes("stage") ? "text" : "number"} value={form[key]} onChange={(event) => update(key, event.target.value)} />
              </label>
            ))}
          </div>
          {error && <p className="form-error">{error}</p>}
          <button onClick={analyze} disabled={loading}>{loading ? "Analyzing..." : "Generate Irrigation Advice"}</button>
        </motion.div>

        <motion.div className="irrigation-decision-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
          <span className={`decision-badge ${result.irrigationNeeded ? "yes" : "no"}`}>{t.needed}: {result.irrigationNeeded ? "Yes" : "No"}</span>
          <h3>{result.irrigationNeeded ? "Irrigate in controlled window" : "Avoid irrigation today"}</h3>
          <p>{result.reason}</p>
          <div className="water-meter">
            <span style={{ height: `${Math.min(100, Math.max(8, form.soil_moisture))}%` }}></span>
          </div>
          <small>Current soil moisture: {form.soil_moisture}%</small>
        </motion.div>
      </div>

      <div className="irrigation-output-grid">
        {[
          [t.water, `${result.waterLitersPerHectare} L/ha`, `${result.totalWaterRequired} L total`, <FaWater />],
          [t.window, result.bestTimeWindow, "Morning preferred", <FaClock />],
          [t.saving, `${result.waterSavingEstimate} L`, "Estimated saving", <FaCloudRain />],
          [t.risk, result.overwateringRisk, "Avoid root disease", <FaExclamationTriangle />],
          [t.stress, result.cropStressLevel, "Crop water stress", <FaBolt />],
        ].map(([title, value, detail, icon]) => (
          <motion.article className="irrigation-output-card" key={title} whileHover={{ y: -5 }}>
            {icon}
            <span>{title}</span>
            <h3>{value}</h3>
            <p>{detail}</p>
          </motion.article>
        ))}
      </div>

      <div className="irrigation-timeline">
        {["Morning 6-8 AM", "Afternoon Avoid", "Evening 5-7 PM"].map((slot, index) => (
          <span className={index === 0 && result.irrigationNeeded ? "active" : index === 1 ? "warn" : ""} key={slot}>{slot}</span>
        ))}
      </div>

      <div className="precision-insight-card">
        <span className="eyebrow">Precision Farming Insight</span>
        <h3>{result.precisionInsight}</h3>
        <ul>{result.actions?.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
    </section>
  );
}
