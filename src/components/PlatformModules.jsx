import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FaArrowDown, FaArrowUp, FaBell, FaBolt, FaChartLine, FaCheckCircle, FaCloudSun, FaDownload, FaFilePdf, FaFlask, FaHeadset, FaLeaf, FaLanguage, FaLightbulb, FaMapMarkerAlt, FaMobileAlt, FaNewspaper, FaPhone, FaQuoteLeft, FaRobot, FaSearch, FaSeedling, FaShoppingCart, FaSignOutAlt, FaSms, FaStore, FaSyncAlt, FaTint, FaTools, FaTractor, FaTruckLoading, FaWaveSquare } from "react-icons/fa";
import { api, getApiError } from "../api";
import SoilAnalysis from "./SoilAnalysis";
import CropRecommendation from "./CropRecommendation";
import LiveMap from "./LiveMap";
import ChatBot from "./ChatBot";
import AgriProcessing from "./AgriProcessing";
import WeatherSection from "./WeatherSection";
import DiseaseDetection from "./DiseaseDetection";
import BookSoilTesting from "./BookSoilTesting";
import TrendingFarming from "./TrendingFarming";
import AgriKnowledgeCenter from "./AgriKnowledgeCenter";
import "../styles/platform.css";

const LABELS = {
  en: {
    dashboard: "Dashboard",
    soil: "Soil Intelligence",
    crop: "Crop Recommendation",
    processing: "Agri Processing",
    assistant: "AI Assistant",
    analyzeSoil: "Analyze Soil",
    predictCrop: "Predict Crop",
    recommendedCrop: "Recommended Crop",
    soilScore: "Soil Health Score",
    offline: "Offline Farmer Access",
    bookSoil: "Book Soil Testing",
    soilTestingSupport: "Soil Testing Support",
    commandCenter: "Farm Action Center",
    osLabel: "Smart Agriculture + Business OS",
  },
  hi: {
    dashboard: "डैशबोर्ड",
    soil: "मिट्टी इंटेलिजेंस",
    crop: "फसल सुझाव",
    processing: "कृषि प्रोसेसिंग",
    assistant: "AI सहायक",
    analyzeSoil: "मिट्टी जांचें",
    predictCrop: "फसल बताएं",
    recommendedCrop: "सुझाई गई फसल",
    soilScore: "मिट्टी स्वास्थ्य स्कोर",
    offline: "ऑफलाइन किसान पहुंच",
    bookSoil: "मिट्टी जांच बुक करें",
    soilTestingSupport: "मिट्टी जांच सहायता",
    commandCenter: "फार्म एक्शन सेंटर",
    osLabel: "स्मार्ट कृषि + बिजनेस OS",
  },
};

const textFor = (language, key) => LABELS[language]?.[key] || LABELS.en[key] || key;

const FARMER_DASHBOARD_EYEBROW = "Farmer Command Center";

const defaultNotifications = [
  { id: 1, title: "Weather alert", detail: "Rain may affect spraying. Check Weather Intelligence before field work.", priority: "High", time: "2 min ago", read: false },
  { id: 2, title: "Soil nutrient alert", detail: "Nitrogen appears below ideal range. Review fertilizer prescription.", priority: "High", time: "12 min ago", read: false },
  { id: 3, title: "Market price alert", detail: "Wheat may be better to hold if storage is available.", priority: "Medium", time: "25 min ago", read: false },
  { id: 4, title: "Disease risk alert", detail: "High humidity can increase fungal pressure. Scout leaves.", priority: "Medium", time: "1 hr ago", read: true },
  { id: 5, title: "Soil testing status", detail: "Agent contact will be shared after request approval.", priority: "Low", time: "Today", read: true },
  { id: 6, title: "Scheme update", detail: "PM-KISAN and Soil Health Card links are available in Research & Schemes.", priority: "Low", time: "Today", read: true },
];

function NotificationBell({ language = "en" }) {
  const wrapRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("agrismart_notifications")) || defaultNotifications;
    } catch {
      return defaultNotifications;
    }
  });
  const unread = items.filter((item) => !item.read).length;
  const persist = (next) => {
    setItems(next);
    localStorage.setItem("agrismart_notifications", JSON.stringify(next));
  };

  useEffect(() => {
    if (!open) return undefined;
    const closeOnOutside = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutside);
    return () => document.removeEventListener("mousedown", closeOnOutside);
  }, [open]);

  return (
    <div className="notification-wrap" ref={wrapRef}>
      <button className="notification-bell" type="button" onClick={() => setOpen((value) => !value)} aria-label="Notifications">
        <FaBell />
        {unread > 0 && <span>{unread}</span>}
      </button>
      {open && (
        <motion.div className="notification-panel" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="notification-head">
            <div>
              <strong>{language === "hi" ? "सूचनाएं" : "Notifications"}</strong>
              <small>{unread} {language === "hi" ? "नई" : "unread"}</small>
            </div>
            <button type="button" onClick={() => persist(items.map((item) => ({ ...item, read: true })))}>{language === "hi" ? "सब पढ़ा मार्क करें" : "Mark all as read"}</button>
          </div>
          <div className="notification-list">
            {items.map((item) => (
              <article className={`notification-item ${item.read ? "read" : ""}`} key={item.id}>
                <span className={`priority-badge ${item.priority.toLowerCase()}`}>{item.priority}</span>
                <h4>{item.title}</h4>
                <p>{item.detail}</p>
                <small>{item.time}</small>
              </article>
            ))}
          </div>
          <button className="clear-notifications" type="button" onClick={() => persist([])}>{language === "hi" ? "सब हटाएं" : "Clear all"}</button>
        </motion.div>
      )}
    </div>
  );
}

export function TopBar({ user, onLogout, language = "en", onLanguageChange }) {
  return (
    <header className="topbar">
      <div>
        <span className="eyebrow">{textFor(language, "osLabel")}</span>
        <h1>{textFor(language, "commandCenter")}</h1>
      </div>
      <div className="profile-pill">
        <div>
          <strong>{user.name}</strong>
          <span>{language === "hi" ? "किसान प्रोफाइल" : "Farmer profile"} · {language === "hi" ? "नंबर प्राइवेसी सुरक्षित" : "number privacy enabled"}</span>
        </div>
        <button
          className="language-toggle"
          type="button"
          onClick={() => onLanguageChange?.(language === "en" ? "hi" : "en")}
          title={language === "en" ? "Current language: English" : "वर्तमान भाषा: हिंदी"}
          aria-label={language === "en" ? "Switch to Hindi" : "Switch to English"}
        >
          <FaLanguage /> {language === "en" ? "EN" : "हिं"}
        </button>
        <NotificationBell language={language} />
        <button onClick={onLogout}><FaSignOutAlt /></button>
      </div>
    </header>
  );
}

