import { useMemo, useState } from "react";
import L from "leaflet";
import {
  Circle,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap
} from "react-leaflet";
import { FaFilter, FaLocationArrow, FaPhone, FaRoute, FaStar } from "react-icons/fa";

import "leaflet/dist/leaflet.css";
import "../styles/liveMap.css";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const BHOPAL = [23.2599, 77.4126];

const PLACES = [
  { id: "m1", name: "Bhopal Mandi", category: "Mandi", icon: "🏬", position: [23.2325, 77.4346], rating: 4.5, tags: ["Vegetables", "Grains", "Wholesale"], contact: "Contact via platform", description: "Large mandi for grains, vegetables and wholesale buyers." },
  { id: "m2", name: "Karond Mandi", category: "Mandi", icon: "🏬", position: [23.3008, 77.3986], rating: 4.3, tags: ["Wheat", "Soybean"], contact: "Contact via platform", description: "Strong arrivals for wheat and soybean lots." },
  { id: "m3", name: "Sehore Krishi Mandi", category: "Mandi", icon: "🏬", position: [23.2015, 77.0851], rating: 4.4, tags: ["Wheat", "Gram"], contact: "Contact via platform", description: "Regional mandi for Sehore belt farmers." },
  { id: "s1", name: "ICAR Soil Testing Lab", category: "Soil Lab", icon: "🔬", position: [23.2762, 77.3618], rating: 4.8, tags: ["NPK", "Micronutrients"], contact: "Contact shared after booking", description: "Complete soil health report and micronutrient testing." },
  { id: "s2", name: "KVK Soil Health Centre", category: "Soil Lab", icon: "🔬", position: [23.1793, 77.3691], rating: 4.6, tags: ["pH", "Organic Matter"], contact: "Contact shared after booking", description: "Soil card guidance and field sampling support." },
  { id: "f1", name: "IFFCO Fertilizer Distributor", category: "Fertilizer Shop", icon: "🌱", position: [23.249, 77.474], rating: 4.2, tags: ["Urea", "DAP"], contact: "Request callback", description: "Fertilizers, micronutrients and crop inputs." },
  { id: "f2", name: "Agro Input Seva Kendra", category: "Fertilizer Shop", icon: "🌱", position: [23.211, 77.404], rating: 4.1, tags: ["Seeds", "Biofertilizer"], contact: "Send enquiry", description: "Seed, fertilizer and pesticide advisory." },
  { id: "p1", name: "MP Food Processing Hub", category: "Processing Unit", icon: "🏭", position: [23.318, 77.513], rating: 4.3, tags: ["Flour", "Tomato Sauce"], contact: "Request callback", description: "Processing unit for grain milling and tomato products." },
  { id: "p2", name: "Shakti Flour Mill", category: "Processing Unit", icon: "🏭", position: [23.238, 77.386], rating: 4.4, tags: ["Atta", "Suji"], contact: "Request callback", description: "Nearby wheat flour, suji and branded packaging support." },
  { id: "n1", name: "GreenGrow Nursery", category: "Nursery", icon: "🌳", position: [23.247, 77.49], rating: 4.8, tags: ["Fruit plants", "Vegetable seedlings", "Plant guards"], contact: "Send enquiry", description: "Fruit plants, vegetable seedlings, soil mix and plant care supplies." },
  { id: "n2", name: "Bhopal Plant Nursery", category: "Nursery", icon: "🌿", position: [23.18, 77.41], rating: 4.6, tags: ["Medicinal plants", "Vegetable seedlings", "Saplings"], contact: "Send enquiry", description: "Nursery for saplings, medicinal plants, seedlings and organic potting mix." },
  { id: "n3", name: "Mushroom Grower Hub", category: "Nursery", icon: "🍄", position: [23.08, 77.53], rating: 4.9, tags: ["Mushroom spawn", "Compost", "Growing bags"], contact: "Send enquiry", description: "Specialist supplier for mushroom spawn, compost and humidity tools." },
];

const FILTERS = ["All", "Mandi", "Soil Lab", "Fertilizer Shop", "Processing Unit", "Nursery"];

