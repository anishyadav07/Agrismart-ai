import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FaBookOpen, FaChartLine, FaExternalLinkAlt, FaFilter, FaGraduationCap, FaLeaf, FaRupeeSign, FaShoppingBasket, FaStore } from "react-icons/fa";
import NurseryMap from "./NurseryMap";
import { bhopalSuppliers, priceCatalog, trendingFarmingOptions } from "../data/trendingFarmingData";
import "../styles/trendingFarming.css";

const categories = ["All", "Seeds/Saplings", "Organic Inputs", "Equipment", "Packaging"];

function productCategory(product) {
  const value = product.toLowerCase();
  if (value.includes("sapling") || value.includes("spawn") || value.includes("seed") || value.includes("runner") || value.includes("cutting") || value.includes("fingerling")) return "Seeds/Saplings";
  if (value.includes("compost") || value.includes("fertilizer") || value.includes("cake") || value.includes("solution")) return "Organic Inputs";
  if (value.includes("bag") || value.includes("pouch") || value.includes("packaging")) return "Packaging";
  return "Equipment";
}

export default function TrendingFarming() {
  const [selectedId, setSelectedId] = useState("mushroom");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("nearest");
  const [deliveryOnly, setDeliveryOnly] = useState(false);
  const [minRating, setMinRating] = useState(false);

  const selected = useMemo(
    () => trendingFarmingOptions.find((item) => item.id === selectedId) || trendingFarmingOptions[0],
    [selectedId]
  );

  const relevantPrices = useMemo(() => {
    const productSet = new Set(selected.requiredProducts);
    const items = priceCatalog
      .filter((item) => productSet.has(item.product))
      .filter((item) => category === "All" || productCategory(item.product) === category)
      .filter((item) => !deliveryOnly || item.delivery)
      .filter((item) => !minRating || item.rating >= 4.6);

    return [...items].sort((a, b) => {
      if (sortBy === "price") return a.price - b.price;
      if (sortBy === "rating") return b.rating - a.rating;
      return a.distance - b.distance;
    });
  }, [category, deliveryOnly, minRating, selected.requiredProducts, sortBy]);

  const relevantSuppliers = useMemo(() => {
    const productSet = new Set(selected.requiredProducts);
    return bhopalSuppliers
      .filter((supplier) => supplier.products.some((product) => productSet.has(product)))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [selected.requiredProducts]);

  const learningLinks = selected.resources || [
    { label: "Read Guide", title: `${selected.name} beginner guide`, url: "#", note: "Editable resource link" },
    { label: "Training Link", title: `${selected.name} training checklist`, url: "#", note: "Link to be updated" },
    { label: "Market Guide", title: `${selected.name} buyer and demand guide`, url: "#", note: "Editable resource link" },
    { label: "Setup Guide", title: `${selected.name} setup requirements`, url: "#", note: "Link to be updated" },
  ];

  return (
    <section className="trending-farming-page">
      <div className="tf-hero">
        <div>
          <span className="eyebrow">Trending Farming + Training + Nursery Marketplace</span>
          <h2>Discover, learn and source everything needed for modern farming.</h2>
          <p>Explore high-profit ideas, check demand, estimate profit, watch training modules and compare nearby nursery supplier prices near Bhopal.</p>
        </div>
        <div className="tf-flow">
          {["Trending Farming", "Understand", "Market Demand", "Learning Links", "Required Products", "Price Comparison", "Nursery Map"].map((step) => (
            <span key={step}>{step}</span>
          ))}
        </div>
      </div>

      <div className="tf-card-grid">
        {trendingFarmingOptions.map((option) => (
          <motion.article className={`tf-option-card ${option.id === selected.id ? "active" : ""}`} key={option.id} whileHover={{ y: -6 }}>
            <span className="tf-icon">{option.icon}</span>
            <h3>{option.name}</h3>
            <p>{option.shortDescription}</p>
            <div className="tf-tags">
              <span>{option.investmentLevel} investment</span>
              <span>{option.demandLevel} demand</span>
              <span>{option.difficulty}</span>
            </div>
            <strong>{option.profitPotential}</strong>
            <button onClick={() => setSelectedId(option.id)}>Learn More</button>
          </motion.article>
        ))}
      </div>

      <div className="tf-detail-layout">
        <section className="tf-detail-main">
          <div className="tf-detail-head">
            <span className="tf-icon large">{selected.icon}</span>
            <div>
              <span className="eyebrow">Selected opportunity</span>
              <h2>{selected.name}</h2>
              <p>{selected.about}</p>
            </div>
          </div>

          <div className="tf-info-grid">
            <article>
              <h3>About</h3>
              <p>{selected.about}</p>
            </article>
            <article>
              <h3>Why trending</h3>
              <ul>{selected.whyTrending.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
            <article>
              <h3>Best suitable for</h3>
              <ul>{selected.bestSuitableFor.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
            <article>
              <h3>Requirements</h3>
              <ul>{selected.requirements.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
          </div>
        </section>

        <aside className="tf-demand-card">
          <FaChartLine />
          <span>Market demand</span>
          <h3>{selected.marketDemand.level}</h3>
          <p><strong>Cities:</strong> {selected.marketDemand.cities.join(", ")}</p>
          <p><strong>Buyers:</strong> {selected.marketDemand.buyers.join(", ")}</p>
          <p><strong>Peak season:</strong> {selected.marketDemand.peakSeason}</p>
          <p><strong>Channels:</strong> {selected.marketDemand.channels.join(", ")}</p>
        </aside>
      </div>

      <div className="tf-profit-training-grid">
        <section className="tf-profit-card">
          <div className="section-mini-head">
            <FaRupeeSign />
            <div>
              <span className="eyebrow">Profit estimate</span>
              <h3>Expected economics</h3>
            </div>
          </div>
          <div className="tf-profit-grid">
            {Object.entries(selected.profitEstimate).map(([key, value]) => (
              <span key={key}>{key.replace(/([A-Z])/g, " $1")}<strong>{value}</strong></span>
            ))}
          </div>
        </section>

        <section className="tf-resource-card">
          <div className="section-mini-head">
            <FaGraduationCap />
            <div>
              <span className="eyebrow">Learning resources</span>
              <h3>Guides and credible links</h3>
            </div>
          </div>
          <div className="tf-resource-grid">
            {learningLinks.map((resource) => (
              <article className="tf-resource-module" key={resource.title}>
                <FaBookOpen />
                <h4>{resource.title}</h4>
                <p>{resource.note}</p>
                <a href={resource.url} target={resource.url === "#" ? undefined : "_blank"} rel="noopener noreferrer">
                  <FaExternalLinkAlt /> {resource.label}
                </a>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="tf-products-section">
        <div className="section-mini-head">
          <FaShoppingBasket />
          <div>
            <span className="eyebrow">Required products</span>
            <h3>Products needed for {selected.name}</h3>
          </div>
        </div>
        <div className="tf-required-products">
          {selected.requiredProducts.map((product) => <span key={product}><FaLeaf /> {product}</span>)}
        </div>
      </section>

      <section className="tf-marketplace-section">
        <div className="tf-market-head">
          <div className="section-mini-head">
            <FaStore />
            <div>
              <span className="eyebrow">Nursery / supplier marketplace</span>
              <h3>Price comparison near Bhopal</h3>
            </div>
          </div>
          <div className="tf-filters">
            <label><FaFilter /> Category
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                {categories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label>Sort
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                <option value="nearest">Nearest first</option>
                <option value="price">Price low to high</option>
                <option value="rating">Rating high to low</option>
              </select>
            </label>
            <label className="tf-check"><input type="checkbox" checked={deliveryOnly} onChange={(event) => setDeliveryOnly(event.target.checked)} /> Delivery available</label>
            <label className="tf-check"><input type="checkbox" checked={minRating} onChange={(event) => setMinRating(event.target.checked)} /> Rating 4.6+</label>
          </div>
        </div>

        <div className="tf-price-table">
          <div className="tf-price-row head">
            <span>Product</span><span>Seller / Nursery</span><span>Price</span><span>Unit</span><span>Distance</span><span>Rating</span><span>Delivery</span><span>Action</span>
          </div>
          {relevantPrices.map((item) => (
            <div className="tf-price-row" key={`${item.product}-${item.seller}`}>
              <span>{item.product}</span>
              <span>{item.seller}</span>
              <span>₹{item.price}</span>
              <span>{item.unit}</span>
              <span>{item.distance} km</span>
              <span>★ {item.rating}</span>
              <span>{item.delivery ? "Available" : "Pickup"}</span>
              <button>Contact / Buy</button>
            </div>
          ))}
          {relevantPrices.length === 0 && <p className="tf-empty">No supplier matched these filters. Try All category or disable filters.</p>}
        </div>
      </section>

      <section className="tf-map-section">
        <div className="section-mini-head">
          <FaStore />
          <div>
            <span className="eyebrow">Nearby nursery/supplier map</span>
            <h3>Bhopal supplier discovery</h3>
          </div>
        </div>
        <NurseryMap suppliers={relevantSuppliers.length ? relevantSuppliers : bhopalSuppliers} />
      </section>
    </section>
  );
}
