import { useState } from "react";
import { motion } from "framer-motion";
import { FaCalendarAlt, FaCheckCircle, FaMapMarkerAlt, FaPhone, FaSms, FaUserTie } from "react-icons/fa";
import { api, getApiError } from "../api";
import "../styles/soil.css";

const COPY = {
  en: {
    eyebrow: "Hackathon simulation of scalable soil agent workflow",
    title: "Book Soil Testing",
    question: "Do you want to book a soil test?",
    subtitle: "If you do not know your soil values, book a nearby soil testing agent and receive updates through SMS or voice call.",
    yes: "YES, BOOK SOIL TEST",
    no: "NO, CONTINUE WITH SMS ADVISORY",
    continueSms: "You can continue using SMS advisory.",
    smsUpdates: "Farmer will receive updates through SMS or voice call.",
    assigned: "Soil agent assigned",
    formTitle: "Soil Test Booking Form",
    fertilizer: "Fertilizer planning",
  },
  hi: {
    eyebrow: "स्केलेबल मिट्टी एजेंट वर्कफ्लो का हैकाथॉन सिमुलेशन",
    title: "मिट्टी जांच बुक करें",
    question: "क्या आप मिट्टी जांच बुक करना चाहते हैं?",
    subtitle: "अगर आपको मिट्टी के मान नहीं पता हैं, तो नजदीकी मिट्टी जांच एजेंट बुक करें और SMS या कॉल से अपडेट पाएं।",
    yes: "हाँ, मिट्टी जांच बुक करें",
    no: "नहीं, SMS सलाह जारी रखें",
    continueSms: "आप SMS सलाह का उपयोग जारी रख सकते हैं।",
    smsUpdates: "किसान को SMS या वॉयस कॉल से अपडेट मिलेंगे।",
    assigned: "मिट्टी एजेंट असाइन हुआ",
    formTitle: "मिट्टी जांच बुकिंग फॉर्म",
    fertilizer: "उर्वरक योजना",
  },
};

const fallbackAgent = {
  name: "Ramesh Patel",
  phone: "Agent contact will be shared after request approval",
  distance: "3.2 km",
  rating: "4.8",
  visit: "Tomorrow, 10 AM - 12 PM",
  status: "Agent Assignment Requested",
};

const timeline = [
  "Request Received",
  "Agent Assignment In Progress",
  "Agent Assigned",
  "Sample Collection Pending",
  "Lab Testing",
  "AI Report Ready",
  "SMS Sent to Farmer",
];

