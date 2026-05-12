import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import {
  FaChartPie,
  FaCloudUploadAlt,
  FaDownload,
  FaFileAlt,
  FaFlask,
  FaHeadset,
  FaLeaf,
  FaMapMarkerAlt,
  FaRupeeSign,
  FaSearch,
  FaSeedling,
  FaTimes,
} from "react-icons/fa";

import "../styles/soil.css";
import { api, getApiError } from "../api";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const INITIAL_SOIL = {
  soil_type: "Black Soil",
  crop: "Wheat",
  farm_size_hectare: "2",
  location: "Bhopal",
  nitrogen: "30",
  phosphorus: "38",
  potassium: "32",
  ph: "6.8",
  moisture: "32",
  temperature: "28",
  rainfall: "650",
  zinc: "0.8",
  iron: "2.5",
  boron: "0.4",
  magnesium: "1.8",
};

const SOIL_TYPES = [
  ["Black Soil", "काली मिट्टी"],
  ["Red Soil", "लाल मिट्टी"],
  ["Alluvial Soil", "जलोढ़ मिट्टी"],
  ["Laterite Soil", "लेटराइट मिट्टी"],
  ["Sandy Soil", "रेतीली मिट्टी"],
  ["Clay Soil", "चिकनी मिट्टी"],
  ["Loamy Soil", "दोमट मिट्टी"],
  ["Saline Soil", "लवणीय मिट्टी"],
  ["Peaty Soil", "पीट मिट्टी"],
  ["Mountain Soil", "पर्वतीय मिट्टी"],
];

const CROP_GROUPS = [
  { group: "Cereals", hi: "अनाज", crops: [["Wheat", "गेहूं"], ["Rice", "धान"], ["Maize", "मक्का"], ["Barley", "जौ"], ["Millet", "बाजरा"]] },
  { group: "Pulses", hi: "दलहन", crops: [["Gram", "चना"], ["Lentil", "मसूर"], ["Pigeon Pea", "अरहर"], ["Moong", "मूंग"]] },
  { group: "Oilseeds", hi: "तिलहन", crops: [["Soybean", "सोयाबीन"], ["Mustard", "सरसों"], ["Groundnut", "मूंगफली"], ["Sunflower", "सूरजमुखी"]] },
  { group: "Vegetables", hi: "सब्जियां", crops: [["Tomato", "टमाटर"], ["Onion", "प्याज"], ["Potato", "आलू"], ["Brinjal", "बैंगन"], ["Chilli", "मिर्च"], ["Cabbage", "पत्ता गोभी"]] },
  { group: "Fruits", hi: "फल", crops: [["Banana", "केला"], ["Mango", "आम"], ["Orange", "संतरा"], ["Pomegranate", "अनार"], ["Papaya", "पपीता"]] },
  { group: "Commercial", hi: "व्यावसायिक", crops: [["Cotton", "कपास"], ["Sugarcane", "गन्ना"], ["Tea", "चाय"], ["Coffee", "कॉफी"]] },
  { group: "Trending", hi: "ट्रेंडिंग", crops: [["Mushroom", "मशरूम"], ["Dragon Fruit", "ड्रैगन फ्रूट"], ["Saffron", "केसर"]] },
];

const PARAMETER_FIELDS = [
  ["nitrogen", "Nitrogen (N)", "नाइट्रोजन (N)"],
  ["phosphorus", "Phosphorus (P)", "फास्फोरस (P)"],
  ["potassium", "Potassium (K)", "पोटैशियम (K)"],
  ["ph", "pH Value", "pH मान"],
  ["moisture", "Moisture (%)", "नमी (%)"],
  ["temperature", "Temperature (°C)", "तापमान (°C)"],
  ["rainfall", "Rainfall (mm)", "वर्षा (mm)"],
  ["zinc", "Zinc (Zn)", "जिंक (Zn)"],
  ["iron", "Iron (Fe)", "आयरन (Fe)"],
  ["boron", "Boron (B)", "बोरॉन (B)"],
  ["magnesium", "Magnesium (Mg)", "मैग्नीशियम (Mg)"],
];

