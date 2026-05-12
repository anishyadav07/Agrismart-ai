import { useState } from "react";
import { motion } from "framer-motion";
import { api, getApiError } from "../api";

import "../styles/crop.css";

export default function CropRecommendation() {

  const [form, setForm] = useState({
    nitrogen: "",
    phosphorus: "",
    potassium: "",
    temperature: "",
    humidity: "",
    ph: "",
    rainfall: "",
    iron: "",
    zinc: "",
    boron: "",
    magnesium: ""
  });

  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };

  const predictCrop = async () => {

    try {

      setLoading(true);
      setError("");

      const res = await api.post("/predict-crop", form);

      setResult(res.data);

    } catch (err) {

      setError(getApiError(err, "Crop prediction failed."));

    } finally {
      setLoading(false);
    }

  };

  return (

    <section className="crop-section" data-section="crop">

      <div className="crop-header">

        <h2>
          AI Crop Recommendation
        </h2>

        <p>
          Smart crop prediction using
          soil nutrients, micronutrients,
          rainfall and weather conditions.
        </p>

      </div>

      <motion.div
        className="crop-form"

        initial={{
          opacity: 0,
          y: 40
        }}

        animate={{
          opacity: 1,
          y: 0
        }}

        transition={{
          duration: 0.6
        }}
      >

        {Object.keys(form).map((key) => (

          <input
            key={key}
            type="number"
            name={key}
            placeholder={key.replace("-", " ").toUpperCase()}
            value={form[key]}
            onChange={handleChange}
          />

        ))}

        <button onClick={predictCrop}>

          {
            loading
            ? "Analyzing..."
            : "Predict Crop"
          }

        </button>

      </motion.div>

      {error && <p className="form-error">{error}</p>}

      {result && (

        <motion.div
          className="crop-result-card"

          whileHover={{
            scale: 1.03,
            y: -10,
          }}

          initial={{
            opacity: 0,
            y: 50
          }}

          animate={{
            opacity: 1,
            y: 0
          }}

          transition={{
            duration: 0.5
          }}
        >

          <h2>
            AI Recommended Crop
          </h2>

          <h1>
            {result.crop}
          </h1>

          <p>
            AI analyzed soil nutrients,
            micronutrients, rainfall,
            humidity and farming conditions.
          </p>

          <div className="crop-insights">
            <span>{result.confidence}% confidence</span>
            {(result.micronutrients?.length ? result.micronutrients : ["Micronutrients look stable."]).map((item) => (
              <span key={item}>{item}</span>
            ))}
            {result.climate_notes?.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>

        </motion.div>

      )}

    </section>

  );
}