export default function BookSoilTesting({ user, language = "en" }) {
  const t = COPY[language] || COPY.en;
  const [choice, setChoice] = useState(null);
  const [form, setForm] = useState({
    farmer_name: user?.name || "Aarav Farmer",
    phone: "",
    location: "Sehore, Madhya Pradesh",
    crop_type: "Wheat",
    land_size_hectare: "2",
    preferred_visit_date: "",
    issue_type: t.fertilizer,
  });
  const [agent, setAgent] = useState(null);
  const [requestId, setRequestId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submitBooking = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.post("/assign-agent", {
        task: "soil testing",
        farmer: form.farmer_name,
        phone: form.phone,
        location: form.location,
        crop: form.crop_type,
        land_size_hectare: form.land_size_hectare,
        issue_type: form.issue_type,
        preferred_visit_date: form.preferred_visit_date,
      });
      const assigned = response.data?.assigned_agent || {};
      const nextRequestId = response.data?.request_id || `AST-${Date.now().toString().slice(-6)}`;
      setRequestId(nextRequestId);
      setAgent({
        name: assigned.name || fallbackAgent.name,
        phone: assigned.phone || fallbackAgent.phone,
        distance: assigned.distance_km ? `${assigned.distance_km} km` : fallbackAgent.distance,
        rating: assigned.rating || fallbackAgent.rating,
        visit: fallbackAgent.visit,
        status: fallbackAgent.status,
      });
      localStorage.setItem("agrismart_soil_request", JSON.stringify({
        requestId: nextRequestId,
        farmer: form.farmer_name,
        location: form.location,
        crop: form.crop_type,
        status: "Request Sent",
        createdAt: new Date().toISOString(),
      }));
    } catch (err) {
      setError(getApiError(err, "Backend unavailable. Showing local demo assignment."));
      const nextRequestId = `AST-${Date.now().toString().slice(-6)}`;
      setRequestId(nextRequestId);
      setAgent(fallbackAgent);
      localStorage.setItem("agrismart_soil_request", JSON.stringify({
        requestId: nextRequestId,
        farmer: form.farmer_name,
        location: form.location,
        crop: form.crop_type,
        status: "Request Sent",
        createdAt: new Date().toISOString(),
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="book-soil-section">
      <div className="book-soil-hero">
        <div>
          <span className="soil-badge"><FaUserTie /> {t.eyebrow}</span>
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
        </div>
        <div className="soil-testing-support-card">
          <FaSms />
          <strong>SMS Example</strong>
          <code>SOIL N30 P40 K20 PH6.5</code>
          <span>Nitrogen low. Apply Urea. Best crop: Wheat.</span>
        </div>
      </div>

      <motion.div className="book-question-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h3>{t.question}</h3>
        <p>{t.smsUpdates}</p>
        <div className="book-choice-row">
          <button className={choice === "yes" ? "active" : ""} onClick={() => setChoice("yes")}>
            <FaCheckCircle /> {t.yes}
          </button>
          <button className={choice === "no" ? "active ghost" : "ghost"} onClick={() => setChoice("no")}>
            <FaSms /> {t.no}
          </button>
        </div>
      </motion.div>

      {choice === "no" && (
        <motion.div className="sms-advisory-card" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          <h3>{t.continueSms}</h3>
          <p>Send soil values from any keypad phone:</p>
          <code>SOIL N30 P40 K20 PH6.5</code>
          <strong>System reply: Nitrogen low. Apply Urea. Best crop: Wheat.</strong>
        </motion.div>
      )}

      {choice === "yes" && (
        <motion.div className="book-soil-form-card" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          <div className="panel-title-row">
            <FaCalendarAlt />
            <div>
              <h3>{t.formTitle}</h3>
              <p>Agent visit request for professional soil sampling.</p>
            </div>
          </div>
          <div className="book-soil-form-grid">
            <label>Farmer name<input value={form.farmer_name} onChange={(e) => update("farmer_name", e.target.value)} /></label>
            <label>Registered farmer number<input value={form.phone} placeholder="SMS updates will be sent to this number" onChange={(e) => update("phone", e.target.value)} /></label>
            <label>Village / Location<input value={form.location} onChange={(e) => update("location", e.target.value)} /></label>
            <label>Crop type<input value={form.crop_type} onChange={(e) => update("crop_type", e.target.value)} /></label>
            <label>Land size in hectare<input type="number" value={form.land_size_hectare} onChange={(e) => update("land_size_hectare", e.target.value)} /></label>
            <label>Preferred visit date<input type="date" value={form.preferred_visit_date} onChange={(e) => update("preferred_visit_date", e.target.value)} /></label>
            <label className="span-2">Issue type
              <select value={form.issue_type} onChange={(e) => update("issue_type", e.target.value)}>
                {["Low yield", "Soil fertility check", "Crop disease", "Fertilizer planning", "General soil test"].map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
          </div>
          {error && <p className="form-error">{error}</p>}
          <button className="submit-booking-btn" onClick={submitBooking} disabled={loading}>
            {loading ? "Assigning Agent..." : "Submit Soil Test Request"}
          </button>
        </motion.div>
      )}

      {agent && (
        <motion.div className="book-assigned-card" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          <div>
            <span className="soil-badge"><FaCheckCircle /> {t.assigned}</span>
            <h3>{agent.name}</h3>
            <p><strong>Request ID:</strong> {requestId}</p>
            <p><FaPhone /> {agent.phone}</p>
          </div>
          <div className="agent-stat-grid">
            <span><FaMapMarkerAlt /> Distance <strong>{agent.distance}</strong></span>
            <span>Rating <strong>★ {agent.rating}</strong></span>
            <span>Visit Window <strong>{agent.visit}</strong></span>
            <span>Status <strong>{agent.status}</strong></span>
          </div>
          <p className="sms-update-note">{t.smsUpdates}</p>
        </motion.div>
      )}

      <div className="book-soil-timeline">
        {timeline.map((step, index) => (
          <span className={agent ? "active" : index === 0 ? "active" : ""} key={step}>
            <i></i>{step}
          </span>
        ))}
      </div>
    </section>
  );
}