const CROP_PLAN_LIBRARY = {
  "Black Soil": {
    recommended: [
      { crop: "Wheat", suitability: 88, reason: "Soil pH and nutrient condition match wheat in rabi season.", water: "Medium", season: "Rabi", risk: "Low" },
      { crop: "Soybean", suitability: 84, reason: "Black soil holds moisture well for soybean roots.", water: "Medium", season: "Kharif", risk: "Medium" },
      { crop: "Cotton", suitability: 80, reason: "Deep black soil supports cotton root growth.", water: "Medium", season: "Kharif", risk: "Medium" },
    ],
    avoid: [
      { crop: "Rice", reason: "High water requirement can increase cost in this field condition." },
      { crop: "Saffron", reason: "Needs cold/dry climate or controlled setup." },
    ],
  },
  default: {
    recommended: [
      { crop: "Wheat", suitability: 82, reason: "Balanced option after soil correction.", water: "Medium", season: "Rabi", risk: "Low" },
      { crop: "Gram", suitability: 78, reason: "Pulse crop can improve soil nitrogen over time.", water: "Low", season: "Rabi", risk: "Low" },
      { crop: "Mustard", suitability: 74, reason: "Works well with moderate water and corrected phosphorus.", water: "Low", season: "Rabi", risk: "Medium" },
    ],
    avoid: [
      { crop: "Rice", reason: "Avoid unless assured irrigation is available." },
      { crop: "Sugarcane", reason: "High water and long duration crop." },
    ],
  },
};

const SEED_RECOMMENDATIONS = {
  Wheat: [
    { type: "High-yield wheat variety", why: "Better grain output after nitrogen correction.", query: "Wheat Seed" },
    { type: "Disease-resistant variety", why: "Reduces rust and blight risk in humid weather.", query: "Wheat Seed HD-3086" },
    { type: "Short-duration variety", why: "Useful when sowing is delayed.", query: "Wheat Seed" },
  ],
  Soybean: [
    { type: "JS-335 type soybean seed", why: "Suitable for central India black soil belts.", query: "Soybean Seed" },
    { type: "Early maturing soybean variety", why: "Reduces late-season weather risk.", query: "Soybean Seed" },
  ],
  Gram: [
    { type: "Wilt-resistant gram variety", why: "Useful where soil-borne disease risk exists.", query: "Gram Seed" },
  ],
  default: [
    { type: "Certified seed from local agri supplier", why: "Certified seed improves germination and crop uniformity.", query: "Seeds" },
  ],
};

