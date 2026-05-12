import { useState } from "react";
import { FaBars } from "react-icons/fa";
import { setAuthToken } from "./api";
import AuthScreen from "./components/AuthScreen";
import GlobalTranslator from "./components/GlobalTranslator";
import HomePage from "./components/HomePage";
import Sidebar from "./components/Sidebar";
import { TopBar, Workspace } from "./components/PlatformModules";
import "./styles/global.css";
import "./styles/platform.css";

const normalizeFarmerUser = (candidate) => {
  if (!candidate) return null;
  return {
    ...candidate,
    name: candidate.name || "Aarav Farmer",
    phone: candidate.phone || "Registered farmer number",
    email: candidate.email || "farmer@agrismart.ai",
    role: "Farmer",
  };
};

const FARMER_VIEWS = new Set([
  "dashboard",
  "soil",
  "crop",
  "weather",
  "disease",
  "marketplace",
  "business",
  "market-prediction",
  "book-soil",
  "offline",
  "trending",
  "research",
  "map",
  "assistant",
  "profile",
  "settings",
]);

const normalizeView = (view) => (FARMER_VIEWS.has(view) ? view : "dashboard");
const normalizeLanguage = (value) => (value === "hi" ? "hi" : "en");

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState(() => {
    const pathView = window.location.pathname.replace("/", "");
    return normalizeView(pathView || "dashboard");
  });
  const [language, setLanguage] = useState(() => normalizeLanguage(localStorage.getItem("agrismart_language")));
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("agrismart_user") || sessionStorage.getItem("agrismart_user");
    setAuthToken(localStorage.getItem("agrismart_token") || sessionStorage.getItem("agrismart_token"));
    try {
      return storedUser ? normalizeFarmerUser(JSON.parse(storedUser)) : null;
    } catch {
      return null;
    }
  });
  const [entryStep, setEntryStep] = useState(() => (localStorage.getItem("agrismart_user") || sessionStorage.getItem("agrismart_user")) ? "dashboard" : "home");

  const logout = () => {
    sessionStorage.removeItem("agrismart_token");
    sessionStorage.removeItem("agrismart_user");
    localStorage.removeItem("agrismart_token");
    localStorage.removeItem("agrismart_user");
    setUser(null);
    setEntryStep("home");
    setActiveView("dashboard");
    window.history.replaceState(null, "", "/");
  };

  const changeLanguage = (nextLanguage) => {
    const safeLanguage = normalizeLanguage(nextLanguage);
    setLanguage(safeLanguage);
    localStorage.setItem("agrismart_language", safeLanguage);
  };

  const navigate = (view) => {
    const nextView = normalizeView(view);
    setActiveView(nextView);
    window.history.replaceState(null, "", nextView === "dashboard" ? "/" : `/${nextView}`);
  };

  const handleAuth = (nextUser) => {
    const farmerUser = normalizeFarmerUser(nextUser);
    localStorage.setItem("agrismart_user", JSON.stringify(farmerUser));
    sessionStorage.setItem("agrismart_user", JSON.stringify(farmerUser));
    setUser(farmerUser);
    setEntryStep("dashboard");
  };

  if (!user && entryStep === "home") {
    return <><GlobalTranslator language={language} /><HomePage key={`home-${language}`} language={language} onLanguageChange={changeLanguage} onGetStarted={() => setEntryStep("auth")} /></>;
  }

  if (!user) {
    return <><GlobalTranslator language={language} /><AuthScreen key={`auth-${language}`} onAuth={handleAuth} language={language} onLanguageChange={changeLanguage} onBackHome={() => setEntryStep("home")} /></>;
  }

  return (
    <div className="app-layout dashboard-layout" data-language={language}>
      <GlobalTranslator language={language} />
      <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
        <FaBars />
      </button>

      <Sidebar
        key={`sidebar-${language}`}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeView={activeView}
        onNavigate={navigate}
        language={language}
        user={user}
      />

      <main className="main-content dashboard-main">
        <TopBar key={`topbar-${language}`} user={user} onLogout={logout} language={language} onLanguageChange={changeLanguage} />
        <div className="dashboard-columns">
          <Workspace key={`${activeView}-${language}`} activeView={activeView} user={user} go={navigate} language={language} onLanguageChange={changeLanguage} />
        </div>
      </main>
    </div>
  );
}
