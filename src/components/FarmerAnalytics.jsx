import {
  FaChartLine,
  FaSeedling,
  FaRupeeSign,
  FaBell,
} from "react-icons/fa";

export default function FarmerAnalytics() {

  const stats = [

    {
      title: "Crop Productivity",
      value: "87%",
      icon: <FaSeedling />,
    },

    {
      title: "Revenue Growth",
      value: "+24%",
      icon: <FaRupeeSign />,
    },

    {
      title: "AI Yield Prediction",
      value: "92%",
      icon: <FaChartLine />,
    },

    {
      title: "Active Alerts",
      value: "03",
      icon: <FaBell />,
    },

  ];

  return (

    <section className="analytics-section">

      <div className="analytics-header">

        <h2>
          Farmer Analytics Dashboard
        </h2>

        <p>
          AI-driven agricultural analytics
          and smart farm productivity
          monitoring system.
        </p>

      </div>

      <div className="analytics-grid">

        {stats.map((item, index) => (

          <div
            className="analytics-card"
            key={index}
          >

            <div className="analytics-icon">
              {item.icon}
            </div>

            <h3>
              {item.title}
            </h3>

            <span>
              {item.value}
            </span>

          </div>

        ))}

      </div>

      <div className="prediction-panel">

        <h3>
          AI Prediction Insights
        </h3>

        <div className="prediction-item">

          <p>
            Wheat Yield Forecast
          </p>

          <div className="progress-bar">

            <div
              className="progress-fill"

              style={{
                width:"92%",
              }}
            />

          </div>

          <span>
            92%
          </span>

        </div>

        <div className="prediction-item">

          <p>
            Water Efficiency
          </p>

          <div className="progress-bar">

            <div
              className="progress-fill"

              style={{
                width:"84%",
              }}
            />

          </div>

          <span>
            84%
          </span>

        </div>

        <div className="prediction-item">

          <p>
            Soil Fertility Index
          </p>

          <div className="progress-bar">

            <div
              className="progress-fill"

              style={{
                width:"76%",
              }}
            />

          </div>

          <span>
            76%
          </span>

        </div>

      </div>

    </section>
  );
}
