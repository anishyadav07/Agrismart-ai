import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FaBrain, FaChartLine, FaCheckCircle, FaComments, FaGraduationCap, FaLeaf, FaPlay, FaRupeeSign, FaSeedling, FaWater } from "react-icons/fa";
import { api, getApiError } from "../api";
import "../styles/trendingHub.css";

const LABELS = {
  en: {
    title: "Trending Smart Farming & Training Hub",
    subtitle: "AI farming career guidance for high-profit modern agriculture.",
    trending: "Trending Farming",
    learnMore: "Learn More",
    marketDemand: "Market Demand",
    profitEstimate: "Profit Estimate",
    compare: "Compare",
    shouldStart: "Should I Start This Farming?",
    startTraining: "YES, START TRAINING",
    notNow: "NOT NOW",
    mentor: "AI Farming Mentor",
    investment: "Investment",
    profit: "Profit",
    water: "Water Requirement",
    difficulty: "Difficulty",
  },
  hi: {
    title: "ट्रेंडिंग स्मार्ट फार्मिंग और ट्रेनिंग हब",
    subtitle: "अधिक लाभ वाली आधुनिक खेती के लिए AI करियर गाइडेंस।",
    trending: "ट्रेंडिंग फार्मिंग",
    learnMore: "और जानें",
    marketDemand: "बाजार मांग",
    profitEstimate: "लाभ अनुमान",
    compare: "तुलना",
    shouldStart: "क्या मुझे यह खेती शुरू करनी चाहिए?",
    startTraining: "हाँ, ट्रेनिंग शुरू करें",
    notNow: "अभी नहीं",
    mentor: "AI फार्मिंग मेंटर",
    investment: "निवेश",
    profit: "लाभ",
    water: "पानी की आवश्यकता",
    difficulty: "कठिनाई",
  },
};

