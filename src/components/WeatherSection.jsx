import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaBug, FaCloudRain, FaFlask, FaSeedling, FaSprayCan, FaStore, FaTint, FaWind } from "react-icons/fa";
import { api, getApiError } from "../api";
import "../styles/weather.css";

const FALLBACK_ENGINE = {
  currentWeather: { location: "Bhopal", temperature: 29, humidity: 78, wind: 14, rainProbability: 68, rainfallMm: 4.5, condition: "Fallback rain risk" },
  forecast: [
    { day: "Today", temperature: 29, humidity: 78, wind: 14, rainProbability: 68, rainfallMm: 4.5, condition: "Rain likely" },
    { day: "Tomorrow", temperature: 31, humidity: 72, wind: 12, rainProbability: 48, rainfallMm: 1.8, condition: "Cloudy" },
    { day: "Day 3", temperature: 33, humidity: 62, wind: 10, rainProbability: 22, rainfallMm: 0.2, condition: "Dry" },
    { day: "Day 4", temperature: 34, humidity: 58, wind: 11, rainProbability: 18, rainfallMm: 0, condition: "Sunny" },
    { day: "Day 5", temperature: 32, humidity: 64, wind: 9, rainProbability: 28, rainfallMm: 0.4, condition: "Partly cloudy" },
    { day: "Day 6", temperature: 31, humidity: 66, wind: 8, rainProbability: 32, rainfallMm: 0.5, condition: "Seasonal advisory" },
    { day: "Day 7", temperature: 30, humidity: 70, wind: 10, rainProbability: 44, rainfallMm: 1.1, condition: "Monitor rain" },
  ],
  irrigationAdvice: { level: "Avoid", title: "Avoid irrigation today", detail: "Rain probability is high, so irrigation may waste water.", waterSavingLitres: 900 },
  sprayAdvice: { level: "Postpone", title: "Postpone pesticide spray", detail: "Rain within 24 hours may wash pesticide away.", safeWindow: "Tomorrow 6 AM - 8 AM" },
  fertilizerAdvice: { level: "Delay", title: "Delay urea/fertilizer application", detail: "Heavy rain may cause nutrient leaching.", bestWindow: "After rain stops" },
  diseaseRisk: { level: "High", title: "Fungal disease risk high", detail: "High humidity and mild temperature can trigger fungal spread.", preventiveAction: "Improve airflow and scout lower leaves." },
  harvestWindow: { level: "Delay", title: "Delay harvest if possible", detail: "Rain risk may reduce quality and storage life.", window: "After rain clears" },
  marketImpact: { level: "Hold", title: "Possible supply disruption", detail: "Heavy rain may reduce arrivals and lift prices; hold if storage is available.", crop: "Wheat" },
  source: "Stable fallback weather model",
};

const COPY = {
  en: {
    eyebrow: "Climate intelligence",
    title: "Weather-Based Farming Advisory",
    subtitle: "Weather data converted into irrigation, spray, fertilizer, disease, harvest and market actions.",
    current: "Current Weather",
    forecast: "7-Day Forecast",
    advice: "AI Farming Advice",
    timeline: "Best Action Window Timeline",
    irrigation: "Water Timing Advice",
    spray: "Pesticide Spray Advice",
    fertilizer: "Fertilizer Timing Advice",
    disease: "Disease Risk Prediction",
    harvest: "Harvest Planning",
    market: "Market Impact Insight",
    safeSpray: "Safe Spray Window",
    fertilizerWindow: "Best Fertilizer Application Window",
    searchTitle: "Search Weather by Location",
    searchPlaceholder: "Search city, village, district",
    searchButton: "Search Weather",
    fetching: "Fetching weather",
    unavailable: "Weather data unavailable. Showing fallback advisory.",
    notFound: "Location not found. Please check spelling.",
    demoFallback: "Demo weather advisory shown — live API not configured",
    lastUpdated: "Last updated",
    temperature: "Temperature",
    humidity: "Humidity",
    windSpeed: "Wind Speed",
    rainChance: "Rain Chance",
    feelsLike: "Feels Like",
    condition: "Condition",
    advisory: "Farming Advisory",
  },
  hi: {
    eyebrow: "मौसम इंटेलिजेंस",
    title: "मौसम आधारित खेती सलाह",
    subtitle: "मौसम डेटा को सिंचाई, स्प्रे, उर्वरक, रोग, कटाई और बाजार फैसलों में बदलता है।",
    current: "वर्तमान मौसम",
    forecast: "7 दिन का पूर्वानुमान",
    advice: "AI खेती सलाह",
    timeline: "सबसे अच्छा कार्य समय",
    irrigation: "पानी देने का समय",
    spray: "कीटनाशक स्प्रे सलाह",
    fertilizer: "उर्वरक समय सलाह",
    disease: "रोग जोखिम अनुमान",
    harvest: "कटाई योजना",
    market: "बाजार प्रभाव",
    safeSpray: "सुरक्षित स्प्रे समय",
    fertilizerWindow: "सबसे अच्छा उर्वरक समय",
    searchTitle: "लोकेशन से मौसम खोजें",
    searchPlaceholder: "शहर, गांव, जिला खोजें",
    searchButton: "मौसम खोजें",
    fetching: "मौसम लाया जा रहा है",
    unavailable: "मौसम डेटा उपलब्ध नहीं। fallback सलाह दिखा रहे हैं।",
    notFound: "स्थान नहीं मिला। कृपया spelling जांचें।",
    demoFallback: "डेमो मौसम सलाह दिखाई गई — लाइव API कॉन्फिगर नहीं है",
    lastUpdated: "अंतिम अपडेट",
    temperature: "तापमान",
    humidity: "नमी",
    windSpeed: "हवा की गति",
    rainChance: "बारिश संभावना",
    feelsLike: "महसूस तापमान",
    condition: "स्थिति",
    advisory: "खेती सलाह",
  },
};