export function SmartAlertsPanel() {
  const alerts = [
    { title: "Rain alert", priority: "High", detail: "Rain likely in 18 hours. Delay pesticide spray." },
    { title: "Low nitrogen alert", priority: "High", detail: "Soil N below ideal range. Plan urea/compost correction." },
    { title: "Market price alert", priority: "Medium", detail: "Tomato modal price trending up 8.19%." },
    { title: "Disease risk alert", priority: "Medium", detail: "Humidity may increase fungal pressure." },
    { title: "Scheme alert", priority: "Low", detail: "PM-KISAN and Soil Health Card updates are available." },
  ];
  return (
    <section className="workspace-card smart-alerts-card">
      <span className="eyebrow">Smart alerts</span>
      <h2>Actionable Farm Alerts</h2>
      <div className="alerts-grid">
        {alerts.map((alert) => (
          <motion.article className="alert-card" key={alert.title} whileHover={{ y: -5 }}>
            <FaBell />
            <div>
              <span className={`priority-badge ${alert.priority.toLowerCase()}`}>{alert.priority}</span>
              <h3>{alert.title}</h3>
              <p>{alert.detail}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

export function FarmActionCenter({ user, go, language = "en" }) {
  const isHindi = language === "hi";
  const savedRequest = (() => {
    try {
      return JSON.parse(localStorage.getItem("agrismart_soil_request") || "null");
    } catch {
      return null;
    }
  })();
  const soilReady = localStorage.getItem("agrismart_soil_analysis_ready") === "true";
  const steps = [
    {
      icon: <FaHeadset />,
      title: isHindi ? "मिट्टी जांच बुक करें" : "Book Soil Test",
      status: savedRequest ? (isHindi ? "पूरा" : "Completed") : (isHindi ? "करना है" : "Action Needed"),
      text: isHindi ? "मिट्टी के सही मान जानने के लिए एजेंट/रिपोर्ट workflow शुरू करें।" : "Start with a soil test request so recommendations are based on real field data.",
      action: isHindi ? "मिट्टी जांच शुरू करें" : "Start Soil Test",
      target: "book-soil",
    },
    {
      icon: <FaFilePdf />,
      title: isHindi ? "रिपोर्ट देखें / अपलोड करें" : "View / Upload Soil Report",
      status: savedRequest ? (isHindi ? "उपलब्ध" : "Available") : (isHindi ? "प्रतीक्षा" : "Pending"),
      text: isHindi ? "PDF/फोटो रिपोर्ट अपलोड करें या मिट्टी के मान manually verify करें।" : "Upload a PDF/photo report or manually verify NPK, pH and micronutrient values.",
      action: isHindi ? "रिपोर्ट खोलें" : "Open Report",
      target: "soil",
    },
    {
      icon: <FaFlask />,
      title: isHindi ? "AI मिट्टी इंटेलिजेंस" : "AI Soil Intelligence",
      status: soilReady ? (isHindi ? "तैयार" : "Ready") : (isHindi ? "रिपोर्ट चाहिए" : "Needs Report"),
      text: isHindi ? "कौन सा पोषक तत्व कम है, क्या डालना है और कितनी मात्रा चाहिए।" : "Know what is low, what to add, why to add it and the exact dose per hectare.",
      action: isHindi ? "AI विश्लेषण करें" : "Run AI Analysis",
      target: "soil",
    },
    {
      icon: <FaSeedling />,
      title: isHindi ? "फसल + बीज योजना" : "Crop + Seed Plan",
      status: soilReady ? (isHindi ? "अनलॉक" : "Unlocked") : (isHindi ? "बाद में" : "Locked"),
      text: isHindi ? "कौन सी फसल उगाएं, कौन सी न उगाएं और कौन सा बीज लें।" : "See recommended crops, crops to avoid and seed category to buy.",
      action: isHindi ? "फसल योजना देखें" : "View Crop Plan",
      target: "soil",
    },
    {
      icon: <FaCloudSun />,
      title: isHindi ? "मौसम आधारित सलाह" : "Weather-Based Advisory",
      status: isHindi ? "लाइव" : "Live",
      text: isHindi ? "बारिश, स्प्रे, उर्वरक और कटाई का सही समय देखें।" : "Check rain, spray safety, fertilizer timing and harvest windows.",
      action: isHindi ? "मौसम सलाह देखें" : "Check Weather Advice",
      target: "weather",
    },
    {
      icon: <FaTruckLoading />,
      title: isHindi ? "प्रोसेसिंग + लाभ" : "Processing + Profit Plan",
      status: isHindi ? "वैकल्पिक" : "Optional",
      text: isHindi ? "कच्चा बेचें या प्रोसेस करके अधिक लाभ कमाएं, इसकी तुलना करें।" : "Compare raw selling vs processing and choose the higher-profit path.",
      action: isHindi ? "लाभ योजना देखें" : "Open Profit Plan",
      target: "business",
    },
    {
      icon: <FaShoppingCart />,
      title: isHindi ? "इनपुट खरीदें" : "Buy Required Inputs",
      status: soilReady ? (isHindi ? "सुझाव उपलब्ध" : "Recommendations Ready") : (isHindi ? "AI सलाह के बाद" : "After AI Advice"),
      text: isHindi ? "यूरिया, DAP, पोटाश, जिंक, बीज और उपकरण सीधे खरीदें।" : "Buy urea, DAP, potash, zinc, seeds and tools from the input marketplace.",
      action: isHindi ? "मार्केटप्लेस खोलें" : "Open Marketplace",
      target: "marketplace",
    },
  ];

  const actionCards = [
    {
      icon: <FaHeadset />,
      title: isHindi ? "मिट्टी जांच बुक करें" : "Book Soil Test",
      text: isHindi ? "अगर मिट्टी के मान नहीं पता हैं, पहले मिट्टी जांच बुक करें।" : "If you do not know soil values, start here first.",
      button: isHindi ? "बुक करें" : "Book Now",
      target: "book-soil",
    },
    {
      icon: <FaFlask />,
      title: isHindi ? "AI सिफारिश पाएं" : "Get AI Recommendation",
      text: isHindi ? "मिट्टी रिपोर्ट से उर्वरक, बीज और फसल सलाह पाएं।" : "Use soil report values to get fertilizer, seed and crop advice.",
      button: isHindi ? "विश्लेषण करें" : "Analyze Soil",
      target: "soil",
    },
    {
      icon: <FaStore />,
      title: isHindi ? "जरूरी सामान खरीदें" : "Buy Required Inputs",
      text: isHindi ? "AI द्वारा सुझाए गए खाद, बीज और उपकरण खोजें।" : "Find fertilizers, seeds and tools recommended by the AI plan.",
      button: isHindi ? "बाज़ार खोलें" : "Open Market",
      target: "marketplace",
    },
    {
      icon: <FaCloudSun />,
      title: isHindi ? "आज खेत में क्या करें?" : "What to do today?",
      text: isHindi ? "मौसम के आधार पर स्प्रे, खाद और कटाई का फैसला लें।" : "Use weather to decide spraying, fertilizer and harvest timing.",
      button: isHindi ? "मौसम देखें" : "Check Weather",
      target: "weather",
    },
  ];

  return (
    <div className="farm-action-center">
      <section className="farm-action-hero">
        <div>
          <span className="eyebrow">{isHindi ? "किसान के लिए सरल कार्य केंद्र" : "Simple farmer-first workflow"}</span>
          <h2>{isHindi ? `नमस्ते ${user.name?.split(" ")[0] || "किसान"}, आज क्या करना है?` : `Hello ${user.name?.split(" ")[0] || "Farmer"}, what do you want to do today?`}</h2>
          <p>{isHindi ? "पहले मिट्टी जांच, फिर रिपोर्ट, फिर AI सलाह, फिर सही खाद/बीज खरीदें।" : "Follow one clear path: test soil, verify report, get AI advice, buy the right inputs and act at the right time."}</p>
        </div>
        <div className="farm-status-card">
          <span>{isHindi ? "खेत स्थिति" : "Farm status"}</span>
          <strong>{soilReady ? (isHindi ? "AI सिफारिश तैयार" : "AI recommendation ready") : savedRequest ? (isHindi ? "रिपोर्ट का इंतजार" : "Waiting for report") : (isHindi ? "मिट्टी जांच बाकी" : "Soil test pending")}</strong>
          <p>{isHindi ? "SMS/फोन notification workflow prototype ready." : "SMS/phone notification workflow is ready as a prototype."}</p>
        </div>
      </section>

      <section className="farm-flow-panel">
        <div className="section-head">
          <span className="eyebrow">{isHindi ? "मुख्य किसान यात्रा" : "Core Farmer Journey"}</span>
          <h2>{isHindi ? "Step-by-step Farm Action Flow" : "Step-by-step Farm Action Flow"}</h2>
        </div>
        <div className="farm-progress-flow">
          {steps.map((step, index) => (
            <motion.article className="farm-step-card" key={step.title} whileHover={{ y: -5 }}>
              <div className="farm-step-index">{index + 1}</div>
              <div className="farm-step-icon">{step.icon}</div>
              <span className={`farm-step-status ${step.status.toLowerCase().replaceAll(" ", "-")}`}>{step.status}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <button onClick={() => go(step.target)}>{step.action}</button>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="farmer-action-grid">
        {actionCards.map((card) => (
          <motion.article className="farmer-action-card" key={card.title} whileHover={{ y: -7 }}>
            {card.icon}
            <h3>{card.title}</h3>
            <p>{card.text}</p>
            <button onClick={() => go(card.target)}>{card.button}</button>
          </motion.article>
        ))}
      </section>

      <section className="phone-followup-panel">
        <div>
          <span className="eyebrow">{isHindi ? "फोन और SMS follow-up" : "Phone and SMS follow-up"}</span>
          <h3>{isHindi ? "किसान को update phone पर भी मिलेगा" : "Farmers also get follow-up on phone"}</h3>
          <p>{isHindi ? "Prototype SMS: आपकी मिट्टी रिपोर्ट तैयार है। AgriSmart AI खोलकर उर्वरक और फसल सलाह देखें।" : "Prototype SMS: Your soil report is ready. Open AgriSmart AI to view fertilizer and crop recommendations."}</p>
        </div>
        <button onClick={() => go("offline")}>{isHindi ? "ऑफलाइन workflow देखें" : "View Offline Workflow"}</button>
      </section>
    </div>
  );
}

export function DashboardHome({ user, go, language = "en" }) {
  const hour = new Date().getHours();
  const isHindi = language === "hi";
  const greeting = isHindi
    ? `नमस्ते ${user.name?.split(" ")[0] || "Farmer"} 👋`
    : `${hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening"}, ${user.name?.split(" ")[0] || "Farmer"} 👋`;
  const priorityActions = [
    { icon: "💰", title: "HOLD WHEAT STOCK", hi: "गेहूं अभी रोकें", metric: "+8% within 5 days", hiMetric: "5 दिन में +8%", reason: "Demand increasing in nearby mandis.", hiReason: "नजदीकी मंडियों में मांग बढ़ रही है।", impact: "HIGH PROFIT IMPACT", hiImpact: "उच्च लाभ प्रभाव", confidence: 91, urgency: "High", hiUrgency: "उच्च", time: "Generated 2 mins ago", hiTime: "2 मिनट पहले बनाया गया", action: "View Market Intelligence", hiAction: "मंडी इंटेलिजेंस देखें", target: "market-prediction" },
    { icon: "🌱", title: "APPLY NITROGEN SUPPLEMENT", hi: "नाइट्रोजन पूरक दें", metric: "+12% yield improvement", hiMetric: "+12% पैदावार सुधार", reason: "Nitrogen is critically low in latest soil profile.", hiReason: "नवीनतम मिट्टी प्रोफाइल में नाइट्रोजन बहुत कम है।", impact: "YIELD RECOVERY", hiImpact: "पैदावार सुधार", confidence: 88, urgency: "High", hiUrgency: "उच्च", time: "Generated 4 mins ago", hiTime: "4 मिनट पहले बनाया गया", action: "View Fertilizer Plan", hiAction: "उर्वरक योजना देखें", target: "soil" },
    { icon: "🌧", title: "FOLLOW WEATHER ADVISORY", hi: "मौसम सलाह देखें", metric: "Spray + fertilizer timing", hiMetric: "स्प्रे + उर्वरक समय", reason: "Rain probability is elevated within 24 hours.", hiReason: "24 घंटे में बारिश की संभावना अधिक है।", impact: "RISK REDUCTION", hiImpact: "जोखिम कम करें", confidence: 84, urgency: "Medium", hiUrgency: "मध्यम", time: "Generated 6 mins ago", hiTime: "6 मिनट पहले बनाया गया", action: "View Weather", hiAction: "मौसम देखें", target: "weather" },
    { icon: "🏭", title: "PROCESS WHEAT INTO ATTA", hi: "गेहूं से आटा बनाएं", metric: "+138% profit boost", hiMetric: "+138% लाभ बढ़ोतरी", reason: "Raw selling Rs 21,000 vs processed selling Rs 50,000.", hiReason: "कच्ची बिक्री ₹21,000 बनाम प्रोसेस्ड बिक्री ₹50,000।", impact: "VALUE ADDITION", hiImpact: "वैल्यू एडिशन", confidence: 93, urgency: "High", hiUrgency: "उच्च", time: "Generated 8 mins ago", hiTime: "8 मिनट पहले बनाया गया", action: "Open Agri Processing", hiAction: "कृषि प्रोसेसिंग खोलें", target: "business" },
  ];
  const intelligence = [
    { label: "Soil Health", hi: "मिट्टी स्वास्थ्य", value: "72", unit: "/100", detail: "pH 6.5 · N low · P ok · K low", hiDetail: "pH 6.5 · N कम · P ठीक · K कम", action: "Apply N correction today", hiAction: "आज नाइट्रोजन सुधार करें" },
    { label: "Recommended Crop", hi: "सुझाई फसल", value: "Wheat", hiValue: "गेहूं", unit: "91%", detail: "Best fit for black soil + season", hiDetail: "काली मिट्टी और मौसम के लिए उपयुक्त", action: "Proceed after soil check", hiAction: "मिट्टी जांच के बाद आगे बढ़ें" },
    { label: "Disease Risk", hi: "रोग जोखिम", value: "34%", unit: "risk", hiUnit: "जोखिम", detail: "Humidity may raise fungal pressure", hiDetail: "नमी से फंगल दबाव बढ़ सकता है", action: "Scout leaves before spray", hiAction: "स्प्रे से पहले पत्ते जांचें" },
    { label: "Weather-Based Advisory", hi: "मौसम आधारित सलाह", value: "Rain", hiValue: "बारिश", unit: "24h", detail: "Rain, humidity and temperature guidance", hiDetail: "बारिश, नमी और तापमान आधारित सलाह", action: "Delay spray/fertilizer if rain rises", hiAction: "बारिश बढ़े तो स्प्रे/उर्वरक रोकें" },
    { label: "Offline Access", hi: "ऑफलाइन पहुंच", value: "Ready", hiValue: "तैयार", unit: "IVR", detail: "SMS and call workflow active", hiDetail: "SMS और कॉल वर्कफ्लो सक्रिय", action: "Use 1800-AGRI-AI", hiAction: "1800-AGRI-AI उपयोग करें" },
  ];
  const trendCards = [
    { name: "Mushroom Farming", profit: "Rs 45k-1.2L/cycle", cost: "Rs 35k-80k", demand: "Very High", climate: "Cool indoor", level: "High" },
    { name: "Hydroponics", profit: "Rs 50k-2L/month", cost: "Rs 1.5L-8L", demand: "Urban high", climate: "Controlled", level: "High" },
    { name: "Dragon Fruit", profit: "Rs 4L-8L/year", cost: "Rs 3L-6L/acre", demand: "Growing", climate: "Warm", level: "Medium" },
  ];
  const quickActions = [
    [textFor(language, "analyzeSoil"), "soil", <FaFlask />],
    [textFor(language, "bookSoil"), "book-soil", <FaHeadset />],
    [textFor(language, "predictCrop"), "crop", <FaSeedling />],
    [isHindi ? "बेचने का सही समय देखें" : "Check Best Time to Sell", "market-prediction", <FaChartLine />],
    [isHindi ? "बाज़ार खोलें" : "Open Marketplace", "marketplace", <FaStore />],
    [isHindi ? "AI से पूछें" : "Ask AI", "assistant", <FaRobot />],
  ];

  return (
    <div className="dashboard-command-center">
      <section className="ai-command-bar">
        <div>
          <span className="eyebrow">{isHindi ? "डैशबोर्ड · आज का AI फार्म निर्णय केंद्र · किसान कमांड सेंटर" : `${textFor(language, "dashboard")} · TODAY'S AI FARM DECISION CENTER · ${FARMER_DASHBOARD_EYEBROW}`}</span>
          <h2>{greeting}</h2>
          <p>{isHindi ? "भोपाल • काली मिट्टी कृषि क्षेत्र" : "Bhopal • Black Soil Farming Zone"}</p>
        </div>
        <div className="ai-summary">
          <span className="ai-pulse"></span>
          <strong>{isHindi ? "AI ने पहचाना:" : "AI detected:"}</strong>
          <p>{isHindi ? "आज 2 लाभ अवसर · 1 मौसम अलर्ट · 1 पोषक समस्या" : "2 profit opportunities · 1 weather alert · 1 nutrient issue today"}</p>
        </div>
      </section>

      <div className="live-status-strip">
        {[
          ["AI ACTIVE", "AI सक्रिय"],
          ["Weather Synced", "मौसम सिंक हुआ"],
          ["Market Tracking Live", "मंडी ट्रैकिंग लाइव"],
          ["Farming Advisory Active", "खेती सलाह सक्रिय"],
          ["AI Assistant Online", "AI सहायक ऑनलाइन"],
        ].map(([item, hiItem]) => (
          <span key={item}><i></i>{isHindi ? hiItem : item}</span>
        ))}
      </div>

      <section className="dashboard-quick-actions">
        {quickActions.map(([label, target, icon]) => (
          <motion.button key={target} whileHover={{ y: -4 }} onClick={() => go(target)}>
            {icon}
            <span>{label}</span>
          </motion.button>
        ))}
      </section>

      <section className="soil-testing-support-strip">
        <div>
          <span className="eyebrow">{textFor(language, "soilTestingSupport")}</span>
          <h3>{isHindi ? "मिट्टी के मान नहीं जानते?" : "Don’t know your soil values?"}</h3>
          <p>{isHindi ? "नजदीकी मिट्टी जांच एजेंट बुक करें और रिपोर्ट अपडेट SMS से पाएं।" : "Book a nearby soil testing agent and receive report updates through SMS."}</p>
        </div>
        <button onClick={() => go("book-soil")}>{textFor(language, "bookSoil")}</button>
      </section>

      <section className="decision-section">
        <div className="section-head">
          <span className="eyebrow">{isHindi ? "AI प्राथमिक कार्य" : "AI Priority Actions"}</span>
          <h2>{isHindi ? "किसान को आज क्या करना चाहिए?" : "What should the farmer do today?"}</h2>
          <p>{isHindi ? "हर सुझाव लाभ, जोखिम, मिट्टी, मौसम या बाजार बदलाव से जुड़ा है।" : "Every recommendation is tied to profit, risk, soil, weather or market movement."}</p>
        </div>
        <div className="priority-action-grid">
          {priorityActions.map((item, index) => (
            <motion.article
              className="priority-action-card"
              key={item.title}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -8, scale: 1.01 }}
            >
              <div className="priority-topline">
                <span className="priority-icon">{item.icon}</span>
                <span className={`priority-badge ${item.urgency.toLowerCase()}`}>{isHindi ? item.hiUrgency : item.urgency}</span>
              </div>
              <h3>{isHindi ? item.hi : item.title}</h3>
              <strong>{isHindi ? item.hiMetric : item.metric}</strong>
              <p>{isHindi ? item.hiReason : item.reason}</p>
              <div className="priority-meta">
                <span>{isHindi ? item.hiImpact : item.impact}</span>
                <span>{item.confidence}% {isHindi ? "AI भरोसा" : "AI confidence"}</span>
                <small>{isHindi ? item.hiTime : item.time}</small>
              </div>
              <button onClick={() => go(item.target)}>{isHindi ? item.hiAction : item.action}</button>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="farm-intelligence-section">
        <div className="section-head">
          <span className="eyebrow">{isHindi ? "लाइव फार्म इंटेलिजेंस ग्रिड" : "Live Farm Intelligence Grid"}</span>
          <h2>{isHindi ? "वर्तमान खेत स्थिति और अगला कदम" : "Current farm state and next action"}</h2>
        </div>
        <div className="farm-intel-grid">
          {intelligence.map((item) => (
            <motion.article className="farm-intel-card" key={item.label} whileHover={{ y: -6 }}>
              <span>{isHindi ? item.hi : item.label}</span>
              <h3>{isHindi ? item.hiValue || item.value : item.value}<small>{isHindi ? item.hiUnit || item.unit : item.unit}</small></h3>
              <p>{isHindi ? item.hiDetail : item.detail}</p>
              <strong>{isHindi ? item.hiAction : item.action}</strong>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="precision-preview-section">
        <div className="section-head">
          <span className="eyebrow">{isHindi ? "मौसम आधारित सलाह" : "Weather-Based Advisory"}</span>
          <h2>{isHindi ? "बारिश, स्प्रे, उर्वरक और कटाई के निर्णय" : "Rain, spray, fertilizer and harvest decisions"}</h2>
        </div>
        <div className="precision-preview-grid single">
          <motion.article className="precision-preview-card" whileHover={{ y: -6 }} onClick={() => go("weather")}>
            <FaTint />
            <span>{isHindi ? "मौसम आधारित सलाह" : "Weather-Based Advisory"}</span>
            <h3>{isHindi ? "सिंचाई और स्प्रे रोकें" : "Delay irrigation and spraying"}</h3>
            <p>{isHindi ? "बारिश, नमी और तापमान के आधार पर सिंचाई, स्प्रे, उर्वरक और कटाई की सलाह।" : "Rain, humidity and temperature-based guidance for irrigation, spraying, fertilizer and harvest planning."}</p>
            <strong>{isHindi ? "मौसम इंटेलिजेंस खोलें" : "Open Weather Intelligence"}</strong>
          </motion.article>
        </div>
      </section>

      <section className="business-intelligence-section">
        <div className="business-ai-copy">
          <span className="eyebrow">{isHindi ? "फार्म बिजनेस इंटेलिजेंस" : "Farm Business Intelligence"}</span>
          <h2>{isHindi ? "गेहूं को आटा/सूजी में बदलकर +138% लाभ पाएं।" : "Convert wheat into atta/suji for +138% profit."}</h2>
          <div className="business-money-grid">
            <div><span>{isHindi ? "कच्ची बिक्री" : "Raw Selling"}</span><strong>₹21,000</strong></div>
            <div><span>{isHindi ? "प्रोसेस्ड बिक्री" : "Processed Selling"}</span><strong>₹50,000</strong></div>
            <div><span>{isHindi ? "बेचने का सही समय" : "Best Time to Sell"}</span><strong>{isHindi ? "5 दिन रोकें" : "Hold 5 days"}</strong></div>
            <div><span>{isHindi ? "मांग संकेतक" : "Demand Indicator"}</span><strong>{isHindi ? "बढ़ रहा है ↑" : "Rising ↑"}</strong></div>
          </div>
          <p>{isHindi ? "AI सुझाव: गेहूं सुरक्षित रखें, मंडी भाव देखें और मिल उपलब्ध होने पर आटा बनाएं।" : "AI recommendation: store wheat safely, track mandi price, and process into atta when mill capacity is available."}</p>
          <button onClick={() => go("market-prediction")}>{isHindi ? "बेचने का सही समय खोलें" : "Open Best Time to Sell"}</button>
        </div>
        <div className="business-chart-panel">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={[
              { name: "Raw", value: 21000 },
              { name: "Hold", value: 23600 },
              { name: "Atta", value: 50000 },
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(34, 99, 77, .14)" />
              <XAxis dataKey="name" stroke="#52675d" />
              <YAxis stroke="#52675d" />
              <Tooltip />
              <Bar dataKey="value" fill="#22c55e" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <ResponsiveContainer width="100%" height={150}>
            <LineChart data={[
              { day: "Today", price: 2275 },
              { day: "D+2", price: 2340 },
              { day: "D+5", price: 2457 },
            ]}>
              <Line type="monotone" dataKey="price" stroke="#38bdf8" strokeWidth={3} dot={{ r: 4 }} />
              <XAxis dataKey="day" stroke="#52675d" />
              <Tooltip />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="offline-command-panel">
        <div>
          <span className="eyebrow">{isHindi ? "ऑफलाइन किसान पहुंच" : "Offline Farmer Access"}</span>
          <h2>{isHindi ? "अगर किसान के पास स्मार्टफोन नहीं है तो?" : "What if the farmer has no smartphone?"}</h2>
          <p>{isHindi ? "IVR, SMS और मिट्टी एजेंट सहायता से AgriSmart कीपैड फोन और स्थानीय नेटवर्क पर भी काम करता है।" : "IVR, SMS and soil-agent access keep AgriSmart usable from keypad phones and local field networks."}</p>
          <div className="offline-access-pills">
            <span>📞 IVR Access: 1800-AGRI-AI</span>
            <span>📩 SMS: SOIL N30 P40 K20 PH6.5</span>
            <span>🧑‍🌾 Nearest soil agent available</span>
          </div>
        </div>
        <div className="mini-phone-visual">
          <strong>1800-AGRI-AI</strong>
          <p>{isHindi ? "किसान कॉल करता है → भाषा चुनता है → समस्या बोलता है → AI आवाज में सलाह देता है" : "Farmer calls → chooses language → speaks issue → AI responds with voice guidance"}</p>
          <span>{isHindi ? "SMS जवाब: नाइट्रोजन कम है। यूरिया डालें। सबसे अच्छी फसल: गेहूं।" : "SMS Reply: Nitrogen low. Apply Urea. Best crop: Wheat."}</span>
          <button onClick={() => go("offline")}>{isHindi ? "ऑफलाइन पहुंच खोलें" : "Open Offline Access"}</button>
        </div>
      </section>

      <section className="trending-dashboard-section">
        <div className="section-head">
          <span className="eyebrow">{isHindi ? "हाई-प्रॉफिट ट्रेंडिंग खेती" : "Trending High-Profit Farming"}</span>
          <h2>{isHindi ? "हाई-प्रॉफिट खेती आइडिया खोजें" : "Explore High-Profit Farming Ideas"}</h2>
          <p>{isHindi ? "आधुनिक खेती अवसरों की तुलना करें और AI मेंटर से सवाल पूछें।" : "Open the training hub to compare modern farming opportunities and ask an AI mentor."}</p>
        </div>
        <div className="dashboard-trend-grid">
          {trendCards.map((item) => (
            <motion.article className="dashboard-trend-card" key={item.name} whileHover={{ y: -7 }}>
              <span>{isHindi ? "ट्रेंडिंग" : "Trending"}</span>
              <h3>{item.name}</h3>
              <p>{item.profit}</p>
              <small>{isHindi ? "शुरुआती लागत" : "Startup"}: {item.cost}</small>
              <small>{isHindi ? "मांग" : "Demand"}: {item.demand} · {isHindi ? "जलवायु" : "Climate"}: {item.climate}</small>
              <strong>{isHindi ? `${item.level === "High" ? "उच्च" : "मध्यम"} लाभ क्षमता` : `${item.level} profitability`}</strong>
              <button onClick={() => go("trending")}>{isHindi ? "ट्रेनिंग शुरू करें" : "Start Training"}</button>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="knowledge-preview-section">
        <div className="section-head">
          <span className="eyebrow">{isHindi ? "नवीनतम किसान अवसर" : "Latest Farmer Opportunities"}</span>
          <h2>{isHindi ? "ज्ञान, योजनाएं और ट्रेनिंग जिन पर किसान आज काम कर सकते हैं" : "Knowledge, schemes and training farmers can act on today"}</h2>
        </div>
        <div className="knowledge-preview-grid">
          {(isHindi ? [
            ["PM-KISAN लाभ अपडेट", "पात्रता और आधिकारिक पोर्टल स्थिति देखें।"],
            ["हाइड्रोपोनिक्स हाई-प्रॉफिट ट्रेंड", "प्रीमियम पत्तेदार सब्जियों के लिए कम जमीन और कम पानी चाहिए।"],
            ["मशरूम खेती ट्रेनिंग उपलब्ध", "कम निवेश वाला इंडोर खेती यूनिट शुरू करें।"],
          ] : [
            ["PM-KISAN benefit update", "Check eligibility and official portal status."],
            ["Hydroponics high-profit trend", "Premium leafy greens need low land and less water."],
            ["Mushroom farming training available", "Start a low-investment indoor farming unit."],
          ]).map(([title, detail]) => (
            <motion.article className="knowledge-preview-card" key={title} whileHover={{ y: -6 }}>
              <FaLightbulb />
              <h3>{title}</h3>
              <p>{detail}</p>
            </motion.article>
          ))}
        </div>
        <button className="knowledge-preview-button" onClick={() => go("research")}>{isHindi ? "ज्ञान केंद्र खोलें" : "Open Knowledge Center"}</button>
      </section>
    </div>
  );
}

export function RightRail({ go }) {
  return (
    <aside className="right-rail">
      <div className="rail-card">
        <h3>AI Recommendations</h3>
        <p><FaBolt /> Process wheat into flour when margin crosses 45%.</p>
        <p><FaCloudSun /> Delay pesticide spray before rainfall.</p>
        <p><FaCheckCircle /> Request soil test before high-value sowing.</p>
      </div>
      <div className="rail-card">
        <h3>Fast Actions</h3>
        <button onClick={() => go("assistant")}>Ask AI</button>
        <button onClick={() => go("marketplace")}>Open Market</button>
      </div>
    </aside>
  );
}

export function MarketplaceModule() {
  const [tab, setTab] = useState("buy");
  const [inputData, setInputData] = useState({ products: [], categories: ["All"], shops: [], home_guides: [] });
  const [inputCategory, setInputCategory] = useState("All");
  const [inputSearch, setInputSearch] = useState(() => localStorage.getItem("agrismart_market_filter") || "");
  const [cartCount, setCartCount] = useState(0);
  const [priceData, setPriceData] = useState({ prices: [], crops: [], states: [], markets: [], summary: {} });
  const [priceFilters, setPriceFilters] = useState({ crop: "", state: "", market: "" });
  const [selectedPriceId, setSelectedPriceId] = useState("");
  const [loadingPrices, setLoadingPrices] = useState(true);
  const [priceError, setPriceError] = useState("");

  const loadInputs = async (category = inputCategory, search = inputSearch) => {
    try {
      const response = await api.get("/farm-inputs", { params: { category, search } });
      setInputData(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    let ignore = false;
    const savedFilter = localStorage.getItem("agrismart_market_filter") || "";
    api.get("/farm-inputs", { params: { category: "All", search: savedFilter } })
      .then((response) => {
        if (!ignore) setInputData(response.data);
      })
      .catch(console.error);
    return () => { ignore = true; };
  }, []);

  const updateInputCategory = (category) => {
    setInputCategory(category);
    loadInputs(category, inputSearch);
  };

  const updateInputSearch = (value) => {
    setInputSearch(value);
    loadInputs(inputCategory, value);
  };

  const loadPrices = async (filters = priceFilters) => {
    setLoadingPrices(true);
    setPriceError("");
    try {
      const response = await api.get("/mandi-prices", { params: filters });
      setPriceData(response.data);
      setSelectedPriceId((response.data.prices[0]?.market || "") + (response.data.prices[0]?.crop || ""));
    } catch (err) {
      setPriceError(getApiError(err));
    } finally {
      setLoadingPrices(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    api.get("/mandi-prices", { params: { crop: "", state: "", market: "" } })
      .then((response) => {
        if (ignore) return;
        setPriceData(response.data);
        setSelectedPriceId((response.data.prices[0]?.market || "") + (response.data.prices[0]?.crop || ""));
      })
      .catch((err) => {
        if (!ignore) setPriceError(getApiError(err));
      })
      .finally(() => {
        if (!ignore) setLoadingPrices(false);
      });
    return () => { ignore = true; };
  }, []);

  const updatePriceFilter = (key, value) => {
    const next = { ...priceFilters, [key]: value };
    setPriceFilters(next);
    loadPrices(next);
  };

  const selectedPrice = priceData.prices.find((item) => `${item.market}${item.crop}` === selectedPriceId) || priceData.prices[0];
  const chartData = selectedPrice?.history || [];

  return (
    <section className="workspace-card marketplace-shell">
      <div className="marketplace-tabs" role="tablist" aria-label="Marketplace sections">
        {[
          ["buy", "Inputs", <FaStore />],
          ["prices", "Mandi Prices", <FaChartLine />],
        ].map(([key, label, icon]) => (
          <button key={key} className={tab === key ? "active" : ""} onClick={() => setTab(key)}>
            {icon}
            {label}
          </button>
        ))}
      </div>

      {tab === "buy" && (
        <>
          <div className="marketplace-hero">
            <div>
              <span className="eyebrow">Agri input network</span>
              <h2>Agri Marketplace</h2>
              <p>Buy seeds, fertilizers, organic inputs, pesticides, tools and equipment from nearby agri suppliers.</p>
            </div>
            <div className="market-actions">
              <label className="market-search"><FaSearch /><input value={inputSearch} onChange={(e) => updateInputSearch(e.target.value)} placeholder="Search pesticide, fertilizer, tools..." /></label>
              <button><FaShoppingCart /> Cart {cartCount}</button>
            </div>
          </div>
          <div className="input-category-tabs">
            {inputData.categories.map((category) => (
              <button key={category} className={inputCategory === category ? "active" : ""} onClick={() => updateInputCategory(category)}>
                {category === "Tools" ? <FaTools /> : category === "Equipment" ? <FaTractor /> : <FaLeaf />}
                {category}
              </button>
            ))}
          </div>
          <div className="market-grid input-grid">
            {inputData.products.map((item) => (
              <motion.article className="market-card-pro input-product-card" key={item.id} whileHover={{ y: -6 }}>
                <div className="input-card-visual">
                  {item.category === "Tools" ? <FaTools /> : item.category === "Equipment" ? <FaTractor /> : <FaLeaf />}
                  <span>{item.category}</span>
                </div>
                <div className="product-head">
                  <span>{item.supplier}</span>
                  <small>★ {item.rating}</small>
                </div>
                <h3>{item.name}</h3>
                <p>{item.purpose}</p>
                <strong>Rs {item.price}</strong>
                <small>{item.unit} · {item.dosage}</small>
                <div className="shop-mini">
                  <span><FaMapMarkerAlt /> {item.shop?.name}</span>
                  <small>{item.shop?.location} · {item.shop?.distance_km} km</small>
                </div>
                <div className="card-action-row">
                  <button onClick={() => setCartCount((count) => count + 1)}><FaShoppingCart /> Add</button>
                  <button className="ghost-button"><FaPhone /> {item.shop?.phone || "Request callback"}</button>
                </div>
              </motion.article>
            ))}
          </div>
          <div className="buy-support-grid">
            <section className="support-panel">
              <h3>Nearby Agri Shops</h3>
              <div className="shop-grid">
                {inputData.shops.map((shop) => (
                  <article className="shop-card" key={shop.id}>
                    <span>{shop.type}</span>
                    <h4>{shop.name}</h4>
                    <p><FaMapMarkerAlt /> {shop.location} · {shop.distance_km} km</p>
                    <p><FaPhone /> {shop.phone}</p>
                    <small>{shop.hours}</small>
                  </article>
                ))}
              </div>
            </section>
            <section className="support-panel">
              <h3>Make Organic Inputs at Home</h3>
              <div className="home-guide-grid">
                {inputData.home_guides.map((guide) => (
                  <article className="home-guide-card" key={guide.title}>
                    <span>{guide.category} · {guide.time}</span>
                    <h4>{guide.title}</h4>
                    <p><strong>Materials:</strong> {guide.materials.join(", ")}</p>
                    <ol>
                      {guide.steps.slice(0, 4).map((step) => <li key={step}>{step}</li>)}
                    </ol>
                    <small>{guide.use}</small>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </>
      )}

      {tab === "prices" && (
        <div className="mandi-price-module">
          <div className="marketplace-hero">
            <div>
              <span className="eyebrow">APMC price intelligence</span>
              <h2>Live Mandi Prices</h2>
              <p>Daily modal prices, up/down movement and crop price graph for smarter selling.</p>
            </div>
            <button className="refresh-button" onClick={() => loadPrices()} disabled={loadingPrices}><FaSyncAlt /> Refresh</button>
          </div>
          <div className="mandi-toolbar">
            <select value={priceFilters.crop} onChange={(e) => updatePriceFilter("crop", e.target.value)}>
              <option value="">All crops</option>
              {priceData.crops.map((crop) => <option key={crop} value={crop}>{crop}</option>)}
            </select>
            <select value={priceFilters.state} onChange={(e) => updatePriceFilter("state", e.target.value)}>
              <option value="">All states</option>
              {priceData.states.map((state) => <option key={state} value={state}>{state}</option>)}
            </select>
            <select value={priceFilters.market} onChange={(e) => updatePriceFilter("market", e.target.value)}>
              <option value="">All markets</option>
              {priceData.markets.map((market) => <option key={market} value={market}>{market}</option>)}
            </select>
          </div>
          {priceError && <p className="form-error">{priceError}</p>}
          <div className="mandi-summary-grid">
            <div><span>Best sell signal</span><strong>{priceData.summary?.best_sell_now || "Loading..."}</strong></div>
            <div><span>Risk alert</span><strong>{priceData.summary?.watchlist || "Loading..."}</strong></div>
            <div><span>AI advice</span><strong>{priceData.summary?.recommendation || "Compare raw and processed value."}</strong></div>
          </div>
          <div className="mandi-layout">
            <div className="mandi-table-card">
              <div className="table-head">
                <h3>Market Rate Board</h3>
                <span>{loadingPrices ? "Updating..." : `Last updated: ${priceData.last_updated || "08/05/2026"}`}</span>
              </div>
              <div className="mandi-table">
                <div className="mandi-row head">
                  <span>Crop</span><span>Market</span><span>Modal</span><span>Range</span><span>Trend</span><span>Season</span>
                </div>
                {priceData.prices.map((item) => (
                  <button className={`mandi-row ${selectedPriceId === `${item.market}${item.crop}` ? "selected" : ""}`} key={`${item.market}${item.crop}`} onClick={() => setSelectedPriceId(`${item.market}${item.crop}`)}>
                    <span><strong>{item.crop}</strong><small>{item.variety}</small></span>
                    <span>{item.market}<small>{item.state}</small></span>
                    <span>Rs {item.modal_price}</span>
                    <span>Rs {item.min_price} - Rs {item.max_price}</span>
                    <span className={item.trend === "up" ? "trend-up" : "trend-down"}>{item.trend === "up" ? <FaArrowUp /> : <FaArrowDown />} {Math.abs(item.change_percent)}%</span>
                    <span>{item.season}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="price-chart-card">
              <h3>{selectedPrice ? `${selectedPrice.crop} Price Movement` : "Crop Price Movement"}</h3>
              <p>{selectedPrice ? `${selectedPrice.market}, ${selectedPrice.state} · ${selectedPrice.unit}` : "Select a mandi row to view the graph."}</p>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(34, 99, 77, .14)" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="price" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
              <div className="price-source-note">
                Source: {priceData.source}. {priceData.live ? "Live API connected." : "Set DATA_GOV_API_KEY for live official feed."}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function SoilAgentModule({ user }) {
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({
    farmer: user.name,
    village: "Sehore",
    location: "Sehore, Madhya Pradesh",
    soil_type: "Black cotton soil",
    crop: "Wheat",
    test_types: ["Standard NPK Analysis", "Full Micronutrient Panel"],
  });
  const statuses = ["Booked & Confirmed", "Agent Assigned", "Sample Collection", "Lab Testing", "Report Ready"];
  const testTypes = [
    "Standard NPK Analysis",
    "Full Micronutrient Panel",
    "Organic Matter Analysis",
    "Heavy Metal Screening",
    "Complete Soil Health Report",
    "pH and Salinity Check",
  ];

  const load = () => api.get("/soil-requests").then((res) => setRequests(res.data.requests));
  useEffect(() => { load(); }, []);

  const create = async () => {
    await api.post("/soil-requests", form);
    load();
  };

  return (
    <section className="workspace-card">
      <span className="eyebrow">Field service workflow</span>
      <h2>Book Soil Test</h2>
      <p>Farmer enters details, chooses test packages, system assigns an agent and lab, then tracks the full soil test process.</p>
      <div className="soil-booking-grid">
        <input value={form.farmer} placeholder="Farmer name" onChange={(e) => setForm({ ...form, farmer: e.target.value })} />
        <input value={form.soil_type} placeholder="Soil type" onChange={(e) => setForm({ ...form, soil_type: e.target.value })} />
        <input value={form.location} placeholder="Location" onChange={(e) => setForm({ ...form, location: e.target.value, village: e.target.value })} />
        <input value={form.crop} placeholder="Crop" onChange={(e) => setForm({ ...form, crop: e.target.value })} />
      </div>
      <div className="test-type-grid">
        {testTypes.map((test) => (
          <label className="test-chip" key={test}>
            <input
              type="checkbox"
              checked={form.test_types.includes(test)}
              onChange={(event) => {
                const selected = event.target.checked
                  ? [...form.test_types, test]
                  : form.test_types.filter((item) => item !== test);
                setForm({ ...form, test_types: selected });
              }}
            />
            <span>{test}</span>
          </label>
        ))}
      </div>
      <div className="action-row">
        <button onClick={create}>Book Soil Test</button>
      </div>
      <div className="timeline-list">
        {requests.map((item) => (
          <article className="timeline-card" key={item.id}>
            <div className="soil-request-head">
              <div>
                <h3>{item.farmer} · {item.crop}</h3>
                <p>{item.soil_type} · {item.location || item.village}</p>
              </div>
              <strong>{item.status}</strong>
            </div>
            <div className="agent-lab-grid">
              <span><FaLeaf /> Tests: {(item.test_types || []).join(", ")}</span>
              <span><FaPhone /> Agent: {item.agent} · {item.agent_phone}</span>
              <span><FaFlask /> Lab: {item.lab}</span>
              <span><FaFilePdf /> Report ETA: {item.report_eta}</span>
            </div>
            <div className="progress-track">
              {statuses.map((status) => <span className={item.timeline.includes(status) ? "done" : ""} key={status}>{status}</span>)}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ResearchModule() {
  const [data, setData] = useState({ reports: [], charts: [], ai_insights: [], papers: [], industry_news: [], weekly_report: null, trends: [], sustainability_score: 0, opportunities: [] });
  const [open, setOpen] = useState(null);
  const [query, setQuery] = useState("");
  const [proactive, setProactive] = useState(true);
  useEffect(() => {
    api.get("/research-insights").then((res) => setData(res.data)).catch(() => {
      api.get("/research").then((res) => setData(res.data)).catch(console.error);
    });
  }, []);

  const searchText = query.toLowerCase();
  const papers = data.papers.filter((paper) =>
    [paper.title, paper.source, paper.tag, paper.summary].join(" ").toLowerCase().includes(searchText)
  );
  const reports = data.reports.filter((report) =>
    [report.title, report.category, report.summary].join(" ").toLowerCase().includes(searchText)
  );

  return (
    <section className="workspace-card">
      <div className="research-hero">
        <div>
          <span className="eyebrow">Research insights</span>
          <h2>Research & Insights</h2>
          <p>AI-curated agriculture papers, business insights, climate signals and weekly market reports.</p>
        </div>
        <label className="toggle-row">
          <input type="checkbox" checked={proactive} onChange={(event) => setProactive(event.target.checked)} />
          Proactive Insights
        </label>
      </div>

      <div className="research-search">
        <FaSearch />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search resources, AI insights..." />
      </div>

      <div className="research-kpi-grid">
        {data.ai_insights.map((insight) => (
          <motion.article className="research-kpi" key={insight.title} whileHover={{ y: -5 }}>
            <FaLightbulb />
            <span>{insight.title}</span>
            <strong>{insight.value}</strong>
            <p>{insight.description}</p>
          </motion.article>
        ))}
        <motion.article className="research-kpi sustainability" whileHover={{ y: -5 }}>
          <FaLeaf />
          <span>Sustainability Score</span>
          <strong>{data.sustainability_score || 84}%</strong>
          <p>Balanced view of soil health, organic input use and climate resilience.</p>
        </motion.article>
      </div>

      <div className="opportunity-preview-grid">
        {(data.opportunities || []).slice(0, 6).map((item) => (
          <motion.article className="opportunity-card" key={item.name} whileHover={{ y: -6 }}>
            <span>{item.badge}</span>
            <h3>{item.name}</h3>
            <p>{item.why}</p>
            <div className="opportunity-facts">
              <small>Investment: <strong>{item.investment}</strong></small>
              <small>Profit: <strong>{item.profit}</strong></small>
              <small>ROI: <strong>{item.roi}</strong></small>
            </div>
            <button onClick={() => setOpen(open === item.name ? null : item.name)}>Beginner Guide</button>
            {open === item.name && <ol>{item.guide.map((step) => <li key={step}>{step}</li>)}</ol>}
          </motion.article>
        ))}
      </div>

      <div className="trend-grid">
        {data.trends.map((trend) => (
          <article className="trend-card" key={trend.title}>
            <span>{trend.title}</span>
            <h3>{trend.value}</h3>
            <p>{trend.detail}</p>
          </article>
        ))}
      </div>

      <div className="research-two-column">
        <div className="research-chart-card">
          <h3>Market Demand Analysis</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.charts}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(40,90,120,.12)" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="demand" fill="#22c55e" radius={[8, 8, 0, 0]} />
              <Bar dataKey="margin" fill="#2563eb" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="weekly-report-card">
          <FaFilePdf />
          <span>Weekly Market Analysis Report</span>
          <h3>{data.weekly_report?.title}</h3>
          <p>{data.weekly_report?.summary}</p>
          <ul>
            {data.weekly_report?.actions?.map((action) => <li key={action}>{action}</li>)}
          </ul>
          <button>Read Full Report</button>
          <button><FaDownload /> Download Report</button>
        </div>
      </div>

      <div className="research-sections">
        <div>
          <h3>Latest Research Papers</h3>
          <div className="paper-grid">
            {papers.map((paper) => (
              <article className="paper-card" key={paper.title}>
                <span>{paper.tag}</span>
                <h4>{paper.title}</h4>
                <p>{paper.summary}</p>
                <small>{paper.source} · {paper.year}</small>
              </article>
            ))}
          </div>
        </div>

        <div>
          <h3>Industry News & Insights</h3>
          <div className="news-list">
            {data.industry_news.map((news) => (
              <article className="news-card" key={news.headline}>
                <FaNewspaper />
                <div>
                  <h4>{news.headline}</h4>
                  <p>{news.region} · {news.impact} impact</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="research-quote">
        <FaQuoteLeft />
        <p>{data.quote}</p>
      </div>

      <div className="report-list">
        <h3>AI Reports</h3>
        {reports.map((report) => (
          <article className="report-card" key={report.id} onClick={() => setOpen(open === report.id ? null : report.id)}>
            <div><FaFilePdf /><h3>{report.title}</h3></div>
            <span>{report.score}% relevance</span>
            <p>{report.summary}</p>
            {open === report.id && <ul>{report.insights.map((item) => <li key={item}>{item}</li>)}</ul>}
          </article>
        ))}
        {proactive && reports.length === 0 && <p>No new insights generated yet.</p>}
      </div>
    </section>
  );
}

export function OfflineAccessModule({ go }) {
  const [sms, setSms] = useState("SOIL N:30 P:40 K:20 PH:6.5");
  const [reply, setReply] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState("Hindi");
  const [agentBooking, setAgentBooking] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [history, setHistory] = useState([
    { from: "Farmer", text: "SOIL N30 P40 K20 PH6.5" },
    { from: "AgriSmart", text: "Nitrogen low. Apply Urea. Best crop: Wheat." },
  ]);
  const [loading, setLoading] = useState(false);
  const submitSms = async () => {
    setLoading(true);
    try {
      const response = await api.post("/offline-sms", { message: sms });
      setReply(response.data);
      setHistory((items) => [...items, { from: "Farmer", text: sms }, { from: "AgriSmart", text: response.data.reply }]);
    } catch (err) {
      setReply({ reply: getApiError(err), parsed: {} });
    } finally {
      setLoading(false);
    }
  };

  const bookSoilAgent = async () => {
    setBookingLoading(true);
    try {
      const response = await api.post("/assign-agent", { task: "soil testing", location: "Bhopal rural", farmer: "Offline farmer" });
      setAgentBooking({
        name: response.data.assigned_agent?.name || "Ramesh Patel",
        distance: response.data.assigned_agent?.distance_km || 3.2,
        phone: response.data.assigned_agent?.phone || "Agent phone will be sent by SMS",
        visit: "Tomorrow 10 AM - 12 PM",
        status: "Request Received",
      });
    } catch {
      setAgentBooking({ name: "Ramesh Patel", distance: 3.2, phone: "Agent phone will be sent by SMS", visit: "Tomorrow 10 AM - 12 PM", status: "Request Received" });
    } finally {
      setBookingLoading(false);
    }
  };

  const workflow = [
    { title: "1. Farmer Calls Toll-Free Number", text: "Farmer can call using any keypad phone.", icon: <FaPhone />, highlight: "1800-AGRI-AI" },
    { title: "2. Select Preferred Language", text: "Hindi / English / Local Language Ready", icon: <FaLanguage />, highlight: selectedLanguage },
    { title: "3. Choose Service by Keypad", text: "Press 1 Soil · 2 Crop · 3 Market · 4 Soil Test", icon: <FaMobileAlt />, highlight: "IVR Menu" },
    { title: "4. Get Response", text: "Advice is delivered by voice or SMS.", icon: <FaSms />, highlight: "SMS + Agent" },
  ];

  return (
    <section className="workspace-card offline-module offline-premium">
      <span className="eyebrow">Hackathon simulation of scalable IVR/SMS deployment workflow</span>
      <h2>Offline Farmer Access — Works Without Smartphone</h2>
      <p className="judge-text">Farmers without smartphones can access AgriSmart AI through toll-free call, keypad menu, SMS query, and soil agent support.</p>

      <div className="offline-workflow-steps">
        {workflow.map((step) => (
          <motion.article className="offline-step-card" key={step.title} whileHover={{ y: -6 }}>
            {step.icon}
            <span>{step.highlight}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </motion.article>
        ))}
      </div>

      <div className="language-chip-row">
        {["Hindi", "English", "Local Language Ready"].map((languageOption) => (
          <button className={selectedLanguage === languageOption ? "active" : ""} key={languageOption} onClick={() => setSelectedLanguage(languageOption)}>
            {languageOption}
          </button>
        ))}
      </div>

      <div className="offline-flow-grid">
        <div className="keypad-phone">
          <div className="phone-screen">
            <strong>1800-AGRI-AI</strong>
            <span>Selected: {selectedLanguage}</span>
            <div className="ivr-menu">
              <p>Press 1 → Soil Advice</p>
              <p>Press 2 → Crop Recommendation</p>
              <p>Press 3 → Market Price</p>
              <p>Press 4 → Book Soil Testing</p>
            </div>
            <div className="sms-inbox">
              {history.slice(-6).map((item, index) => (
                <p className={item.from === "Farmer" ? "sms-out" : "sms-in"} key={`${item.from}-${index}`}><b>{item.from}:</b> {item.text}</p>
              ))}
            </div>
          </div>
          <div className="keypad-grid">{["1","2","3","4","5","6","7","8","9","*","0","#"].map((key) => <button key={key}>{key}</button>)}</div>
        </div>
        <div className="sms-console">
          <h3>SMS Simulation</h3>
          <p>Farmer SMS format:</p>
          <textarea value={sms} onChange={(event) => setSms(event.target.value)} />
          <button onClick={submitSms} disabled={loading}>{loading ? "Reading SMS..." : "Send SMS Query"}</button>
        </div>
        <div className="sms-reply">
          <h3>System Reply</h3>
          <p>{reply?.reply || "Nitrogen low, apply urea. Best crop: Wheat."}</p>
          <div className="mini-data-grid">
            {Object.entries(reply?.parsed || { nitrogen: 30, phosphorus: 40, potassium: 20, ph: 6.5 }).map(([key, value]) => (
              <span key={key}>{key}: <strong>{value}</strong></span>
            ))}
          </div>
          <button onClick={() => go("book-soil")}>Book Soil Agent</button>
        </div>
      </div>

      <div className="soil-booking-decision">
        <div>
          <h3>Do you want to book a soil test?</h3>
          <p>Agent support helps farmers who cannot enter full soil details by phone.</p>
        </div>
        <div className="booking-buttons">
          <button onClick={bookSoilAgent} disabled={bookingLoading}>{bookingLoading ? "Creating Request..." : "YES, BOOK SOIL TEST"}</button>
          <button className="ghost-button" onClick={submitSms}>NO, USE SMS ADVISORY</button>
        </div>
      </div>

      {agentBooking && (
        <motion.div className="offline-agent-card" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          <span className="eyebrow">Nearest soil testing agent request created</span>
          <h3>{agentBooking.name}</h3>
          <p>Distance: {agentBooking.distance} km · Visit Window: {agentBooking.visit}</p>
          <p>Status: {agentBooking.status} · {agentBooking.phone}</p>
        </motion.div>
      )}

      <div className="agent-access-flow">
        {["Request Received", "Agent Assignment", "Sample Collection", "Lab Testing", "Report Sent by SMS"].map((step, index) => <span className={index === 0 || agentBooking ? "active" : ""} key={step}>{step}</span>)}
      </div>

      <div className="offline-why-box">
        <strong>Why this matters:</strong>
        <p>Many rural farmers may not have smartphones or internet. AgriSmart AI supports them through call, SMS, and assisted soil testing agents.</p>
      </div>
    </section>
  );
}

export function AgentWorkflowModule({ user }) {
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(false);
  const requestAgent = async () => {
    setLoading(true);
    try {
      const response = await api.post("/assign-agent", { task: "soil testing", farmer: user.name, location: "Sehore, Madhya Pradesh" });
      setAssignment(response.data);
    } catch (err) {
      setAssignment({ error: getApiError(err), timeline: ["Pending", "Agent Assigned", "Sample Collected", "Testing", "AI Report Ready"] });
    } finally {
      setLoading(false);
    }
  };
  const steps = assignment?.timeline || ["Pending", "Agent Assigned", "Sample Collected", "Testing", "AI Report Ready"];
  return (
    <section className="workspace-card agent-module">
      <span className="eyebrow">Soil field ops</span>
      <h2>Agent Soil Testing Workflow</h2>
      <p>Request a soil test, assign a nearby agent and track the sample until the AI report is ready.</p>
      <button onClick={requestAgent} disabled={loading}>{loading ? "Assigning..." : "Request Soil Testing"}</button>
      {assignment && (
        <motion.div className="assigned-agent-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          {assignment.error ? <p className="form-error">{assignment.error}</p> : (
            <>
              <div>
                <span className="eyebrow">Assigned agent</span>
                <h3>{assignment.assigned_agent.name}</h3>
                <p>{assignment.assigned_agent.role} · {assignment.assigned_agent.distance_km} km · ★ {assignment.assigned_agent.rating}</p>
                <p><FaPhone /> {assignment.assigned_agent.phone} · ETA {assignment.assigned_agent.eta}</p>
              </div>
              <div className="progress-track agent-track">
                {steps.map((step, index) => <span className={index <= assignment.current_step ? "done" : ""} key={step}>{step}</span>)}
              </div>
              <div className="insight-banner">{assignment.message}</div>
            </>
          )}
        </motion.div>
      )}
    </section>
  );
}

export function FarmerProfileModule({ user }) {
  const profile = {
    name: user.name || "Aarav Farmer",
    phone: user.phone || "Registered farmer number",
    village: "Sehore",
    district: "Bhopal Rural",
    landSize: "4.5 acres",
    mainCrop: "Wheat",
    lastRecommendation: "Nitrogen low. Apply urea or compost, then compare wheat flour processing before selling raw crop.",
    history: [
      { date: "08/05/2026", test: "NPK + pH", score: 72, result: "Nitrogen low" },
      { date: "21/04/2026", test: "Micronutrients", score: 81, result: "Balanced" },
    ],
  };
  return (
    <section className="workspace-card profile-module">
      <span className="eyebrow">Farmer profile</span>
      <h2>{profile.name}</h2>
      <div className="profile-grid-pro">
        <div><span>Phone number</span><strong>{profile.phone}</strong></div>
        <div><span>Village / District</span><strong>{profile.village}, {profile.district}</strong></div>
        <div><span>Land size</span><strong>{profile.landSize}</strong></div>
        <div><span>Main crop</span><strong>{profile.mainCrop}</strong></div>
      </div>
      <div className="profile-two-column">
        <div className="support-panel">
          <h3>Soil Test History</h3>
          {profile.history.map((item) => (
            <article className="history-row" key={item.date}>
              <span>{item.date}</span>
              <strong>{item.test}</strong>
              <p>{item.result} · Score {item.score}</p>
            </article>
          ))}
        </div>
        <div className="support-panel">
          <h3>Last Recommendation</h3>
          <p>{profile.lastRecommendation}</p>
          <button><FaDownload /> Download Report</button>
        </div>
      </div>
    </section>
  );
}

export function MarketPredictionModule() {
  const [form, setForm] = useState({ crop: "Wheat", current_price: 2275, quantity: 10, weather: "Stable", demand_trend: "Rising", season: "Rabi", storage: "Available" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const predict = async () => {
    setError("");
    try {
      const response = await api.post("/market-predict", form);
      setResult(response.data);
    } catch (err) {
      setError(getApiError(err));
    }
  };
  useEffect(() => {
    let ignore = false;
    api.post("/market-predict", { crop: "Wheat", current_price: 2275, quantity: 10 })
      .then((response) => {
        if (!ignore) setResult(response.data);
      })
      .catch((err) => {
        if (!ignore) setError(getApiError(err));
      });
    return () => { ignore = true; };
  }, []);
  return (
    <section className="workspace-card market-predict-module">
      <span className="eyebrow">Market intelligence</span>
      <h2>Market Prediction</h2>
      <div className="form-grid compact">
        {["crop", "current_price", "quantity", "weather", "demand_trend", "season", "storage"].map((key) => (
          <input key={key} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} placeholder={key.replace("_", " ")} />
        ))}
        <button onClick={predict}>Predict 7-Day Price</button>
      </div>
      {error && <p className="form-error">{error}</p>}
      {result && (
        <div className="prediction-grid">
          <div className="prediction-result">
            <span>Recommendation</span>
            <h3>{result.recommendation}</h3>
            <p>{result.crop}: Rs {result.current_price} today → Rs {result.predicted_price} in 10 days ({result.movement_percent}%).</p>
            <strong>Expected change: Rs {result.expected_revenue_change}</strong>
            <div className="confidence-meter"><span style={{ width: `${result.confidence}%` }}></span></div>
            <p>Risk: <b>{result.risk_level}</b> · Trend: <b>{result.trend_indicator}</b></p>
            <p>{result.reason}</p>
          </div>
          <div className="price-chart-card">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={result.chart}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(34, 99, 77, .14)" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="price" stroke="#16a34a" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="price-chart-card">
            <h3>Profit Comparison</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={result.profit_comparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(34, 99, 77, .14)" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#2563eb" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </section>
  );
}

export function TrendingAgricultureModule() {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(null);
  useEffect(() => {
    let ignore = false;
    api.get("/research-insights").then((response) => {
      if (!ignore) setItems(response.data.opportunities || []);
    }).catch(console.error);
    return () => { ignore = true; };
  }, []);
  return (
    <section className="workspace-card trending-module">
      <span className="eyebrow">Premium smart farming</span>
      <h2>Trending Agriculture Opportunities</h2>
      <p>High-profit smart farming paths for farmers who want to move beyond commodity selling.</p>
      <div className="trend-profit-chart">
        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={items.map((item) => ({ name: item.name.split(" ")[0], roi: Number.parseFloat(item.roi) || 1.5 }))}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(34, 99, 77, .14)" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="roi" fill="#16a34a" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="opportunity-preview-grid">
        {items.map((item) => (
          <motion.article className="opportunity-card premium" key={item.name} whileHover={{ y: -8, scale: 1.01 }}>
            <span>{item.badge}</span>
            <h3>{item.name}</h3>
            <p>{item.why}</p>
            <div className="opportunity-facts">
              <small>Profit <strong>{item.profit}</strong></small>
              <small>Startup <strong>{item.investment}</strong></small>
              <small>Climate <strong>{item.climate}</strong></small>
              <small>Water <strong>{item.water}</strong></small>
              <small>Difficulty <strong>{item.difficulty}</strong></small>
              <small>Demand <strong>{item.demand}</strong></small>
            </div>
            <button onClick={() => setOpen(open === item.name ? null : item.name)}>Step-by-step guide</button>
            {open === item.name && <ol>{item.guide.map((step) => <li key={step}>{step}</li>)}</ol>}
          </motion.article>
        ))}
      </div>
    </section>
  );
}

export function BusinessModule() {
  return (
    <div className="business-stack">
      <AgriProcessing />
      <section className="workspace-card">
        <span className="eyebrow">Demand pulse</span>
        <h2>High Demand Processed Goods</h2>
        <div className="demand-strip">
          {["Flour", "Tomato Sauce", "Paneer", "Ghee", "Biscuits"].map((item, index) => (
            <motion.div key={item} whileHover={{ y: -5 }}>
              <FaWaveSquare />
              <strong>{item}</strong>
              <span>{92 - index * 4}% demand</span>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function SettingsModule({ language = "en", onLanguageChange }) {
  const [saved, setSaved] = useState(false);
  const [backendStatus, setBackendStatus] = useState(language === "hi" ? "जांच रहा है" : "Checking");
  const [settings, setSettings] = useState(() => {
    const defaults = {
      notifications: {
        weather: true,
        soil: true,
        market: true,
        disease: true,
        schemes: true,
        soilTesting: true,
      },
      accessibility: {
        largeText: false,
        highContrast: false,
        simpleMode: false,
      },
      preferences: {
        defaultLocation: "Bhopal",
        defaultCrop: "Wheat",
        advisoryLanguage: language === "hi" ? "Hindi" : "English",
        advisoryChannel: "App notification",
      },
    };
    try {
      const stored = JSON.parse(localStorage.getItem("agrismart_settings")) || {};
      return {
        ...defaults,
        ...stored,
        notifications: { ...defaults.notifications, ...(stored.notifications || {}) },
        accessibility: { ...defaults.accessibility, ...(stored.accessibility || {}) },
        preferences: { ...defaults.preferences, ...(stored.preferences || {}) },
      };
    } catch {
      return defaults;
    }
  });

  useEffect(() => {
    let ignore = false;
    api.get("/")
      .then((response) => {
        if (!ignore) setBackendStatus(response.data?.gemini_ready ? "Backend online · AI key configured" : "Backend online · fallback AI active");
      })
      .catch(() => {
        if (!ignore) setBackendStatus(language === "hi" ? "बैकेंड उपलब्ध नहीं" : "Backend unavailable");
      });
    return () => { ignore = true; };
  }, [language]);

  const updateGroup = (group, key, value) => {
    setSettings((current) => ({
      ...current,
      [group]: { ...current[group], [key]: value },
    }));
  };

  const save = () => {
    localStorage.setItem("agrismart_settings", JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const clearLocal = () => {
    localStorage.removeItem("agrismart_settings");
    localStorage.removeItem("agrismart_notifications");
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const notificationLabels = {
    weather: language === "hi" ? "मौसम अलर्ट" : "Weather alerts",
    soil: language === "hi" ? "मिट्टी अलर्ट" : "Soil alerts",
    market: language === "hi" ? "मंडी भाव अलर्ट" : "Market alerts",
    disease: language === "hi" ? "रोग जोखिम अलर्ट" : "Disease alerts",
    schemes: language === "hi" ? "सरकारी योजना अलर्ट" : "Scheme alerts",
    soilTesting: language === "hi" ? "मिट्टी जांच अपडेट" : "Soil testing updates",
  };

  return (
    <section className="settings-module">
      <div className="settings-hero">
        <div>
          <span className="eyebrow">{language === "hi" ? "ऐप सेटिंग्स" : "App settings"}</span>
          <h2>{language === "hi" ? "किसान ऐप नियंत्रण केंद्र" : "Farmer App Control Center"}</h2>
          <p>{language === "hi" ? "भाषा, सूचनाएं, एक्सेसिबिलिटी और ऐप पसंद यहां सेव करें। प्रोफाइल जानकारी किसान प्रोफाइल में रहेगी।" : "Manage language, notifications, accessibility and app preferences. Farmer profile details stay in Farmer Profile."}</p>
        </div>
        {saved && <motion.strong className="save-toast" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>{language === "hi" ? "सेव हो गया" : "Saved successfully"}</motion.strong>}
      </div>

      <div className="settings-grid">
        <article className="settings-card">
          <h3>{language === "hi" ? "भाषा सेटिंग्स" : "Language Settings"}</h3>
          <div className="segmented-control">
            {["en", "hi"].map((item) => (
              <button className={language === item ? "active" : ""} key={item} onClick={() => onLanguageChange?.(item)}>{item === "en" ? "English" : "हिंदी"}</button>
            ))}
          </div>
          <button className="settings-primary" onClick={save}>{language === "hi" ? "भाषा पसंद सेव करें" : "Save language preference"}</button>
        </article>

        <article className="settings-card">
          <h3>{language === "hi" ? "नोटिफिकेशन सेटिंग्स" : "Notification Settings"}</h3>
          <div className="toggle-list">
            {Object.entries(notificationLabels).map(([key, label]) => (
              <label className="toggle-row" key={key}>
                <span>{label}</span>
                <input type="checkbox" checked={settings.notifications[key]} onChange={(event) => updateGroup("notifications", key, event.target.checked)} />
              </label>
            ))}
          </div>
        </article>

        <article className="settings-card">
          <h3>{language === "hi" ? "एक्सेसिबिलिटी" : "Accessibility Settings"}</h3>
          <div className="toggle-list">
            {[
              ["largeText", language === "hi" ? "बड़ा टेक्स्ट मोड" : "Large text mode"],
              ["highContrast", language === "hi" ? "हाई कॉन्ट्रास्ट मोड" : "High contrast mode"],
              ["simpleMode", language === "hi" ? "सरल किसान मोड" : "Simple farmer mode"],
            ].map(([key, label]) => (
              <label className="toggle-row" key={key}>
                <span>{label}</span>
                <input type="checkbox" checked={settings.accessibility[key]} onChange={(event) => updateGroup("accessibility", key, event.target.checked)} />
              </label>
            ))}
          </div>
        </article>

        <article className="settings-card">
          <h3>{language === "hi" ? "डेटा और प्राइवेसी" : "Data & Privacy"}</h3>
          <div className="settings-actions">
            <button onClick={() => window.print()}>{language === "hi" ? "फार्म रिपोर्ट एक्सपोर्ट करें" : "Export farm report"}</button>
            <button onClick={clearLocal}>{language === "hi" ? "लोकल डेटा साफ करें" : "Clear local data"}</button>
            <button onClick={clearLocal}>{language === "hi" ? "डेमो डेटा रीसेट करें" : "Reset app demo data"}</button>
          </div>
        </article>

        <article className="settings-card">
          <h3>{language === "hi" ? "ऐप प्राथमिकताएं" : "App Preferences"}</h3>
          <div className="settings-form-grid one-col">
            <label>{language === "hi" ? "डिफॉल्ट लोकेशन" : "Default location"}
              <input value={settings.preferences.defaultLocation} onChange={(event) => updateGroup("preferences", "defaultLocation", event.target.value)} />
            </label>
            <label>{language === "hi" ? "डिफॉल्ट फसल" : "Default crop"}
              <input value={settings.preferences.defaultCrop} onChange={(event) => updateGroup("preferences", "defaultCrop", event.target.value)} />
            </label>
            <label>{language === "hi" ? "सलाह भाषा" : "Preferred advisory language"}
              <select value={settings.preferences.advisoryLanguage} onChange={(event) => updateGroup("preferences", "advisoryLanguage", event.target.value)}>
                <option>English</option>
                <option>Hindi</option>
              </select>
            </label>
            <label>{language === "hi" ? "सलाह चैनल" : "Preferred advisory channel"}
              <select value={settings.preferences.advisoryChannel} onChange={(event) => updateGroup("preferences", "advisoryChannel", event.target.value)}>
                <option>App notification</option>
                <option>SMS workflow</option>
                <option>Voice call workflow</option>
              </select>
            </label>
          </div>
          <button className="settings-primary" onClick={save}>{language === "hi" ? "ऐप पसंद सेव करें" : "Save app preferences"}</button>
        </article>

        <article className="settings-card">
          <h3>{language === "hi" ? "सिस्टम जानकारी" : "About System"}</h3>
          <div className="system-status-list">
            <span>{language === "hi" ? "ऐप वर्जन" : "App version"}<strong>AgriSmart AI 1.0</strong></span>
            <span>{language === "hi" ? "प्रोटोटाइप मोड" : "Prototype mode"}<strong>{language === "hi" ? "हैकाथॉन डेमो" : "Hackathon demo"}</strong></span>
            <span>{language === "hi" ? "बैकेंड स्थिति" : "Backend status"}<strong>{backendStatus}</strong></span>
            <span>{language === "hi" ? "AI स्थिति" : "AI status"}<strong>{backendStatus.includes("fallback") ? "Smart fallback active" : "Ready"}</strong></span>
          </div>
        </article>
      </div>
    </section>
  );
}

export function Workspace({ activeView, user, go, language = "en", onLanguageChange }) {
  useEffect(() => {
    requestAnimationFrame(() => {
      document.querySelector(".workspace")?.scrollTo({ top: 0, behavior: "auto" });
    });
  }, [activeView]);

  const views = {
    dashboard: <FarmActionCenter user={user} go={go} language={language} />,
    offline: <OfflineAccessModule go={go} />,
    "book-soil": <BookSoilTesting user={user} language={language} />,
    soil: <><SoilAnalysis language={language} go={go} /><SoilAgentModule user={user} /></>,
    crop: <CropRecommendation />,
    disease: <DiseaseDetection go={go} />,
    weather: <WeatherSection language={language} />,
    marketplace: <MarketplaceModule />,
    research: <AgriKnowledgeCenter language={language} />,
    map: <LiveMap />,
    business: <BusinessModule />,
    "market-prediction": <MarketPredictionModule />,
    trending: <TrendingFarming language={language} />,
    assistant: <ChatBot language={language} />,
    profile: <FarmerProfileModule user={user} />,
    settings: <SettingsModule user={user} language={language} onLanguageChange={onLanguageChange} />,
  };

  return (
    <motion.div key={activeView} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="workspace">
      {views[activeView] || views.dashboard}
    </motion.div>
  );
}
