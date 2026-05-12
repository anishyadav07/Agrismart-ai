import { motion } from "framer-motion";
import { TypeAnimation } from "react-type-animation";

import "../styles/dashboardHero.css";

export default function DashboardHero(){

  return(

    <motion.div

      className="dashboard-hero"
      data-section="dashboard"

      initial={{
        opacity:0,
        y:40
      }}

      animate={{
        opacity:1,
        y:0
      }}

      transition={{
        duration:1
      }}
    >

      <div className="hero-left">
        <motion.span
          className="hero-kicker"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          AgriSmart AI Operating System
        </motion.span>

        <TypeAnimation

          sequence={[

            "AI Powered Precision Farming",
            2000,

            "Smart Agriculture Operating System",
            2000,

            "Future of AI Farming",
            2000,

            "Real-Time Crop Intelligence",
            2000,

          ]}

          wrapper="h1"

          speed={40}

          repeat={Infinity}

        />

        <p>

          AgriSmart AI combines
          machine learning,
          soil intelligence,
          weather analytics,
          crop prediction,
          market optimization
          and precision agriculture
          into one futuristic platform.

        </p>

        <div className="hero-buttons">

          <button onClick={() => document.querySelector('[data-section="soil"]')?.scrollIntoView({ behavior: "smooth" })}>
            Start Analysis
          </button>

          <button
            className="secondary-btn"
            onClick={() => document.querySelector('[data-section="assistant"]')?.scrollIntoView({ behavior: "smooth" })}
          >
            Ask AI
          </button>

        </div>

      </div>

      <div className="hero-right">

        <div className="ai-orb">

          <div className="inner-orb"></div>
          <span className="orb-ring ring-one"></span>
          <span className="orb-ring ring-two"></span>

        </div>

      </div>

    </motion.div>
  );
}