const adviceMeta = [
  ["irrigationAdvice", "irrigation", <FaTint />],
  ["sprayAdvice", "spray", <FaSprayCan />],
  ["fertilizerAdvice", "fertilizer", <FaFlask />],
  ["diseaseRisk", "disease", <FaBug />],
  ["harvestWindow", "harvest", <FaSeedling />],
  ["marketImpact", "market", <FaStore />],
];

export default function WeatherSection({ language = "en" }) {
  const t = COPY[language] || COPY.en;
  const [engine, setEngine] = useState(FALLBACK_ENGINE);
  const [location, setLocation] = useState("Bhopal");
  const [weatherResult, setWeatherResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState("");
  const [fallbackNotice, setFallbackNotice] = useState("");

  useEffect(() => {
    let ignore = false;
    const fetchWeather = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get("/weather-intelligence", { params: { crop: "Wheat" } });
        if (!ignore) setEngine(response.data);
      } catch (err) {
        if (!ignore) {
          setError(getApiError(err, "Using stable fallback weather decisions."));
          setEngine(FALLBACK_ENGINE);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchWeather();
    return () => { ignore = true; };
  }, []);

  const searchWeather = async (event) => {
    event?.preventDefault();
    const nextLocation = location.trim() || "Bhopal";
    setSearchLoading(true);
    setError("");
    setFallbackNotice("");
    try {
      const response = await api.get("/weather", { params: { location: nextLocation, crop: "Wheat" } });
      setWeatherResult(response.data);
      if (response.data.engine) setEngine(response.data.engine);
      if (response.data.source === "fallback") setFallbackNotice(response.data.message || t.demoFallback);
    } catch (err) {
      setError(err?.response?.status === 404 ? t.notFound : getApiError(err, t.unavailable));
    } finally {
      setSearchLoading(false);
    }
  };

  const current = engine.currentWeather || FALLBACK_ENGINE.currentWeather;
  const forecast = engine.forecast || FALLBACK_ENGINE.forecast;
  const result = weatherResult || {
    location: current.location,
    temperature: current.temperature,
    condition: current.condition,
    humidity: current.humidity,
    windSpeed: current.wind,
    rainChance: current.rainProbability,
    feelsLike: current.feelsLike || current.temperature + 2,
    lastUpdated: "",
    advisory: [
      current.rainProbability > 60
        ? "Avoid irrigation and pesticide spray because rain is expected."
        : current.temperature > 35
          ? "Irrigate in early morning or evening."
          : "Weather is suitable for normal field work.",
    ],
  };

  return (
    <section className="weather-section weather-engine" data-section="weather">
      <div className="weather-hero">
        <div>
          <span className="eyebrow">{t.eyebrow}</span>
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
        </div>
        <div className="weather-source-pill">
          <span className={loading ? "pulse-dot loading" : "pulse-dot"}></span>
          {loading ? "Syncing weather engine..." : engine.source}
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}
      {fallbackNotice && <p className="weather-fallback-note">{fallbackNotice}</p>}

      <form className="weather-search-card" onSubmit={searchWeather}>
        <div>
          <span className="eyebrow">{t.searchTitle}</span>
          <h3>{language === "hi" ? "किसी भी शहर, गांव या जिले का मौसम देखें" : "Check weather for any city, village or district"}</h3>
        </div>
        <label>
          <input
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder={t.searchPlaceholder}
          />
        </label>
        <button type="submit" disabled={searchLoading}>
          <FaCloudRain /> {searchLoading ? `${t.fetching} for ${location || "location"}...` : t.searchButton}
        </button>
      </form>

      <motion.div className="weather-current-grid" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <article className="weather-card primary-weather">
          <small>{t.current} · {result.location}</small>
          <h1>{result.temperature}°C</h1>
          <p>{result.condition}</p>
          {result.lastUpdated && <em>{t.lastUpdated}: {result.lastUpdated}</em>}
          <div className="weather-mini-grid">
            <span>{t.humidity} <strong>{result.humidity}%</strong></span>
            <span>{t.rainChance} <strong>{result.rainChance}%</strong></span>
            <span>{t.windSpeed} <strong>{result.windSpeed} km/h</strong></span>
            <span>{t.feelsLike} <strong>{result.feelsLike}°C</strong></span>
          </div>
        </article>
        <article className="weather-action-hero">
          <FaCloudRain />
          <span>{t.advisory}</span>
          <h3>{engine.irrigationAdvice.title}</h3>
          <p>{engine.irrigationAdvice.detail}</p>
          <strong>Water saving estimate: {engine.irrigationAdvice.waterSavingLitres}L</strong>
        </article>
      </motion.div>

      <section className="weather-location-result">
        <div className="section-heading compact">
          <span>{result.location}</span>
          <h2>{t.advisory}</h2>
        </div>
        <div className="weather-action-badges">
          {(result.advisory || []).map((item) => <span key={item}>{item}</span>)}
        </div>
      </section>

      <section className="forecast-panel">
        <div className="panel-title-row">
          <FaWind />
          <div>
            <h3>{t.forecast}</h3>
            <p>Rain, wind and temperature trend for operational decisions.</p>
          </div>
        </div>
        <div className="forecast-grid">
          {forecast.map((day) => (
            <motion.article className="forecast-card" key={day.day} whileHover={{ y: -5 }}>
              <span>{day.day}</span>
              <h3>{day.temperature}°C</h3>
              <p>{day.condition}</p>
              <small>Rain {day.rainProbability}% · Wind {day.wind} km/h</small>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="farming-advice-panel">
        <div className="section-heading compact">
          <span>{t.advice}</span>
          <h2>Weather actions for the farmer</h2>
        </div>
        <div className="advice-grid">
          {adviceMeta.map(([key, labelKey, icon]) => {
            const item = engine[key];
            return (
              <motion.article className={`advice-card ${String(item.level).toLowerCase()}`} key={key} whileHover={{ y: -6 }}>
                <div className="advice-icon">{icon}</div>
                <span className="risk-badge">{item.level}</span>
                <h3>{t[labelKey]}</h3>
                <strong>{item.title}</strong>
                <p>{item.detail}</p>
                {key === "sprayAdvice" && <small>{t.safeSpray}: {item.safeWindow}</small>}
                {key === "fertilizerAdvice" && <small>{t.fertilizerWindow}: {item.bestWindow}</small>}
                {key === "diseaseRisk" && <small>Preventive action: {item.preventiveAction}</small>}
                {key === "harvestWindow" && <small>Window: {item.window}</small>}
              </motion.article>
            );
          })}
        </div>
      </section>

      <section className="weather-timeline-panel">
        <h3>{t.timeline}</h3>
        <div className="action-window-timeline">
          <span className={engine.irrigationAdvice.level === "Avoid" ? "warn" : "good"}><FaTint /> Irrigation: {engine.irrigationAdvice.title}</span>
          <span className={engine.sprayAdvice.level === "Postpone" ? "warn" : "good"}><FaSprayCan /> Spray: {engine.sprayAdvice.safeWindow}</span>
          <span className={engine.fertilizerAdvice.level === "Delay" ? "warn" : "good"}><FaFlask /> Fertilizer: {engine.fertilizerAdvice.bestWindow}</span>
          <span className={engine.harvestWindow.level === "Delay" ? "warn" : "good"}><FaSeedling /> Harvest: {engine.harvestWindow.window}</span>
        </div>
      </section>
    </section>
  );
}
