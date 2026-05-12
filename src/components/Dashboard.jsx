import { motion } from "framer-motion";

export default function Dashboard() {
  return (
    <section className="dashboard">

      <div className="dashboard-header">
        <h2>AI Soil Intelligence Dashboard</h2>
        <p>
          Real-time monitoring of soil nutrients,
          health score and AI recommendations.
        </p>
      </div>

      <div className="dashboard-grid">

        <motion.div
          className="dashboard-card big-card"
          whileHover={{ scale: 1.02 }}
        >
          <h3>Soil Health Score</h3>

          <div className="score-circle">
            <span>82%</span>
          </div>

          <p className="status healthy">
            Soil Condition: Healthy
          </p>
        </motion.div>

        <motion.div
          className="dashboard-card"
          whileHover={{ scale: 1.02 }}
        >
          <h3>Nitrogen</h3>

          <div className="mini-progress">
            <div style={{ width: "65%" }}></div>
          </div>

          <p>Moderate Level</p>
        </motion.div>

        <motion.div
          className="dashboard-card"
          whileHover={{ scale: 1.02 }}
        >
          <h3>Phosphorus</h3>

          <div className="mini-progress">
            <div style={{ width: "45%" }}></div>
          </div>

          <p>Low Level</p>
        </motion.div>

        <motion.div
          className="dashboard-card"
          whileHover={{ scale: 1.02 }}
        >
          <h3>Potassium</h3>

          <div className="mini-progress">
            <div style={{ width: "78%" }}></div>
          </div>

          <p>Optimal</p>
        </motion.div>

        <motion.div
          className="dashboard-card recommendation"
          whileHover={{ scale: 1.02 }}
        >
          <h3>AI Recommendation</h3>

          <ul>
            <li>Apply DAP fertilizer</li>
            <li>Maintain irrigation balance</li>
            <li>Add organic compost</li>
          </ul>
        </motion.div>

      </div>

    </section>
  );
}
