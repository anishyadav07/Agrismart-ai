import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FaArrowRight, FaBoxOpen, FaChevronDown, FaChevronUp, FaIndustry, FaLightbulb, FaRupeeSign } from "react-icons/fa";
import { api, getApiError } from "../api";

import "../styles/processing.css";

const CROP_PRESETS = {
  wheat: { label: "Wheat", price: 2100, icon: "🌾" },
  tomato: { label: "Tomato", price: 1200, icon: "🍅" },
  milk: { label: "Milk", price: 42, icon: "🥛" },
  sugarcane: { label: "Sugarcane", price: 340, icon: "🎋" },
  maize: { label: "Maize", price: 1900, icon: "🌽" },
  rice: { label: "Rice", price: 3000, icon: "🍚" },
};

const STARTER_DATA = {
  crop: "Wheat",
  raw_income: 21000,
  decision: "Process First",
  recommendation: "AI Recommendation: Process First. Convert Wheat into Wheat Flour (Atta) for 62% higher profit.",
  best: { name: "Wheat Flour (Atta)", profit: 34000 },
  options: [
    {
      name: "Wheat Flour (Atta)",
      demand: "Very High",
      skill: "Easy",
      time: "1-2 days",
      expected_selling_price: 3800,
      cost: 400,
      processing_cost: 4000,
      revenue: 38000,
      profit: 34000,
      profit_increase: 62,
      steps: ["Clean and sort grain", "Mill to fine flour", "Sieve and grade", "Package in branded bags"],
      machines: ["Flour mill", "Sieve machine", "Packaging unit"],
    },
    {
      name: "Semolina (Suji/Rawa)",
      demand: "High",
      skill: "Moderate",
      time: "2-3 days",
      expected_selling_price: 4200,
      cost: 500,
      processing_cost: 5000,
      revenue: 42000,
      profit: 37000,
      profit_increase: 76,
      steps: ["Clean grain", "Coarse milling", "Grade granules", "Pack for retail"],
      machines: ["Roller mill", "Grader", "Sealer"],
    },
    {
      name: "Bread / Biscuits",
      demand: "High",
      skill: "Advanced",
      time: "3-5 days",
      expected_selling_price: 5000,
      cost: 1200,
      processing_cost: 12000,
      revenue: 50000,
      profit: 38000,
      profit_increase: 81,
      steps: ["Mill flour", "Mix dough", "Bake product", "Brand and distribute"],
      machines: ["Flour mill", "Mixer", "Oven", "Packaging unit"],
    },
  ],
};

