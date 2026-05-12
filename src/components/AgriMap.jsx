export default function AgriMap() {

  const locations = [
    { name: "Soil Lab - Bhopal", type: "lab" },
    { name: "Mandi Center", type: "market" },
    { name: "Fertilizer Shop", type: "shop" }
  ];

  return (
    <div>

      <h2>Live Agri Map</h2>

      {locations.map((loc, i) => (
        <div key={i}>
          📍 {loc.name} ({loc.type})
        </div>
      ))}

    </div>
  );
}