const SOIL_COPY = {
  en: {
    badge: "Soil Intelligence",
    title: "AI Soil Analysis Dashboard",
    intro: "Select soil, crop and farm details, then add soil values or upload a report for AI-assisted fertilizer planning.",
    score: "Soil health score",
    ready: "Ready to Analyze",
    basicTitle: "Basic Farm Details",
    basicHelp: "No typing needed for soil and crop selection.",
    soilType: "Soil Type",
    selectSoil: "Select soil type",
    crop: "Crop",
    selectCrop: "Select crop",
    farmSize: "Farm Size (hectare)",
    location: "Location",
    parametersTitle: "Soil Parameters",
    parametersHelp: "Enter NPK, pH, moisture and micronutrients from your soil test.",
    uploadTitle: "Upload Soil Report",
    uploadHelp: "Upload your soil test report for AI-assisted analysis.",
    uploadHint: "PDF, PNG, JPG or JPEG up to 8 MB",
    browse: "Browse files",
    drag: "Drag and drop report here",
    uploadSuccess: "Upload Successful",
    manualVerification: "Manual verification required for this prototype.",
    unsupported: "Unsupported file type.",
    remove: "Remove file",
    helper: "Don’t know your values? Upload your soil report or book a soil test.",
    uploadReport: "Upload Report",
    bookSoilTest: "Book Soil Test",
    analyze: "Analyze Soil",
    analyzing: "Analyzing Soil...",
    outputTitle: "AI Analysis Output",
    outputHelp: "Actionable treatment plan for your field.",
    fertilizerPrescription: "Fertilizer Prescription",
    perHectare: "per hectare",
    totalRequired: "total required",
    estimatedCost: "Estimated cost",
    applicationTiming: "Application timing",
    healthScore: "Soil Health Score",
    status: "Status",
    expectedYield: "Expected yield improvement",
    totalCost: "Total estimated cost",
    deficiency: "Deficiency Summary",
    irrigation: "Irrigation",
    phAdvice: "pH",
    empty: "Run analysis to generate soil health recommendations and charts.",
    chart: "Live Soil Analytics",
    print: "Download/Print Soil Advice",
    cropPlan: "Recommended Crops for Your Soil",
    avoidCrops: "Crops to Avoid",
    seedPlan: "Best Seed Recommendation",
    buySeed: "Buy Recommended Seed",
    buyFertilizer: "Buy",
    why: "Why",
    waterNeed: "Water need",
    season: "Season",
    risk: "Risk",
    cropError: "Please select crop.",
    soilError: "Please select soil type.",
    phError: "Enter valid pH value between 0 and 14.",
    numberError: "Please enter valid numeric values.",
  },
  hi: {
    badge: "मिट्टी इंटेलिजेंस",
    title: "AI मिट्टी विश्लेषण डैशबोर्ड",
    intro: "मिट्टी, फसल और खेत की जानकारी चुनें, फिर मिट्टी के मान भरें या रिपोर्ट अपलोड करके उर्वरक योजना पाएं।",
    score: "मिट्टी स्वास्थ्य स्कोर",
    ready: "विश्लेषण के लिए तैयार",
    basicTitle: "बुनियादी खेत जानकारी",
    basicHelp: "मिट्टी और फसल चुनने के लिए टाइप करने की जरूरत नहीं।",
    soilType: "मिट्टी का प्रकार",
    selectSoil: "मिट्टी चुनें",
    crop: "फसल",
    selectCrop: "फसल चुनें",
    farmSize: "खेत का आकार (हेक्टेयर)",
    location: "स्थान",
    parametersTitle: "मिट्टी पैरामीटर",
    parametersHelp: "मिट्टी जांच रिपोर्ट से NPK, pH, नमी और माइक्रोन्यूट्रिएंट दर्ज करें।",
    uploadTitle: "मिट्टी रिपोर्ट अपलोड करें",
    uploadHelp: "AI सहायता वाले विश्लेषण के लिए अपनी मिट्टी जांच रिपोर्ट अपलोड करें।",
    uploadHint: "PDF, PNG, JPG या JPEG, अधिकतम 8 MB",
    browse: "फाइल चुनें",
    drag: "रिपोर्ट यहां ड्रैग और ड्रॉप करें",
    uploadSuccess: "अपलोड सफल",
    manualVerification: "इस प्रोटोटाइप में मैनुअल सत्यापन जरूरी है।",
    unsupported: "यह फाइल प्रकार समर्थित नहीं है।",
    remove: "फाइल हटाएं",
    helper: "मान नहीं जानते? मिट्टी रिपोर्ट अपलोड करें या मिट्टी जांच बुक करें।",
    uploadReport: "रिपोर्ट अपलोड करें",
    bookSoilTest: "मिट्टी जांच बुक करें",
    analyze: "मिट्टी जांचें",
    analyzing: "मिट्टी विश्लेषण हो रहा है...",
    outputTitle: "AI विश्लेषण परिणाम",
    outputHelp: "आपके खेत के लिए काम की उपचार योजना।",
    fertilizerPrescription: "उर्वरक सिफारिश",
    perHectare: "प्रति हेक्टेयर",
    totalRequired: "कुल आवश्यकता",
    estimatedCost: "अनुमानित लागत",
    applicationTiming: "लगाने का समय",
    healthScore: "मिट्टी स्वास्थ्य स्कोर",
    status: "स्थिति",
    expectedYield: "अपेक्षित पैदावार सुधार",
    totalCost: "कुल अनुमानित लागत",
    deficiency: "कमी का सारांश",
    irrigation: "सिंचाई",
    phAdvice: "pH",
    empty: "मिट्टी स्वास्थ्य सुझाव और चार्ट बनाने के लिए विश्लेषण चलाएं।",
    chart: "लाइव मिट्टी एनालिटिक्स",
    print: "मिट्टी सलाह डाउनलोड/प्रिंट करें",
    cropPlan: "आपकी मिट्टी के लिए सुझाई गई फसलें",
    avoidCrops: "इन फसलों से बचें",
    seedPlan: "सर्वश्रेष्ठ बीज सुझाव",
    buySeed: "सुझाया बीज खरीदें",
    buyFertilizer: "खरीदें",
    why: "क्यों",
    waterNeed: "पानी जरूरत",
    season: "मौसम",
    risk: "जोखिम",
    cropError: "कृपया फसल चुनें।",
    soilError: "कृपया मिट्टी का प्रकार चुनें।",
    phError: "0 से 14 के बीच सही pH मान दर्ज करें।",
    numberError: "कृपया सही संख्यात्मक मान दर्ज करें।",
  },
};