export default function AgriProcessing() {
  const [crop, setCrop] = useState("wheat");
  const [qty, setQty] = useState(10);
  const [marketPrice, setMarketPrice] = useState(CROP_PRESETS.wheat.price);
  const [data, setData] = useState(STARTER_DATA);
  const [openOption, setOpenOption] = useState(STARTER_DATA.best.name);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const process = async (nextCrop = crop, nextQty = qty, nextPrice = marketPrice) => {
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/process-crop", {
        crop: nextCrop,
        quantity: nextQty,
        market_price: nextPrice,
      });
      setData(res.data);
      setOpenOption(res.data.best?.name);
    } catch (err) {
      setError(getApiError(err, "Processing analysis failed."));
    } finally {
      setLoading(false);
    }
  };

  const handleCropChange = (event) => {
    const nextCrop = event.target.value;
    const preset = CROP_PRESETS[nextCrop];
    setCrop(nextCrop);
    setMarketPrice(preset.price);
    process(preset.label, qty, preset.price);
  };

  const chartData = useMemo(() => data ? [
    { name: "Raw Sale", profit: data.raw_income, lift: 0 },
    ...data.options.map((option) => ({
      name: option.name,
      profit: option.profit,
      lift: option.profit_increase,
    })),
  ] : [], [data]);

  const bestProcessed = data?.best?.profit || 0;
  const rawIncome = data?.raw_income || Number(qty) * Number(marketPrice);

  return (
    <section className="processing-slide" data-section="processing">
      <div className="processing-hero-row">
        <div className="processing-title">
          <span className="processing-badge"><FaIndustry /> AI Processing Engine</span>
          <h2>Agri Business Intelligence</h2>
          <p>Don&apos;t sell raw. Process your crop and earn 2-5x more profit with a real calculation engine.</p>
        </div>

        <div className="profit-summary-pill">
          <FaRupeeSign />
          <div>
            <span>Raw selling revenue</span>
            <strong>Rs {rawIncome.toLocaleString("en-IN")}</strong>
          </div>
          <FaArrowRight />
          <div>
            <span>Best processed</span>
            <strong className="orange">Rs {bestProcessed.toLocaleString("en-IN")}</strong>
          </div>
        </div>
      </div>

      <div className="processing-control-card">
        <label>
          Select Crop
          <select value={crop} onChange={handleCropChange}>
            {Object.entries(CROP_PRESETS).map(([key, preset]) => (
              <option key={key} value={key}>{preset.label}</option>
            ))}
          </select>
        </label>
        <label>
          Quantity (Quintals)
          <input type="number" value={qty} onChange={(event) => setQty(event.target.value)} />
        </label>
        <label>
          Current Raw Price
          <input type="number" value={marketPrice} onChange={(event) => setMarketPrice(event.target.value)} />
        </label>
        <button onClick={() => process(CROP_PRESETS[crop].label, qty, marketPrice)} disabled={loading}>
          {loading ? "Analyzing..." : "Analyze"}
        </button>
      </div>

      {error && <p className="form-error">{error}</p>}

      {data && (
        <>
          <motion.div className="processing-recommendation" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <FaLightbulb />
            <p>{data.recommendation}</p>
          </motion.div>

          <div className="profit-chart-card">
            <div>
              <h3>Profit Comparison: Raw vs Processed</h3>
              <p>Net profit after processing cost deducted for {qty} quintals.</p>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(40,90,120,.12)" />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(value) => `Rs ${Math.round(value / 1000)}k`} />
                <Tooltip formatter={(value) => [`Rs ${Number(value).toLocaleString("en-IN")}`, "Net Profit"]} />
                <Bar dataKey="profit" fill="#59bf6b" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="processing-options-heading">
            <FaBoxOpen />
            <h3>Processing Options for {data.crop}</h3>
          </div>

          <div className="processing-option-list">
            {data.options.map((option) => {
              const isOpen = openOption === option.name;
              const extraProfit = option.profit - data.raw_income;
              return (
                <motion.article className="processing-option-card" key={option.name} layout>
                  <button className="option-summary" onClick={() => setOpenOption(isOpen ? null : option.name)}>
                    <div className="option-name-block">
                      <span className="option-icon">{CROP_PRESETS[crop].icon}</span>
                      <div>
                        <h4>{option.name}</h4>
                        <div className="option-tags">
                          <span>{option.demand} Demand</span>
                          <span>{option.skill}</span>
                          <span>{option.time}</span>
                        </div>
                      </div>
                    </div>
                    <div className="option-metrics">
                      <div><span>Selling Price</span><strong>Rs {option.expected_selling_price.toLocaleString("en-IN")}</strong><small>/quintal</small></div>
                      <div><span>Processing Cost</span><strong className="orange">Rs {Number(option.cost).toLocaleString("en-IN")}</strong><small>/quintal</small></div>
                      <div><span>Net Gain ({qty}Q)</span><strong className="green">Rs {extraProfit.toLocaleString("en-IN")}</strong><small>+{option.profit_increase}%</small></div>
                      {isOpen ? <FaChevronUp /> : <FaChevronDown />}
                    </div>
                  </button>

                  {isOpen && (
                    <motion.div className="option-details" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                      <div>
                        <h5>Processing Steps</h5>
                        <ol>
                          {option.steps.map((step, index) => <li key={step}><span>{index + 1}</span>{step}</li>)}
                        </ol>
                      </div>
                      <div>
                        <h5>Equipment Needed</h5>
                        <ul>
                          {option.machines.map((machine) => <li key={machine}>{machine}</li>)}
                        </ul>
                        <div className="processing-alert">Connect with your nearest PMFME processing unit or FPO to access subsidized equipment.</div>
                      </div>
                      <div className="revenue-breakdown">
                        <div><span>Raw Revenue</span><strong>Rs {data.raw_income.toLocaleString("en-IN")}</strong></div>
                        <div><span>Processed Revenue</span><strong>Rs {option.revenue.toLocaleString("en-IN")}</strong></div>
                        <div><span>Processing Cost</span><strong className="orange">-Rs {option.processing_cost.toLocaleString("en-IN")}</strong></div>
                        <div className="profit-line"><span>Extra Profit vs Raw Sale</span><strong>+Rs {extraProfit.toLocaleString("en-IN")} (+{option.profit_increase}%)</strong></div>
                      </div>
                    </motion.div>
                  )}
                </motion.article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
