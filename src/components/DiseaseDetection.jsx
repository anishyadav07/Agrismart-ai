import { useState } from "react";
import { motion } from "framer-motion";
import { FaLeaf, FaShoppingCart, FaUpload } from "react-icons/fa";
import { api, getApiError } from "../api";
import "../styles/disease.css";

export default function DiseaseDetection({ go }) {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleImage = (event) => {
    const file = event.target.files?.[0];
    setImage(file || null);
    setResult(null);
    setError("");
    if (preview) URL.revokeObjectURL(preview);
    setPreview(file ? URL.createObjectURL(file) : "");
  };

  const analyzeDisease = async () => {
    if (!image) {
      setError("Please upload a leaf image first.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await api.post("/disease-detect", {
        filename: image.name,
        size: image.size,
        type: image.type,
      });
      setResult(response.data);
    } catch (err) {
      setError(getApiError(err, "Disease detection is unavailable."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="workspace-card disease-section">
      <div className="disease-header">
        <span className="eyebrow">Safe simulated CV inference</span>
        <h2>AI Crop Disease Detection</h2>
        <p>Upload a crop image, preview it, and run stable demo inference for disease, confidence, treatment and pesticide guidance.</p>
      </div>

      <div className="disease-workflow">
        <label className="upload-area">
          {preview ? <img src={preview} alt="Uploaded crop preview" /> : <FaUpload className="upload-icon" />}
          <strong>{image ? image.name : "Upload Leaf Image"}</strong>
          <span>Leaf Blight · Powdery Mildew · Rust · Healthy Crop</span>
          <input type="file" hidden accept="image/*" onChange={handleImage} />
        </label>

        <div className="disease-action-panel">
          <h3>Field-ready analysis</h3>
          <p>This demo uses deterministic simulated inference because no real CNN model is present in the codebase.</p>
          <button onClick={analyzeDisease} disabled={loading}>{loading ? "Analyzing..." : "Analyze Disease"}</button>
          {error && <p className="form-error">{error}</p>}
        </div>
      </div>

      {result && (
        <motion.div className="disease-result" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <FaLeaf className="disease-icon" />
          <div>
            <span className={`priority-badge ${result.severity?.toLowerCase()}`}>{result.severity}</span>
            <h3>{result.disease}</h3>
            <p>Confidence score: <strong>{result.confidence}%</strong></p>
            <p>{result.treatment}</p>
            <div className="treatment-grid">
              <div><span>Pesticide suggestion</span><strong>{result.pesticide}</strong></div>
              <div><span>Quantity per acre</span><strong>{result.quantity_per_acre}</strong></div>
            </div>
            <button onClick={() => go?.("marketplace")}><FaShoppingCart /> Buy pesticide</button>
            <small>{result.note}</small>
          </div>
        </motion.div>
      )}
    </section>
  );
}