const ideas = [
  {
    id: "mushroom",
    emoji: "🍄",
    name: "Mushroom Farming",
    profitTag: "High Profit",
    profit: "₹12k-₹18k/month",
    investment: "₹15k-₹50k",
    investmentLevel: "Low",
    water: "Low",
    difficulty: "Medium",
    demand: "High",
    suitability: 87,
    explanation: "Indoor cultivation of edible mushrooms using prepared compost or straw bags.",
    why: ["Low land requirement", "High urban demand", "Fast 30-45 day crop cycle", "Good profit margin"],
    bestFor: ["Small farmers", "Beginners", "Low water areas", "Indoor farming users"],
    metrics: { harvest: "30-45 days", risk: "Moderate", land: "500-1000 sq ft", production: "120-150 kg/month", price: "₹180/kg", revenue: "₹27,000/month", roi: "72%" },
    demandInfo: { cities: ["Bhopal", "Indore", "Nagpur", "Pune"], buyers: ["Hotels", "Restaurants", "Supermarkets"], season: "July - January", channels: ["Local vendors", "Direct hotel supply", "Weekly markets"] },
    training: [
      ["Room Setup", "Clean shaded room with racks and washable floor.", "1 day", "Poor ventilation and direct sunlight."],
      ["Temperature Control", "Maintain cool humid conditions and monitor daily.", "Daily", "Sudden heat spikes."],
      ["Compost Preparation", "Use clean straw/compost and pasteurize properly.", "2-3 days", "Using contaminated raw material."],
      ["Farming Process", "Spawn bags evenly and keep humidity stable.", "30 days", "Overwatering bags."],
      ["Harvesting", "Harvest when caps are firm and fresh.", "2-3 hours", "Late harvesting reduces quality."],
      ["Packaging", "Pack in breathable food-grade pouches.", "Same day", "Sealing wet produce."],
      ["Selling", "Target restaurants, hotels and morning markets.", "Weekly", "Selling without pre-orders."],
    ],
  },
  {
    id: "organic",
    emoji: "🌿",
    name: "Organic Farming",
    profitTag: "Premium Pricing",
    profit: "20-40% premium",
    investment: "₹25k-₹80k/acre",
    investmentLevel: "Medium",
    water: "Medium",
    difficulty: "Medium",
    demand: "High",
    suitability: 78,
    explanation: "Chemical-light production using compost, bio-inputs, crop rotation and premium direct markets.",
    why: ["Consumer trust rising", "Premium city demand", "Soil health improves", "Certification unlocks better price"],
    bestFor: ["Vegetable farmers", "Farmers near cities", "Soil health focused farms", "Direct sellers"],
    metrics: { harvest: "Crop dependent", risk: "Moderate", land: "1 acre+", production: "Seasonal", price: "Premium", revenue: "20-40% higher", roi: "45%" },
    demandInfo: { cities: ["Delhi", "Pune", "Bengaluru", "Indore"], buyers: ["Organic stores", "Families", "Restaurants"], season: "Year round", channels: ["Subscription baskets", "Farmers markets", "Retail stores"] },
    training: [
      ["Soil Conversion", "Add compost and reduce chemical dependency gradually.", "30 days", "Stopping nutrition suddenly."],
      ["Bio Inputs", "Use jeevamrit, vermicompost and neem-based sprays.", "Weekly", "Unfiltered sprays blocking nozzles."],
      ["Crop Planning", "Choose crops with premium demand.", "1 week", "Growing without buyer mapping."],
      ["Certification", "Start basic records and local organic verification.", "Ongoing", "No documentation."],
      ["Branding", "Pack clean produce with farm identity.", "2 days", "Poor visual quality."],
    ],
  },
  {
    id: "strawberry",
    emoji: "🍓",
    name: "Strawberry Farming",
    profitTag: "High Value",
    profit: "₹2L-₹5L/acre",
    investment: "₹1.2L-₹3L/acre",
    investmentLevel: "High",
    water: "Medium",
    difficulty: "High",
    demand: "High",
    suitability: 70,
    explanation: "High-value fruit cultivation in cool climates or protected beds with direct market potential.",
    why: ["Premium fruit demand", "Agri-tourism appeal", "Fast cash crop", "Processed products possible"],
    bestFor: ["Cool climate farmers", "Protected cultivation", "Experienced growers", "Direct marketing"],
    metrics: { harvest: "90-120 days", risk: "High", land: "0.25 acre+", production: "6-8 tons/acre", price: "₹80-₹180/kg", revenue: "₹4L+/acre", roi: "65%" },
    demandInfo: { cities: ["Pune", "Mumbai", "Bhopal", "Delhi"], buyers: ["Fruit retailers", "Bakeries", "Juice shops"], season: "Nov - March", channels: ["Retail boxes", "Bakery supply", "Farm visits"] },
    training: [["Bed Setup", "Raised beds with mulch and drip.", "5 days", "Waterlogging."], ["Planting", "Use healthy runners.", "2 days", "Crowded spacing."], ["Harvest", "Pick firm red fruits.", "Daily", "Rough handling."]],
  },
  {
    id: "bee",
    emoji: "🐝",
    name: "Bee Keeping",
    profitTag: "Low Land",
    profit: "₹8k-₹25k/month",
    investment: "₹20k-₹75k",
    investmentLevel: "Low",
    water: "Very Low",
    difficulty: "Medium",
    demand: "High",
    suitability: 82,
    explanation: "Managed bee boxes for honey, wax and pollination services.",
    why: ["Works with existing farms", "Low land requirement", "Honey demand rising", "Improves pollination"],
    bestFor: ["Small farmers", "Orchard farmers", "Beginners with training", "Low water zones"],
    metrics: { harvest: "45-60 days", risk: "Moderate", land: "Small shed", production: "8-12 kg/box/cycle", price: "₹250-₹500/kg", revenue: "₹20k+/cycle", roi: "60%" },
    demandInfo: { cities: ["Bhopal", "Indore", "Jaipur", "Delhi"], buyers: ["Retail buyers", "Ayurveda stores", "Organic shops"], season: "Flowering season", channels: ["Bottled honey", "Wholesale", "Online"] },
    training: [["Hive Setup", "Place boxes near flowering crops.", "1 day", "Disturbing bees often."], ["Care", "Inspect queen and feed if needed.", "Weekly", "Ignoring pests."], ["Extraction", "Extract clean honey.", "1 day", "Moisture contamination."]],
  },
  {
    id: "fish",
    emoji: "🐟",
    name: "Fish Farming",
    profitTag: "Steady Demand",
    profit: "₹1L-₹3L/pond",
    investment: "₹1L-₹4L",
    investmentLevel: "High",
    water: "High",
    difficulty: "Medium",
    demand: "High",
    suitability: 68,
    explanation: "Controlled fish production in ponds or tanks for local protein markets.",
    why: ["Regular protein demand", "Government schemes available", "Can integrate with ducks/vegetables", "Repeat harvest cycles"],
    bestFor: ["Farmers with pond", "Water available areas", "Experienced operators", "Local market access"],
    metrics: { harvest: "6-9 months", risk: "Moderate", land: "Pond/tank", production: "1-2 tons/cycle", price: "₹120-₹220/kg", revenue: "₹2L+/cycle", roi: "50%" },
    demandInfo: { cities: ["Bhopal", "Nagpur", "Raipur", "Jabalpur"], buyers: ["Fish markets", "Hotels", "Retail buyers"], season: "Year round", channels: ["Wholesale mandi", "Direct retail", "Restaurants"] },
    training: [["Pond Prep", "Clean and lime pond.", "7 days", "Bad water quality."], ["Fingerlings", "Stock healthy seed.", "1 day", "Overstocking."], ["Feeding", "Feed according to biomass.", "Daily", "Overfeeding."]],
  },
  {
    id: "hydroponics",
    emoji: "💧",
    name: "Hydroponics",
    profitTag: "Urban Premium",
    profit: "₹50k-₹2L/month",
    investment: "₹1.5L-₹8L",
    investmentLevel: "High",
    water: "Very Low",
    difficulty: "High",
    demand: "Very High",
    suitability: 80,
    explanation: "Soilless farming with nutrient solution for leafy greens and premium vegetables.",
    why: ["Uses less water", "Premium pesticide-light greens", "Urban subscription demand", "Predictable quality"],
    bestFor: ["Near-city farmers", "Controlled farming users", "Young agri entrepreneurs", "High skill growers"],
    metrics: { harvest: "25-45 days", risk: "High", land: "Rooftop/polyhouse", production: "Weekly cycles", price: "₹120-₹300/kg", revenue: "₹1L+/month", roi: "90%" },
    demandInfo: { cities: ["Bengaluru", "Pune", "Mumbai", "Delhi"], buyers: ["Cafes", "Supermarkets", "Health stores"], season: "Year round", channels: ["Subscriptions", "Retail packs", "HoReCa"] },
    training: [["System Setup", "Install NFT/DWC channels.", "7 days", "Leaks and weak pumps."], ["pH/EC", "Monitor nutrient levels daily.", "Daily", "Ignoring pH swings."], ["Harvest", "Harvest fresh greens weekly.", "Weekly", "Poor cold chain."]],
  },
  {
    id: "dragon",
    emoji: "🌵",
    name: "Dragon Fruit Farming",
    profitTag: "Growing Demand",
    profit: "₹4L-₹8L/year",
    investment: "₹3L-₹6L/acre",
    investmentLevel: "High",
    water: "Low",
    difficulty: "Medium",
    demand: "High",
    suitability: 76,
    explanation: "Low-water cactus fruit crop with premium urban demand after establishment.",
    why: ["Low water need", "Premium fruit demand", "Long productive life", "Fits warm regions"],
    bestFor: ["Warm areas", "Farmers with patience", "Fruit growers", "Drip irrigation users"],
    metrics: { harvest: "12-18 months", risk: "Moderate", land: "1 acre", production: "5-8 tons/year", price: "₹80-₹180/kg", revenue: "₹6L+/year", roi: "70%" },
    demandInfo: { cities: ["Pune", "Mumbai", "Indore", "Bhopal"], buyers: ["Fruit retailers", "Juice shops", "Supermarkets"], season: "June - Nov", channels: ["Fruit mandis", "Retail boxes", "Direct buyers"] },
    training: [["Pole Setup", "Install strong cement poles.", "10 days", "Weak support."], ["Planting", "Use disease-free cuttings.", "2 days", "Poor drainage."], ["Pruning", "Maintain productive canopy.", "Monthly", "Too many branches."]],
  },
  {
    id: "saffron",
    emoji: "🌸",
    name: "Saffron Farming",
    profitTag: "Premium Niche",
    profit: "₹4L-₹9L/season",
    investment: "₹2L-₹5L",
    investmentLevel: "High",
    water: "Low",
    difficulty: "High",
    demand: "Medium",
    suitability: 62,
    explanation: "High-value spice cultivation in cold/dry or controlled climate environments.",
    why: ["Very high price crop", "Low weight logistics", "Branding potential", "Premium medicine/food demand"],
    bestFor: ["Cold climate farmers", "Controlled environment growers", "High skill users", "Premium sellers"],
    metrics: { harvest: "3-4 months", risk: "High", land: "Small controlled plot", production: "Low volume", price: "₹2L+/kg", revenue: "Premium", roi: "55%" },
    demandInfo: { cities: ["Delhi", "Mumbai", "Jaipur", "Bengaluru"], buyers: ["Spice buyers", "Ayurveda brands", "Premium retailers"], season: "Oct - Dec", channels: ["Branded packs", "Spice traders", "Online"] },
    training: [["Corm Selection", "Buy disease-free corms.", "1 day", "Cheap poor corms."], ["Climate", "Maintain cold/dry cycles.", "Daily", "High humidity."], ["Drying", "Dry stigmas carefully.", "Same day", "Overheating."]],
  },
  {
    id: "medicinal",
    emoji: "🌱",
    name: "Medicinal Plants",
    profitTag: "Contract Farming",
    profit: "₹1L-₹3L/acre",
    investment: "₹40k-₹1.2L/acre",
    investmentLevel: "Medium",
    water: "Medium",
    difficulty: "Medium",
    demand: "High",
    suitability: 79,
    explanation: "Cultivation of crops like ashwagandha, tulsi and aloe for Ayurveda and nutraceutical buyers.",
    why: ["Ayurveda demand", "Contract farming options", "Dryland crops possible", "Good storage life"],
    bestFor: ["Dryland farmers", "Contract sellers", "Organic growers", "Medicinal crop clusters"],
    metrics: { harvest: "4-8 months", risk: "Moderate", land: "1 acre+", production: "Crop dependent", price: "Contract based", revenue: "₹2L+/acre", roi: "75%" },
    demandInfo: { cities: ["Indore", "Neemuch", "Delhi", "Haridwar"], buyers: ["Ayurveda companies", "Herbal traders", "Processors"], season: "Crop dependent", channels: ["Contracts", "Herbal mandis", "Processors"] },
    training: [["Crop Choice", "Pick crop matching soil and buyer.", "3 days", "No buyer contract."], ["Organic Care", "Use residue-safe protocols.", "Season", "Contamination."], ["Drying", "Dry and grade properly.", "5 days", "Moist storage."]],
  },
  {
    id: "greenhouse",
    emoji: "🏡",
    name: "Smart Greenhouse",
    profitTag: "Protected Premium",
    profit: "₹3L-₹10L/year",
    investment: "₹8L-₹25L",
    investmentLevel: "Very High",
    water: "Low",
    difficulty: "High",
    demand: "Very High",
    suitability: 73,
    explanation: "Protected cultivation with sensors, drip, fertigation and climate control for premium crops.",
    why: ["Quality control", "Off-season production", "Water efficient", "Premium buyer supply"],
    bestFor: ["Experienced farmers", "Subsidy applicants", "Near-city farms", "High-value crops"],
    metrics: { harvest: "Crop dependent", risk: "High", land: "500-4000 sq m", production: "High density", price: "Premium", revenue: "₹5L+/year", roi: "60%" },
    demandInfo: { cities: ["Pune", "Bengaluru", "Delhi", "Mumbai"], buyers: ["Supermarkets", "Exporters", "Restaurants"], season: "Year round", channels: ["Contracts", "Retail chains", "Direct supply"] },
    training: [["Structure", "Build climate-safe structure.", "20 days", "Weak design."], ["Sensors", "Track humidity/temp/EC.", "Daily", "No calibration."], ["Market", "Plan premium buyer before planting.", "1 week", "Commodity selling."]],
  },
];

