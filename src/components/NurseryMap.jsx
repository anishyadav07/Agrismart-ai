import { FaMapMarkerAlt, FaPhone, FaRoute, FaTruck } from "react-icons/fa";

export default function NurseryMap({ suppliers }) {
  const visibleSuppliers = suppliers.slice(0, 6);

  return (
    <div className="nursery-map-panel">
      <div className="nursery-map-canvas" aria-label="Nearby nursery and supplier map placeholder">
        <div className="map-grid-overlay"></div>
        {visibleSuppliers.map((supplier, index) => (
          <button
            className={`supplier-pin pin-${index + 1}`}
            key={supplier.id}
            title={`${supplier.name} - ${supplier.distanceKm} km`}
          >
            <FaMapMarkerAlt />
          </button>
        ))}
        <div className="map-center-pulse">You</div>
        <span className="map-scale">~20 km</span>
      </div>

      <div className="supplier-list">
        {visibleSuppliers.map((supplier) => (
          <article className="supplier-card" key={supplier.id}>
            <div>
              <span>{supplier.type}</span>
              <h4>{supplier.name}</h4>
              <p>{supplier.address}</p>
            </div>
            <div className="supplier-meta">
              <small><FaRoute /> {supplier.distanceKm} km</small>
              <small>★ {supplier.rating}</small>
              <small><FaTruck /> {supplier.delivery ? "Delivery" : "Pickup"}</small>
              <small><FaPhone /> {supplier.phone}</small>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
