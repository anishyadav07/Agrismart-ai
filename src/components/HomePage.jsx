import { useState } from "react";
import { motion } from "framer-motion";
import { FaBrain, FaChartLine, FaCloudSun, FaFlask, FaGlobeAsia, FaHeadset, FaLanguage, FaLeaf, FaMobileAlt, FaRobot, FaSeedling, FaStore, FaTruckLoading } from "react-icons/fa";
import { t } from "../translations";
import "../styles/home.css";

const features = [
  ["Soil Intelligence", "Analyze NPK, pH, micronutrients and get fertilizer quantity per hectare.", <FaFlask />],
  ["Crop Recommendation", "ML-based crop prediction using soil and weather parameters.", <FaSeedling />],
  ["Disease Detection", "Upload crop image and get disease, treatment and pesticide suggestion.", <FaLeaf />],
  ["Weather Intelligence", "Convert weather data into farming decisions like irrigation timing, spray safety and harvest planning.", <FaCloudSun />],
  ["Marketplace", "Buy seeds, fertilizers, pesticides, tools, equipment and processing resources.", <FaStore />],
  ["Agri Processing", "Compare raw selling vs processed selling and increase profit.", <FaTruckLoading />],
  ["Best Time to Sell", "AI suggests whether to sell now, hold, store or process.", <FaChartLine />],
  ["Offline Farmer Access", "Use IVR, SMS and soil agent support without smartphone or internet.", <FaMobileAlt />],
  ["Book Soil Testing", "Request soil test and receive updates by SMS or voice call.", <FaHeadset />],
  ["Trending Farming", "Explore mushroom, saffron, hydroponics, dragon fruit and other high-profit options.", <FaGlobeAsia />],
  ["Research & Schemes", "Get latest farming news, new technologies, training and government scheme links.", <FaBrain />],
  ["AI Assistant", "Ask farming questions in Hindi or English.", <FaRobot />],
];

const hiFeatureNames = {
  "Soil Intelligence": "मिट्टी इंटेलिजेंस",
  "Crop Recommendation": "फसल सुझाव",
  "Disease Detection": "रोग पहचान",
  "Weather Intelligence": "मौसम इंटेलिजेंस",
  Marketplace: "बाज़ार",
  "Agri Processing": "कृषि प्रोसेसिंग",
  "Best Time to Sell": "बेचने का सही समय",
  "Offline Farmer Access": "ऑफलाइन किसान पहुंच",
  "Book Soil Testing": "मिट्टी जांच बुकिंग",
  "Trending Farming": "ट्रेंडिंग फार्मिंग",
  "Research & Schemes": "रिसर्च और योजनाएं",
  "AI Assistant": "AI सहायक",
};

const hiFeatureText = {
  "Soil Intelligence": "NPK, pH, माइक्रोन्यूट्रिएंट और प्रति हेक्टेयर उर्वरक मात्रा पाएं।",
  "Crop Recommendation": "मिट्टी और मौसम के आधार पर ML फसल सुझाव।",
  "Disease Detection": "फसल फोटो अपलोड करें और रोग, उपचार व कीटनाशक सुझाव पाएं।",
  "Weather Intelligence": "मौसम डेटा को सिंचाई समय, स्प्रे सुरक्षा और कटाई योजना जैसे खेती फैसलों में बदलें।",
  Marketplace: "बीज, उर्वरक, कीटनाशक, टूल्स, उपकरण और प्रोसेसिंग संसाधन खरीदें।",
  "Agri Processing": "कच्ची बिक्री बनाम प्रोसेस्ड बिक्री की तुलना कर लाभ बढ़ाएं।",
  "Best Time to Sell": "AI बताता है बेचें, रोकें, स्टोर करें या प्रोसेस करें।",
  "Offline Farmer Access": "बिना स्मार्टफोन/इंटरनेट IVR, SMS और एजेंट सपोर्ट।",
  "Book Soil Testing": "मिट्टी जांच बुक करें और SMS/कॉल अपडेट पाएं।",
  "Trending Farming": "मशरूम, हाइड्रोपोनिक्स, ड्रैगन फ्रूट जैसे हाई-प्रॉफिट विकल्प देखें।",
  "Research & Schemes": "कृषि समाचार, तकनीक, ट्रेनिंग और सरकारी योजना लिंक।",
  "AI Assistant": "खेती के सवाल हिंदी या अंग्रेजी में पूछें।",
};

