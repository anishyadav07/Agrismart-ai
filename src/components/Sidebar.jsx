import {
  FaChartLine,
  FaCloudSun,
  FaCog,
  FaExclamationTriangle,
  FaFlask,
  FaHeadset,
  FaMapMarkedAlt,
  FaMicroscope,
  FaMobileAlt,
  FaRobot,
  FaSeedling,
  FaStore,
  FaTimes,
  FaTruckLoading,
  FaUserCircle,
} from "react-icons/fa";
import "../styles/sidebar.css";

const ALL_NAV_ITEMS = [
  { section: "Farm Journey", icon: <FaChartLine />, name: "Farm Action Center", hi: "फार्म एक्शन सेंटर", target: "dashboard" },
  { section: "Farm Journey", icon: <FaHeadset />, name: "Book Soil Test", hi: "मिट्टी जांच बुक करें", target: "book-soil" },
  { section: "Farm Journey", icon: <FaFlask />, name: "Soil Report & AI Advice", hi: "मिट्टी रिपोर्ट और AI सलाह", target: "soil" },
  { section: "Farm Journey", icon: <FaCloudSun />, name: "Weather Advisory", hi: "मौसम सलाह", target: "weather" },
  { section: "Farm Journey", icon: <FaTruckLoading />, name: "Processing & Profit", hi: "प्रोसेसिंग और लाभ", target: "business" },
  { section: "Farm Journey", icon: <FaStore />, name: "Buy Inputs", hi: "इनपुट खरीदें", target: "marketplace" },
  { section: "Support Tools", icon: <FaExclamationTriangle />, name: "Disease Detection", hi: "रोग पहचान", target: "disease" },
  { section: "Support Tools", icon: <FaChartLine />, name: "Best Time to Sell", hi: "बेचने का सही समय", target: "market-prediction" },
  { section: "Support Tools", icon: <FaSeedling />, name: "Trending Farming", hi: "ट्रेंडिंग फार्मिंग", target: "trending" },
  { section: "Support Tools", icon: <FaMicroscope />, name: "Research & Schemes", hi: "रिसर्च और योजनाएं", target: "research" },
  { section: "Accessibility", icon: <FaMobileAlt />, name: "Offline Access", hi: "ऑफलाइन पहुंच", target: "offline" },
  { section: "Accessibility", icon: <FaMapMarkedAlt />, name: "Live Agri Map", hi: "लाइव कृषि मैप", target: "map" },
  { section: "Business & Market", icon: <FaStore />, name: "Marketplace", hi: "बाज़ार", target: "marketplace" },
  { section: "Business & Market", icon: <FaTruckLoading />, name: "Agri Processing", hi: "कृषि प्रोसेसिंग", target: "business" },
  { section: "Business & Market", icon: <FaChartLine />, name: "Best Time to Sell", hi: "बेचने का सही समय", target: "market-prediction" },
  { section: "Business & Market", icon: <FaSeedling />, name: "Trending Farming", hi: "ट्रेंडिंग फार्मिंग", target: "trending" },
  { section: "System & Profile", icon: <FaRobot />, name: "AI Assistant", hi: "AI सहायक", target: "assistant" },
  { section: "System & Profile", icon: <FaUserCircle />, name: "Farmer Profile", hi: "किसान प्रोफाइल", target: "profile" },
  { section: "System & Profile", icon: <FaCog />, name: "Settings", hi: "सेटिंग्स", target: "settings" },
];

const FARMER_NAV = ["dashboard", "book-soil", "soil", "weather", "business", "marketplace", "disease", "market-prediction", "trending", "research", "offline", "map", "assistant", "profile", "settings"];

const SECTION_LABELS = {
  en: ["Farm Journey", "Support Tools", "Accessibility", "System & Profile"],
  hi: ["किसान यात्रा", "सहायक टूल", "पहुंच", "सिस्टम और प्रोफाइल"],
};

export default function Sidebar({ sidebarOpen, setSidebarOpen, activeView, onNavigate, language = "en" }) {
  const navItems = ALL_NAV_ITEMS.filter((item) => FARMER_NAV.includes(item.target));
  const sections = SECTION_LABELS.en
    .map((section, index) => ({
      section,
      label: language === "hi" ? SECTION_LABELS.hi[index] : section,
      items: navItems.filter((item) => item.section === section),
    }))
    .filter((section) => section.items.length);
  const navigate = (target) => {
    onNavigate(target);
    setSidebarOpen(false);
  };

  return (
    <>
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          aria-label="Close sidebar overlay"
          tabIndex={0}
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(event) => (event.key === "Escape" || event.key === "Enter") && setSidebarOpen(false)}
        />
      )}
      <nav className={`sidebar${sidebarOpen ? " active" : ""}`} aria-label="Main sidebar">
        <div className="sidebar-top">
          <span className="logo">AgriSmart</span>
          <button className="close-btn" aria-label="Close sidebar" onClick={() => setSidebarOpen(false)}>
            <FaTimes />
          </button>
        </div>
        <div className="menu">
          {sections.map((group) => (
            <div className="menu-section" key={group.section}>
              <span className="menu-section-title">{group.label}</span>
              <ul>
                {group.items.map((item) => (
                  <li
                    className={`menu-item${activeView === item.target ? " active" : ""}`}
                    key={item.name}
                    tabIndex={0}
                    onClick={() => navigate(item.target)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") navigate(item.target);
                    }}
                  >
                    <span>{item.icon}</span>
                    <span className="menu-label">{language === "hi" ? item.hi : item.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    </>
  );
}