function optionLabel(option, language) {
  return language === "hi" ? option[1] : option[0];
}

function SearchableSelect({ label, placeholder, value, options, grouped = false, language, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = options.flatMap((group) => (grouped ? group.crops : [group])).find((item) => item[0] === value);
  const displayValue = selected ? optionLabel(selected, language) : "";
  const normalizedQuery = query.trim().toLowerCase();
  const groups = grouped
    ? options.map((group) => ({
        ...group,
        crops: group.crops.filter((item) => `${item[0]} ${item[1]}`.toLowerCase().includes(normalizedQuery)),
      })).filter((group) => group.crops.length)
    : [{ group: "", hi: "", crops: options.filter((item) => `${item[0]} ${item[1]}`.toLowerCase().includes(normalizedQuery)) }];

  return (
    <label className="soil-selector">
      {label}
      <button type="button" className="soil-select-button" onClick={() => setOpen((current) => !current)}>
        <span>{displayValue || placeholder}</span>
        <FaSearch />
      </button>
      {open && (
        <div className="soil-select-menu">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={placeholder}
            autoFocus
          />
          <div className="soil-select-options">
            {groups.map((group) => (
              <div key={group.group || "soil-options"}>
                {grouped && <strong>{language === "hi" ? group.hi : group.group}</strong>}
                {group.crops.map((item) => (
                  <button
                    type="button"
                    key={item[0]}
                    onClick={() => {
                      onChange(item[0]);
                      setQuery("");
                      setOpen(false);
                    }}
                  >
                    {optionLabel(item, language)}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </label>
  );
}

export default function SoilAnalysis({ language = "en", go }) {
  const t = SOIL_COPY[language] || SOIL_COPY.en;
  const fileInputRef = useRef(null);
  const [form, setForm] = useState(INITIAL_SOIL);
  const [result, setResult] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [reportFile, setReportFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const healthColor = useMemo(() => {
    const score = result?.score || 78;
    if (score >= 80) return "#16a34a";
    if (score >= 55) return "#d97706";
    return "#dc2626";
  }, [result]);
  const cropPlan = CROP_PLAN_LIBRARY[form.soil_type] || CROP_PLAN_LIBRARY.default;
  const seedPlan = SEED_RECOMMENDATIONS[form.crop] || SEED_RECOMMENDATIONS.default;

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const validateAnalysis = () => {
    if (!form.soil_type) return t.soilError;
    if (!form.crop) return t.cropError;
    const numberFields = ["farm_size_hectare", ...PARAMETER_FIELDS.map(([key]) => key)];
    if (numberFields.some((key) => Number.isNaN(Number(form[key])) || form[key] === "")) return t.numberError;
    const ph = Number(form.ph);
    if (ph < 0 || ph > 14) return t.phError;
    return "";
  };

  const analyzeSoil = async () => {
    const validationError = validateAnalysis();
    if (validationError) {
      setError(validationError);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await api.post("/analyze", form);
      const data = response.data;
      setResult(data);
      localStorage.setItem("agrismart_soil_analysis_ready", "true");
      localStorage.setItem("agrismart_latest_soil_plan", JSON.stringify({ ...data, crop: form.crop, soil_type: form.soil_type, location: form.location }));
      setChartData({
        labels: [t.farmSize, ...PARAMETER_FIELDS.map((field) => language === "hi" ? field[2] : field[1])],
        datasets: [
          {
            label: language === "hi" ? "मिट्टी इनपुट मान" : "Soil Input Values",
            data: [
              Number(form.farm_size_hectare) * 10,
              ...PARAMETER_FIELDS.map(([key]) => key === "ph" ? Number(form[key]) * 10 : key === "rainfall" ? Number(form[key]) / 10 : Number(form[key])),
            ],
            backgroundColor: ["#2563eb", "#16a34a", "#0ea5e9", "#f59e0b", "#22c55e", "#14b8a6", "#84cc16", "#6366f1", "#0f766e", "#be123c", "#7c3aed", "#0891b2"],
            borderRadius: 10,
          },
        ],
      });
    } catch (err) {
      setError(getApiError(err, language === "hi" ? "मिट्टी विश्लेषण असफल रहा" : "Soil analysis failed"));
    } finally {
      setLoading(false);
    }
  };

  const removeFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setReportFile(null);
    setPreviewUrl("");
    setUploadMessage("");
    setUploadError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const uploadReport = async (file) => {
    if (!file) return;
    const extension = file.name.split(".").pop()?.toLowerCase();
    const allowed = ["pdf", "png", "jpg", "jpeg"];
    if (!allowed.includes(extension)) {
      setUploadError(t.unsupported);
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setUploadError(language === "hi" ? "फाइल 8 MB से छोटी होनी चाहिए।" : "File must be smaller than 8 MB.");
      return;
    }

    removeFile();
    setReportFile(file);
    if (file.type.startsWith("image/")) setPreviewUrl(URL.createObjectURL(file));
    setUploading(true);
    setUploadError("");
    setUploadMessage("");
    try {
      const formData = new FormData();
      formData.append("report", file);
      const response = await api.post("/upload-soil-report", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setUploadMessage(response.data.message || `${t.uploadSuccess}. ${t.manualVerification}`);
    } catch (err) {
      setUploadError(getApiError(err, language === "hi" ? "रिपोर्ट अपलोड असफल रहा" : "Report upload failed"));
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (event) => {
    event.preventDefault();
    uploadReport(event.dataTransfer.files?.[0]);
  };

  const openMarketplaceFor = (query) => {
    localStorage.setItem("agrismart_market_filter", query);
    go?.("marketplace");
  };

  return (
    <section className="soil-section" data-section="soil">
      <div className="soil-hero">
        <div>
          <span className="soil-badge"><FaFlask /> {t.badge}</span>
          <h2>{t.title}</h2>
          <p>{t.intro}</p>
        </div>
        <div className="soil-meter-card">
          <div className="soil-meter" style={{ "--score": `${result?.score || 78}%`, "--meter-color": healthColor }}>
            <span>{result?.score || 78}</span>
          </div>
          <strong>{result?.status || t.ready}</strong>
          <p>{t.score}</p>
        </div>
      </div>

      <div className="soil-input-dashboard">
        <motion.div className="soil-form-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
          <div className="panel-title-row">
            <FaSeedling />
            <div>
              <h3>{t.basicTitle}</h3>
              <p>{t.basicHelp}</p>
            </div>
          </div>

          <div className="soil-basic-grid">
            <SearchableSelect label={t.soilType} placeholder={t.selectSoil} value={form.soil_type} options={SOIL_TYPES} language={language} onChange={(value) => update("soil_type", value)} />
            <SearchableSelect label={t.crop} placeholder={t.selectCrop} value={form.crop} options={CROP_GROUPS} grouped language={language} onChange={(value) => update("crop", value)} />
            <label>
              {t.farmSize}
              <input type="number" min="0.1" step="0.1" value={form.farm_size_hectare} onChange={(event) => update("farm_size_hectare", event.target.value)} />
            </label>
            <label>
              <span><FaMapMarkerAlt /> {t.location}</span>
              <input type="text" value={form.location} onChange={(event) => update("location", event.target.value)} />
            </label>
          </div>

          <div className="soil-helper-strip">
            <p>{t.helper}</p>
            <button type="button" onClick={() => fileInputRef.current?.click()}><FaCloudUploadAlt /> {t.uploadReport}</button>
            <button type="button" onClick={() => go?.("book-soil")}><FaHeadset /> {t.bookSoilTest}</button>
          </div>

          <div className="panel-title-row soil-parameters-title">
            <FaFlask />
            <div>
              <h3>{t.parametersTitle}</h3>
              <p>{t.parametersHelp}</p>
            </div>
          </div>

          <div className="soil-input-grid">
            {PARAMETER_FIELDS.map(([key, enLabel, hiLabel]) => (
              <label key={key}>
                {language === "hi" ? hiLabel : enLabel}
                <input type="number" value={form[key]} onChange={(event) => update(key, event.target.value)} />
              </label>
            ))}
          </div>

          <div className="soil-report-upload-card">
            <div className="panel-title-row">
              <FaCloudUploadAlt />
              <div>
                <h3>{t.uploadTitle}</h3>
                <p>{t.uploadHelp}</p>
              </div>
            </div>
            <div className="soil-upload-dropzone" onDragOver={(event) => event.preventDefault()} onDrop={onDrop}>
              <FaFileAlt />
              <strong>{t.drag}</strong>
              <span>{t.uploadHint}</span>
              <button type="button" onClick={() => fileInputRef.current?.click()}>{t.browse}</button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                onChange={(event) => uploadReport(event.target.files?.[0])}
              />
            </div>
            {reportFile && (
              <div className="soil-file-preview">
                {previewUrl ? <img src={previewUrl} alt={reportFile.name} /> : <FaFileAlt />}
                <div>
                  <strong>{reportFile.name}</strong>
                  <span>{Math.max(1, Math.round(reportFile.size / 1024))} KB</span>
                  {uploading && <p>{language === "hi" ? "अपलोड हो रहा है..." : "Uploading..."}</p>}
                  {uploadMessage && <p className="upload-success">{uploadMessage}</p>}
                  {uploadError && <p className="form-error">{uploadError}</p>}
                </div>
                <button type="button" onClick={removeFile} aria-label={t.remove}><FaTimes /></button>
              </div>
            )}
          </div>

          {error && <p className="form-error">{error}</p>}
          <button onClick={analyzeSoil} disabled={loading}>{loading ? t.analyzing : t.analyze}</button>
        </motion.div>

        <motion.div className="soil-insight-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
          <div className="panel-title-row">
            <FaLeaf />
            <div>
              <h3>{t.outputTitle}</h3>
              <p>{t.outputHelp}</p>
            </div>
          </div>
          {result ? (
            <>
              <div className="soil-result-summary">
                <div><span>{t.healthScore}</span><strong>{result.score}</strong></div>
                <div><span>{t.status}</span><strong>{result.status}</strong></div>
                <div><span>{t.expectedYield}</span><strong>{result.expectedYieldImprovement}</strong></div>
                <div><span>{t.totalCost}</span><strong>₹{result.totalEstimatedCost}</strong></div>
              </div>
              <h4>{t.deficiency}</h4>
              <div className="deficiency-grid">
                {(result.deficiencies?.length ? result.deficiencies : [{ nutrient: "Balanced", status: "OK", message: "No major deficiency detected" }]).map((item) => (
                  <span key={`${item.nutrient}-${item.status}`}>{item.nutrient}: {item.status}</span>
                ))}
              </div>
              <ul className="recommendation-list">
                {result.suggestions.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <div className="soil-advice-box">
                <p><strong>{t.irrigation}:</strong> {result.irrigationAdvice}</p>
                <p><strong>{t.phAdvice}:</strong> {result.phAdvice}</p>
              </div>
            </>
          ) : (
            <div className="soil-empty-state">
              <FaChartPie />
              <p>{t.empty}</p>
            </div>
          )}
        </motion.div>
      </div>

      {chartData && (
        <div className="live-chart">
          <h3>{t.chart}</h3>
          <Bar data={chartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
        </div>
      )}

      {result?.fertilizerPlan?.length > 0 && (
        <div className="fertilizer-prescription-panel">
          <div className="panel-title-row">
            <FaRupeeSign />
            <div>
              <h3>{t.fertilizerPrescription}</h3>
              <p>{language === "hi" ? `${result.farmSizeHectare} हेक्टेयर खेत के लिए प्रति हेक्टेयर मात्रा और कुल जरूरत।` : `Per hectare dose and total quantity for your ${result.farmSizeHectare} hectare farm.`}</p>
            </div>
          </div>
          <div className="fertilizer-plan-grid">
            {result.fertilizerPlan.map((item) => (
              <motion.article className="fertilizer-card" key={`${item.nutrient}-${item.fertilizer}`} whileHover={{ y: -6 }}>
                <span>{item.deficiency} {item.nutrient}</span>
                <h4>{item.fertilizer}</h4>
                <p><strong>{language === "hi" ? `${item.dosePerHectareKg} kg ${item.fertilizer} ${t.perHectare} लगाएं` : `Apply ${item.dosePerHectareKg} kg ${item.fertilizer} ${t.perHectare}`}</strong></p>
                <p>{language === "hi" ? `आपके ${result.farmSizeHectare} हेक्टेयर खेत के लिए:` : `For your ${result.farmSizeHectare} hectare farm:`} <strong>{item.totalRequiredKg} kg {t.totalRequired}</strong></p>
                <p>{t.estimatedCost}: <strong>₹{item.estimatedCost}</strong></p>
                <small>{t.applicationTiming}: {item.timing}</small>
                <em>{item.reason}</em>
                <button type="button" onClick={() => openMarketplaceFor(item.fertilizer)}>
                  {t.buyFertilizer} {item.fertilizer}
                </button>
              </motion.article>
            ))}
          </div>
          <button className="print-soil-btn" onClick={() => window.print()}><FaDownload /> {t.print}</button>
        </div>
      )}

      {result && (
        <div className="crop-seed-plan-panel">
          <div className="panel-title-row">
            <FaSeedling />
            <div>
              <h3>{t.cropPlan}</h3>
              <p>{language === "hi" ? "मिट्टी रिपोर्ट के बाद अगला कदम: सही फसल, सही बीज और सही खरीद।" : "Next step after soil report: choose the right crop, seed type and input purchase."}</p>
            </div>
          </div>
          <div className="crop-plan-grid">
            {cropPlan.recommended.map((item) => (
              <motion.article className="crop-plan-card" key={item.crop} whileHover={{ y: -6 }}>
                <span>{item.suitability}% {language === "hi" ? "उपयुक्त" : "suitable"}</span>
                <h4>{item.crop}</h4>
                <p><strong>{t.why}:</strong> {item.reason}</p>
                <small>{t.waterNeed}: {item.water} · {t.season}: {item.season} · {t.risk}: {item.risk}</small>
              </motion.article>
            ))}
          </div>

          <div className="avoid-crop-strip">
            <h4>{t.avoidCrops}</h4>
            {cropPlan.avoid.map((item) => (
              <span key={item.crop}><strong>{item.crop}</strong> — {item.reason}</span>
            ))}
          </div>

          <div className="seed-plan-grid">
            <h4>{t.seedPlan}</h4>
            {seedPlan.map((item) => (
              <article className="seed-plan-card" key={item.type}>
                <div>
                  <strong>{item.type}</strong>
                  <p>{item.why}</p>
                </div>
                <button type="button" onClick={() => openMarketplaceFor(item.query)}>
                  {t.buySeed}
                </button>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
