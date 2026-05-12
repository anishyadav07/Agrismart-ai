import { motion } from "framer-motion";
import { FaLeaf, FaCloudRain, FaRobot } from "react-icons/fa";

export default function HeroSection() {
  return (
    <section className="hero">

      <div className="particles"></div>

      <motion.div
        className="hero-content"
        initial={{ opacity: 0, y: 80 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >

        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          AI-Powered Smart Farming
        </motion.h1>

        <p>
          Revolutionizing agriculture using AI-driven
          soil analysis, crop intelligence and precision farming.
        </p>

        <div className="hero-buttons">
          <button>Launch Dashboard</button>
          <button className="secondary-btn">
            Live Analytics
          </button>
        </div>

        <div className="hero-cards">

          <motion.div
            className="info-card"
            whileHover={{ scale: 1.05 }}
          >
            <FaLeaf className="card-icon" />
            <h3>Soil Intelligence</h3>
            <p>Real-time nutrient analysis</p>
          </motion.div>

          <motion.div
            className="info-card"
            whileHover={{ scale: 1.05 }}
          >
            <FaCloudRain className="card-icon" />
            <h3>Weather AI</h3>
            <p>Predictive climate monitoring</p>
          </motion.div>

          <motion.div
            className="info-card"
            whileHover={{ scale: 1.05 }}
          >
            <FaRobot className="card-icon" />
            <h3>AI Insights</h3>
            <p>Smart farming recommendations</p>
          </motion.div>

        </div>

      </motion.div>

    </section>
  );
}