function iconFor(place, selected) {
  return L.divIcon({
    className: `agri-div-icon ${selected ? "selected" : ""}`,
    html: `<div>${place.icon}</div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  });
}

function farmerIcon() {
  return L.divIcon({
    className: "farmer-div-icon",
    html: "<div>📍</div>",
    iconSize: [42, 42],
    iconAnchor: [21, 21],
  });
}

function distanceKm(a, b) {
  const toRad = (value) => (value * Math.PI) / 180;
  const earth = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return (2 * earth * Math.asin(Math.sqrt(h))).toFixed(1);
}

function RecenterMap({ center, selectedPlace }) {
  const map = useMap();
  if (selectedPlace) {
    map.flyTo(selectedPlace.position, 11, { duration: 0.8 });
  } else {
    map.flyTo(center, 10, { duration: 0.8 });
  }
  return null;
}

export default function LiveMap(){
  const [farmerLocation, setFarmerLocation] = useState(BHOPAL);
  const [locationStatus, setLocationStatus] = useState("Using Bhopal as demo location.");
  const [filter, setFilter] = useState("All");
  const [selectedId, setSelectedId] = useState("m1");

  const filteredPlaces = useMemo(() => {
    return PLACES
      .filter((place) => filter === "All" || place.category === filter)
      .map((place) => ({ ...place, distance: distanceKm(farmerLocation, place.position) }))
      .sort((a, b) => Number(a.distance) - Number(b.distance));
  }, [farmerLocation, filter]);
  const selectedPlace = filteredPlaces.find((place) => place.id === selectedId) || filteredPlaces[0];

  const applyFilter = (nextFilter) => {
    const nextPlaces = PLACES
      .filter((place) => nextFilter === "All" || place.category === nextFilter)
      .map((place) => ({ ...place, distance: distanceKm(farmerLocation, place.position) }))
      .sort((a, b) => Number(a.distance) - Number(b.distance));
    setFilter(nextFilter);
    setSelectedId(nextPlaces[0]?.id || null);
  };

  const captureLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus("Geolocation is not supported in this browser.");
      return;
    }
    setLocationStatus("Capturing farmer location...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = [position.coords.latitude, position.coords.longitude];
        setFarmerLocation(coords);
        setLocationStatus("Farmer location captured. Nearby centers recalculated.");
      },
      () => setLocationStatus("Location permission denied. Showing Bhopal demo network."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return(
    <section className="map-section" data-section="map">
      <div className="map-header">
        <div>
          <span className="map-kicker"><FaLocationArrow /> Live Agri Map</span>
          <h2>Find mandis, soil labs, fertilizer shops, processing units and nurseries near you</h2>
          <p>{locationStatus}</p>
        </div>
        <button className="location-btn" onClick={captureLocation}>
          <FaLocationArrow /> Capture Farmer Location
        </button>
      </div>

      <div className="map-filters">
        {FILTERS.map((item) => (
          <button className={filter === item ? "active" : ""} key={item} onClick={() => applyFilter(item)}>
            {item === "All" ? <FaFilter /> : null}
            {item === "Nursery" ? "Nurseries" : item} ({item === "All" ? PLACES.length : PLACES.filter((place) => place.category === item).length})
          </button>
        ))}
      </div>

      <div className="map-workspace">
        <div className="map-shell">
          <MapContainer center={farmerLocation} zoom={10} scrollWheelZoom className="agri-map">
            <RecenterMap center={farmerLocation} selectedPlace={selectedPlace} />
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={farmerLocation} icon={farmerIcon()}>
              <Popup>
                <strong>Farmer Location</strong>
                <br />
                Current field / farm point
              </Popup>
            </Marker>
            <Circle center={farmerLocation} radius={15000} pathOptions={{ color: "#22c55e", fillColor: "#22c55e", fillOpacity: 0.08 }} />
            {selectedPlace && <Polyline positions={[farmerLocation, selectedPlace.position]} pathOptions={{ color: "#2563eb", weight: 4, dashArray: "8 8" }} />}
            {filteredPlaces.map((place) => (
              <Marker
                position={place.position}
                icon={iconFor(place, place.id === selectedId)}
                key={place.id}
                eventHandlers={{ click: () => setSelectedId(place.id) }}
              >
                <Popup>
                  <strong>{place.name}</strong>
                  <br />
                  {place.category} · {distanceKm(farmerLocation, place.position)} km
                  <br />
                  Contact: {place.contact}
                  <br />
                  Products: {place.tags.join(", ")}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <aside className="place-panel">
          {selectedPlace && (
            <article className="selected-place-card">
              <span>{selectedPlace.icon}</span>
              <div className="place-badge">{selectedPlace.category}</div>
              <h3>{selectedPlace.name}</h3>
              <p>{selectedPlace.description}</p>
              <div className="place-tags">
                {selectedPlace.tags.map((tag) => <small key={tag}>{tag}</small>)}
              </div>
              <div className="place-meta">
                <span><FaStar /> {selectedPlace.rating}</span>
                <span><FaRoute /> {distanceKm(farmerLocation, selectedPlace.position)} km</span>
              </div>
              <button type="button"><FaPhone /> Request callback</button>
            </article>
          )}

          <div className="nearby-list">
            {filteredPlaces.map((place) => (
              <button className={place.id === selectedId ? "active" : ""} key={place.id} onClick={() => setSelectedId(place.id)}>
                <span>{place.icon}</span>
                <div>
                  <strong>{place.name}</strong>
                  <small>{place.category} · {place.distance} km</small>
                </div>
                <em><FaStar /> {place.rating}</em>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