function smartMentorFallback(question, selected) {
  const text = question.toLowerCase();
  if (text.includes("yellow") || text.includes("पीले") || text.includes("yellow ho")) {
    return `Possible reason: ${selected.name} may be facing excess moisture, poor ventilation, or nutrient stress. Treatment: remove affected material, improve airflow, reduce waterlogging, and inspect for contamination. Prevention: keep the setup clean and monitor temperature/humidity daily. Next step: send a photo to an expert or isolate the affected batch.`;
  }
  if (text.includes("profit") || text.includes("sell") || text.includes("market")) {
    return `${selected.name} has ${selected.demand} demand. Start with a small batch, confirm buyers before scaling, and track weekly selling price. Best channel: ${selected.demandInfo.channels[0]}.`;
  }
  return `${selected.name} is suitable when your budget is around ${selected.investment}, water availability is ${selected.water}, and you can handle ${selected.difficulty} operations. Start small, complete training, then scale after one successful cycle.`;
}

export default function TrendingFarmingHub({ language = "en" }) {
  const t = LABELS[language] || LABELS.en;
  const [selectedId, setSelectedId] = useState("mushroom");
  const [suitability, setSuitability] = useState(null);
  const [trainingOpen, setTrainingOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [mentorQuestion, setMentorQuestion] = useState("Mere mushroom yellow ho rahe hain");
  const [mentorReply, setMentorReply] = useState("");
  const [mentorLoading, setMentorLoading] = useState(false);

  const selected = useMemo(() => ideas.find((item) => item.id === selectedId) || ideas[0], [selectedId]);
  const chartData = useMemo(() => [
    { name: "Investment", value: Number(selected.investment.match(/\d+/)?.[0] || 25) },
    { name: "Revenue", value: Number(selected.metrics.revenue.match(/\d+/)?.[0] || 27) },
    { name: "ROI", value: Number(selected.metrics.roi.replace("%", "")) },
  ], [selected]);

  const runSuitability = () => {
    const budgetFit = selected.investmentLevel === "Low" ? 10 : selected.investmentLevel === "Medium" ? 4 : -4;
    const waterFit = selected.water.includes("Low") ? 8 : selected.water === "Medium" ? 3 : -6;
    const skillFit = selected.difficulty === "Medium" ? 5 : selected.difficulty === "High" ? -3 : 8;
    const score = Math.max(42, Math.min(96, selected.suitability + budgetFit + waterFit + skillFit));
    setSuitability({
      score,
      probability: score >= 80 ? "High" : score >= 65 ? "Medium" : "Careful",
      reason: `${selected.name} fits because it needs ${selected.water.toLowerCase()} water, has ${selected.demand.toLowerCase()} demand and can start with ${selected.investment} investment.`,
      risk: selected.difficulty === "High" ? "Needs strict training and buyer planning before scaling." : "Start small and validate local buyers first.",
      recommendation: `${score >= 75 ? "Recommended" : "Pilot first"}: ${selected.name} can be a strong option if you complete the training and secure ${selected.demandInfo.buyers[0].toLowerCase()} buyers.`,
    });
  };

  const askMentor = async () => {
    setMentorLoading(true);
    setMentorReply("");
    try {
      const response = await api.post("/ai-chat", {
        message: `Act as an agriculture training mentor. Topic: ${selected.name}. Farmer asks: ${mentorQuestion}`,
      });
      setMentorReply(response.data?.reply || response.data?.response || smartMentorFallback(mentorQuestion, selected));
    } catch (err) {
      setMentorReply(`${smartMentorFallback(mentorQuestion, selected)}\n\nFallback note: ${getApiError(err, "AI backend unavailable, using local mentor guidance.")}`);
    } finally {
      setMentorLoading(false);
    }
  };

  const completeStep = (index) => {
    setProgress(Math.round(((index + 1) / selected.training.length) * 100));
  };

  return (
    <section className="trending-hub">
      <div className="trending-hub-hero">
        <div>
          <span className="eyebrow"><FaBrain /> {t.trending}</span>
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
          <div className="hub-flow">
            {["Explore", "Understand", "Demand", "Profit", "Compare", "AI Fit", "Training", "Mentor"].map((step) => <span key={step}>{step}</span>)}
          </div>
        </div>
        <div className="hub-ai-card">
          <FaGraduationCap />
          <strong>AI Farming Career Guidance System</strong>
          <p>Explore high-profit farming, compare options, check suitability and start guided training.</p>
        </div>
      </div>

      <div className="farming-card-grid">
        {ideas.map((item) => (
          <motion.article className={`farming-idea-card ${selectedId === item.id ? "active" : ""}`} key={item.id} whileHover={{ y: -7 }}>
            <span className="idea-emoji">{item.emoji}</span>
            <h3>{item.name}</h3>
            <strong>{item.profitTag}</strong>
            <div className="idea-facts">
              <span><FaRupeeSign /> {item.profit}</span>
              <span><FaWater /> {item.water} Water</span>
              <span><FaChartLine /> Demand: {item.demand}</span>
              <span><FaSeedling /> Difficulty: {item.difficulty}</span>
            </div>
            <button onClick={() => { setSelectedId(item.id); setSuitability(null); setTrainingOpen(false); setProgress(0); }}>{t.learnMore}</button>
          </motion.article>
        ))}
      </div>

      <div className="farming-detail-panel">
        <div className="detail-main">
          <span className="idea-emoji">{selected.emoji}</span>
          <h2>{selected.name}</h2>
          <p>{selected.explanation}</p>
          <div className="detail-columns">
            <article>
              <h3>What is it?</h3>
              <p>{selected.explanation}</p>
            </article>
            <article>
              <h3>Why Trending?</h3>
              <ul>{selected.why.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
            <article>
              <h3>Best For</h3>
              <ul>{selected.bestFor.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
          </div>
          <div className="metric-grid">
            <span>{t.investment}<strong>{selected.investment}</strong></span>
            <span>Harvest Time<strong>{selected.metrics.harvest}</strong></span>
            <span>Risk<strong>{selected.metrics.risk}</strong></span>
            <span>{t.difficulty}<strong>{selected.difficulty}</strong></span>
            <span>{t.water}<strong>{selected.water}</strong></span>
            <span>Land Need<strong>{selected.metrics.land}</strong></span>
          </div>
        </div>

        <div className="market-demand-panel">
          <h3>{t.marketDemand}</h3>
          <div className="demand-badges">
            <span>Demand Level: {selected.demand}</span>
            <span>Peak: {selected.demandInfo.season}</span>
          </div>
          <p><strong>Cities:</strong> {selected.demandInfo.cities.join(", ")}</p>
          <p><strong>Buyers:</strong> {selected.demandInfo.buyers.join(", ")}</p>
          <p><strong>Selling channels:</strong> {selected.demandInfo.channels.join(", ")}</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={[{ m: "Now", demand: selected.suitability - 8 }, { m: "30d", demand: selected.suitability }, { m: "60d", demand: selected.suitability + 5 }]}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(34, 99, 77, .14)" />
              <XAxis dataKey="m" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="demand" stroke="#2563eb" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="profit-estimator-panel">
          <h3>{t.profitEstimate}</h3>
          <div className="profit-lines">
            <span>Initial investment <strong>{selected.investment}</strong></span>
            <span>Monthly production <strong>{selected.metrics.production}</strong></span>
            <span>Selling price <strong>{selected.metrics.price}</strong></span>
            <span>Revenue <strong>{selected.metrics.revenue}</strong></span>
            <span>Estimated profit <strong>{selected.profit}</strong></span>
            <span>ROI <strong>{selected.metrics.roi}</strong></span>
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(34, 99, 77, .14)" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#16a34a" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="comparison-panel">
        <div className="section-head">
          <span className="eyebrow">{t.compare}</span>
          <h2>Compare high-profit options</h2>
        </div>
        <div className="comparison-table">
          <div className="comparison-row head"><span>Farming Type</span><span>{t.investment}</span><span>{t.profit}</span><span>{t.water}</span><span>{t.difficulty}</span><span>Demand</span><span>Suitability</span></div>
          {ideas.filter((item) => ["mushroom", "hydroponics", "organic", "dragon", "bee"].includes(item.id)).map((item) => (
            <button className="comparison-row" key={item.id} onClick={() => setSelectedId(item.id)}>
              <span>{item.emoji} {item.name}</span><span>{item.investmentLevel}</span><span>{item.profit}</span><span>{item.water}</span><span>{item.difficulty}</span><span>{item.demand}</span><span>{item.suitability}%</span>
            </button>
          ))}
        </div>
      </div>

      <div className="suitability-panel">
        <div>
          <span className="eyebrow">AI Suitability</span>
          <h2>{t.shouldStart}</h2>
          <p>Based on location, budget, water availability, land size, climate and experience level.</p>
        </div>
        <button onClick={runSuitability}><FaBrain /> {t.shouldStart}</button>
        {suitability && (
          <motion.div className="suitability-result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="score-ring"><strong>{suitability.score}%</strong><span>Suitability</span></div>
            <div>
              <h3>Success Probability: {suitability.probability}</h3>
              <p>{suitability.reason}</p>
              <p><strong>Risk warning:</strong> {suitability.risk}</p>
              <p><strong>AI recommendation:</strong> {suitability.recommendation}</p>
              <div className="training-choice">
                <span>Do you want to learn this farming?</span>
                <button onClick={() => setTrainingOpen(true)}><FaPlay /> {t.startTraining}</button>
                <button className="ghost-button" onClick={() => setTrainingOpen(false)}>{t.notNow}</button>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {trainingOpen && (
        <div className="training-panel">
          <div className="training-head">
            <div>
              <span className="eyebrow"><FaGraduationCap /> Training Progress</span>
              <h2>{selected.name} Training Module</h2>
            </div>
            <strong>{progress}%</strong>
          </div>
          <div className="progress-bar"><span style={{ width: `${progress}%` }}></span></div>
          <div className="training-step-grid">
            {selected.training.map(([title, guide, time, mistake], index) => (
              <motion.article className="training-step-card" key={title} whileHover={{ y: -5 }}>
                <span>{index + 1}</span>
                <h3>{title}</h3>
                <p>{guide}</p>
                <small>Estimated time: {time}</small>
                <em>Mistake to avoid: {mistake}</em>
                <button onClick={() => completeStep(index)}><FaCheckCircle /> Mark Step Done</button>
              </motion.article>
            ))}
          </div>
        </div>
      )}

      <div className="mentor-panel">
        <div>
          <span className="eyebrow"><FaComments /> {t.mentor}</span>
          <h2>Ask a farming mentor</h2>
          <p>Ask practical questions in Hindi or English. If backend AI is unavailable, the hub gives a safe local answer.</p>
        </div>
        <textarea value={mentorQuestion} onChange={(event) => setMentorQuestion(event.target.value)} />
        <button onClick={askMentor} disabled={mentorLoading}>{mentorLoading ? "Thinking..." : "Ask AI Mentor"}</button>
        {mentorReply && <div className="mentor-reply"><FaLeaf /> <p>{mentorReply}</p></div>}
      </div>
    </section>
  );
}
