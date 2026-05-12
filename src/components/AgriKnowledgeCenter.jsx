import { useState } from "react";
import { motion } from "framer-motion";
import { FaBookOpen, FaExternalLinkAlt, FaLightbulb, FaNewspaper, FaSearch, FaUniversity } from "react-icons/fa";
import { agricultureNews, farmingTechnologies, governmentSchemes } from "../data/agriKnowledgeData";
import "../styles/agriKnowledge.css";

const COPY = {
  en: {
    title: "Agri Knowledge & Opportunity Center",
    subtitle: "Discover technologies, agriculture updates, government schemes and practical opportunities for farmers.",
    tech: "New Farming Technologies",
    news: "Agriculture News",
    schemes: "Government Schemes",
    search: "Search technologies, news and schemes...",
    benefit: "Benefit",
    eligibility: "Eligibility",
    apply: "Apply on Official Portal",
    check: "Check Eligibility",
  },
  hi: {
    title: "कृषि ज्ञान और अवसर केंद्र",
    subtitle: "नई तकनीक, कृषि अपडेट, सरकारी योजनाएं और किसान अवसर खोजें।",
    tech: "नई खेती तकनीक",
    news: "कृषि समाचार",
    schemes: "सरकारी योजनाएं",
    search: "तकनीक, खबर और योजना खोजें...",
    benefit: "लाभ",
    eligibility: "पात्रता",
    apply: "आधिकारिक पोर्टल पर आवेदन",
    check: "पात्रता जांचें",
  },
};

const tabs = [
  ["tech", "tech", <FaLightbulb />],
  ["news", "news", <FaNewspaper />],
  ["schemes", "schemes", <FaUniversity />],
];

export default function AgriKnowledgeCenter({ language = "en" }) {
  const t = COPY[language] || COPY.en;
  const [activeTab, setActiveTab] = useState("tech");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null);
  const search = query.toLowerCase();

  const techItems = farmingTechnologies.filter((item) =>
    [item.name, item.hi, item.what, item.why, item.suitable].join(" ").toLowerCase().includes(search)
  );
  const newsItems = agricultureNews.filter((item) =>
    [item.title, item.category, item.summary, item.impact].join(" ").toLowerCase().includes(search)
  );
  const schemeItems = governmentSchemes.filter((item) =>
    [item.name, item.benefit, item.eligibility].join(" ").toLowerCase().includes(search)
  );

  return (
    <section className="knowledge-center">
      <div className="knowledge-hero">
        <div>
          <span className="eyebrow"><FaBookOpen /> Farmer Knowledge + Opportunity + Scheme Discovery Hub</span>
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
        </div>
        <label className="knowledge-search">
          <FaSearch />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} />
        </label>
      </div>

      <div className="knowledge-tabs" role="tablist">
        {tabs.map(([id, labelKey, icon]) => (
          <button className={activeTab === id ? "active" : ""} key={id} onClick={() => setActiveTab(id)}>
            {icon}
            {t[labelKey]}
          </button>
        ))}
      </div>

      {activeTab === "tech" && (
        <div className="knowledge-grid">
          {techItems.map((item) => (
            <motion.article className="tech-card" key={item.name} whileHover={{ y: -6 }}>
              <span className="knowledge-icon">{item.icon}</span>
              <h3>{language === "hi" ? item.hi : item.name}</h3>
              <p>{item.what}</p>
              <div className="knowledge-facts">
                <small>Investment <strong>{item.investment}</strong></small>
                <small>Profit <strong>{item.profit}</strong></small>
                <small>Difficulty <strong>{item.difficulty}</strong></small>
                <small>Water <strong>{item.water}</strong></small>
                <small>Setup <strong>{item.setup}</strong></small>
              </div>
              <p><strong>Why it matters:</strong> {item.why}</p>
              <p><strong>Suitable for:</strong> {item.suitable}</p>
              <button onClick={() => setOpen(open === item.name ? null : item.name)}>{language === "hi" ? "विवरण देखें" : "View Details"}</button>
              {open === item.name && <div className="expand-box">Start with a pilot unit, validate buyer demand, and compare subsidy/support options before scaling.</div>}
            </motion.article>
          ))}
        </div>
      )}

      {activeTab === "news" && (
        <div className="news-card-grid">
          {newsItems.map((item) => (
            <motion.article className="agri-news-card" key={item.title} whileHover={{ y: -5 }}>
              <span>{item.category}</span>
              <h3>{item.title}</h3>
              <small>{item.date}</small>
              <p>{item.summary}</p>
              <strong>Impact: {item.impact}</strong>
              <small className="news-source">{language === "hi" ? "स्रोत" : "Source"}: {item.source}</small>
              <a href={item.link} target="_blank" rel="noopener noreferrer">
                <FaExternalLinkAlt /> {language === "hi" ? "स्रोत खोलें" : "Read More"}
              </a>
            </motion.article>
          ))}
        </div>
      )}

      {activeTab === "schemes" && (
        <div className="scheme-grid">
          {schemeItems.map((scheme) => (
            <motion.article className="scheme-card" key={scheme.name} whileHover={{ y: -5 }}>
              <span>Government Scheme</span>
              <h3>{scheme.name}</h3>
              <p><strong>{t.benefit}:</strong> {scheme.benefit}</p>
              <p><strong>{t.eligibility}:</strong> {scheme.eligibility}</p>
              <p><strong>Documents:</strong> {scheme.documents.join(", ")}</p>
              <p><strong>Application mode:</strong> {scheme.mode}</p>
              <ol>{scheme.steps.map((step) => <li key={step}>{step}</li>)}</ol>
              <div className="scheme-actions">
                <a href={scheme.officialLink} target={scheme.officialLink === "#" ? undefined : "_blank"} rel="noopener noreferrer">
                  <FaExternalLinkAlt /> {t.apply}
                </a>
                <button>{t.check}</button>
                <button className="ghost-button">{language === "hi" ? "गाइडलाइन देखें" : "View Guidelines"}</button>
              </div>
              {scheme.officialLink === "#" && <small className="link-update-note">Link to be updated</small>}
            </motion.article>
          ))}
        </div>
      )}
    </section>
  );
}