export default function HomePage({ language, onLanguageChange, onGetStarted }) {
  const [activeFeature, setActiveFeature] = useState(features[0]);

  const explore = () => {
    document.getElementById("landing-features")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="home-page">
      <nav className="home-nav">
        <div className="home-brand"><FaLeaf /> <span>AgriSmart AI</span></div>
        <div className="home-nav-actions">
          <button className="home-language" onClick={() => onLanguageChange(language === "en" ? "hi" : "en")}><FaLanguage /> {language === "en" ? "हिंदी" : "English"}</button>
          <button onClick={onGetStarted}>{t(language, "getStarted")}</button>
        </div>
      </nav>

      <section className="home-hero">
        <motion.div className="home-hero-copy" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
          <span className="home-kicker">{t(language, "homeSubtitle")}</span>
          <h1>{t(language, "homeTitle")}</h1>
          <h2>{t(language, "homeHeadline")}</h2>
          <p>{t(language, "homeDescription")}</p>
          <div className="home-cta-row">
            <button onClick={onGetStarted}>{t(language, "getStarted")}</button>
            <button className="secondary" onClick={explore}>{t(language, "exploreFeatures")}</button>
          </div>
          <div className="home-stat-strip">
            <span><strong>2-5x</strong> profit potential</span>
            <span><strong>SMS + IVR</strong> feature phone access</span>
            <span><strong>Hindi + English</strong> AI support</span>
          </div>
        </motion.div>

        <motion.div className="command-mockup" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="mockup-top"><span></span><strong>Farm Command Center</strong></div>
          <div className="mockup-grid">
            <article><FaFlask /><span>Soil Score</span><strong>82%</strong></article>
            <article><FaSeedling /><span>Crop</span><strong>Wheat</strong></article>
            <article><FaTruckLoading /><span>Profit Boost</span><strong>+138%</strong></article>
            <article><FaCloudSun /><span>Weather Alert</span><strong>Delay spray</strong></article>
            <article className="wide"><FaRobot /><span>AI Assistant</span><strong>Online</strong></article>
          </div>
        </motion.div>
      </section>

      <section className="usp-section">
        <span className="home-kicker">{t(language, "uspTitle")}</span>
        <div className="usp-grid">
          {["soil diagnosis", "crop prediction", "selling time", "processing profit", "offline access", "training hub"].map((item) => <span key={item}>{item}</span>)}
        </div>
      </section>

      <section className="home-section" id="landing-features">
        <div className="home-section-head">
          <span className="home-kicker">Feature showcase</span>
          <h2>{t(language, "featuresTitle")}</h2>
        </div>
        <div className="feature-showcase-layout">
          <div className="home-feature-grid">
            {features.map((feature) => (
              <motion.article className="home-feature-card" key={feature[0]} whileHover={{ y: -6 }} onMouseEnter={() => setActiveFeature(feature)}>
                {feature[2]}
                <h3>{language === "hi" ? hiFeatureNames[feature[0]] : feature[0]}</h3>
                <p>{language === "hi" ? hiFeatureText[feature[0]] : feature[1]}</p>
              </motion.article>
            ))}
          </div>
          <aside className="active-feature-preview">
            {activeFeature[2]}
            <span>Active preview</span>
            <h3>{language === "hi" ? hiFeatureNames[activeFeature[0]] : activeFeature[0]}</h3>
            <p>{language === "hi" ? hiFeatureText[activeFeature[0]] : activeFeature[1]}</p>
          </aside>
        </div>
      </section>

      <section className="home-section">
        <div className="home-section-head"><span className="home-kicker">Impact</span><h2>{t(language, "whyTitle")}</h2></div>
        <div className="impact-grid">
          {[
            [language === "hi" ? "किसान लाभ बढ़ाएं" : "Increase Farmer Profit", language === "hi" ? "प्रोसेसिंग से 2-5x लाभ क्षमता" : "2-5x profit potential through processing"],
            [language === "hi" ? "फसल जोखिम घटाएं" : "Reduce Crop Risk", language === "hi" ? "मिट्टी से बाजार तक निर्णय इंटेलिजेंस" : "Soil-to-market decision intelligence"],
            [language === "hi" ? "बिना स्मार्टफोन काम करता है" : "Works Without Smartphone", language === "hi" ? "फीचर फोन के लिए SMS + IVR" : "SMS + IVR access for feature phones"],
            [language === "hi" ? "ग्रामीण निर्णय सहायता" : "Supports Rural Decision Making", language === "hi" ? "हिंदी और अंग्रेजी में AI सुझाव" : "AI recommendations in Hindi & English"],
          ].map(([title, text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>

      <section className="home-section">
        <div className="home-section-head"><span className="home-kicker">Workflow</span><h2>{t(language, "workflowTitle")}</h2></div>
        <div className="workflow-row">
          {(language === "hi" ? ["किसान इनपुट", "AI विश्लेषण", "स्मार्ट सुझाव", "कार्य योजना", "अधिक लाभ"] : ["Farmer Input", "AI Analysis", "Smart Recommendation", "Action Plan", "Higher Profit"]).map((step, index) => (
            <article key={step}><strong>{index + 1}</strong><span>{step}</span></article>
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="home-section-head"><span className="home-kicker">Farmer App</span><h2>{t(language, "roleTitle")}</h2></div>
        <div className="role-preview-grid">
          {[
            [language === "hi" ? "मिट्टी और फसल" : "Soil & Crop", language === "hi" ? "मिट्टी जांच, फसल सुझाव और उर्वरक योजना।" : "Soil testing, crop recommendation and fertilizer planning."],
            [language === "hi" ? "मौसम और पानी" : "Weather & Water", language === "hi" ? "सिंचाई, स्प्रे और कटाई का सही समय।" : "Irrigation, spray and harvest timing decisions."],
            [language === "hi" ? "लाभ और प्रोसेसिंग" : "Profit & Processing", language === "hi" ? "बेचें, रोकें या प्रोसेस करें इसका AI निर्णय।" : "AI guidance to sell, hold or process for profit."],
            [language === "hi" ? "ऑफलाइन सहायता" : "Offline Support", language === "hi" ? "IVR, SMS और मिट्टी जांच बुकिंग सहायता।" : "IVR, SMS and soil testing booking support."],
          ].map(([role, text]) => <article key={role}><FaLeaf /><h3>{role}</h3><p>{text}</p></article>)}
        </div>
      </section>
    </main>
  );
}
