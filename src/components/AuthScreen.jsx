import { useState } from "react";
import { motion } from "framer-motion";
import { FaLeaf, FaLock, FaMobileAlt, FaUserShield } from "react-icons/fa";
import { api, getApiError, setAuthToken } from "../api";
import { t } from "../translations";
import "../styles/auth.css";

const FARMER_USER = { id: "usr_farmer", name: "Aarav Farmer", email: "farmer@agrismart.ai", phone: "Registered farmer number", role: "Farmer" };

const asFarmer = (user, form) => ({
  ...FARMER_USER,
  ...user,
  name: form.name || user?.name || FARMER_USER.name,
  phone: form.phone || user?.phone || FARMER_USER.phone,
  email: form.email || user?.email || FARMER_USER.email,
  role: "Farmer",
});

export default function AuthScreen({ onAuth, language = "en", onLanguageChange, onBackHome }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "Aarav Farmer",
    phone: "",
    otp: "123456",
    email: "farmer@agrismart.ai",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (form.phone && form.otp) {
        if (form.otp !== "123456") {
          setError(t(language, "invalidOtp"));
          return;
        }
        const response = await api.post("/auth/login", { phone: form.phone, otp: form.otp, name: form.name, role: "Farmer", email: form.email });
        const farmerUser = asFarmer(response.data.user, form);
        localStorage.setItem("agrismart_token", response.data.token);
        localStorage.setItem("agrismart_user", JSON.stringify(farmerUser));
        sessionStorage.setItem("agrismart_token", response.data.token);
        sessionStorage.setItem("agrismart_user", JSON.stringify(farmerUser));
        setAuthToken(response.data.token);
        onAuth(farmerUser);
        return;
      }
      const endpoint = mode === "login" ? "/auth/login" : "/auth/signup";
      const response = await api.post(endpoint, { ...form, role: "Farmer" });
      const farmerUser = asFarmer(response.data.user, form);
      localStorage.setItem("agrismart_token", response.data.token);
      localStorage.setItem("agrismart_user", JSON.stringify(farmerUser));
      sessionStorage.setItem("agrismart_token", response.data.token);
      sessionStorage.setItem("agrismart_user", JSON.stringify(farmerUser));
      setAuthToken(response.data.token);
      onAuth(farmerUser);
    } catch (err) {
      if (mode === "login" && !err.response) {
        const demoUser = asFarmer(FARMER_USER, form);
        localStorage.setItem("agrismart_token", "demo-offline-token");
        localStorage.setItem("agrismart_user", JSON.stringify(demoUser));
        sessionStorage.setItem("agrismart_token", "demo-offline-token");
        sessionStorage.setItem("agrismart_user", JSON.stringify(demoUser));
        setAuthToken("demo-offline-token");
        onAuth(demoUser);
        return;
      }
      setError(getApiError(err, "Authentication failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-screen">
      <div className="auth-top-actions">
        <button type="button" onClick={onBackHome}>AgriSmart AI</button>
        <button type="button" onClick={() => onLanguageChange?.(language === "en" ? "hi" : "en")}>{language === "en" ? "हिंदी" : "English"}</button>
      </div>
      <motion.section className="auth-panel" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}>
        <div className="auth-brand">
          <FaLeaf />
          <span>AgriSmart AI</span>
        </div>
        <h1>India's AI Smart Farming Operating System</h1>
        <p>{t(language, "authSubtitle")}</p>

        <div className="auth-metrics">
          <div><strong>2.4x</strong><span>profit upside</span></div>
          <div><strong>91%</strong><span>AI confidence</span></div>
          <div><strong>1</strong><span>farmer app</span></div>
        </div>
      </motion.section>

      <motion.form className="auth-form" onSubmit={submit} initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }}>
        <div className="auth-form-head">
          <FaUserShield />
          <div>
            <h2>{mode === "login" ? t(language, "welcomeBack") : t(language, "createAccount")}</h2>
            <p>{t(language, "phoneOtpDemo")}: {form.phone} / 123456. {t(language, "emailOptional")}.</p>
          </div>
        </div>

        <input value={form.name} placeholder={t(language, "farmerName")} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <div className="phone-login-grid">
          <label>
            <span><FaMobileAlt /> {t(language, "phoneNumber")}</span>
            <input value={form.phone} placeholder="Enter registered farmer number" onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </label>
          <label>
            <span>OTP</span>
            <input value={form.otp} inputMode="numeric" placeholder="123456" onChange={(e) => setForm({ ...form, otp: e.target.value })} />
          </label>
        </div>
        <input value={form.email} type="email" placeholder={t(language, "emailOptional")} onChange={(e) => setForm({ ...form, email: e.target.value })} />

        {error && <p className="form-error">{error}</p>}
        <button className="auth-submit" disabled={loading}>
          <FaLock />
          {loading ? t(language, "securingSession") : mode === "login" ? t(language, "login") : t(language, "signup")}
        </button>
        <button type="button" className="auth-switch" onClick={() => setMode(mode === "login" ? "signup" : "login")}>
          {mode === "login" ? t(language, "createRoleAccount") : t(language, "alreadyAccount")}
        </button>
      </motion.form>
    </main>
  );
}
