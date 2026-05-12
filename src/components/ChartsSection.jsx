export default function ChartsSection() {

  return (
    <section className="charts-section">

      <h2>Farm Analytics</h2>

      <div className="charts-grid">

        <div className="chart-card">
          <h3>Soil Health</h3>
          <div className="chart-placeholder">
            📊 Soil Health Chart
          </div>
        </div>

        <div className="chart-card">
          <h3>Weather Trend</h3>
          <div className="chart-placeholder">
            🌦 Weather Analytics
          </div>
        </div>

        <div className="chart-card">
          <h3>Crop Growth</h3>
          <div className="chart-placeholder">
            🌱 Growth Monitoring
          </div>
        </div>

      </div>

    </section>
  );
}
