import {
  FaStar,
  FaShoppingCart,
} from "react-icons/fa";

export default function Marketplace() {

  const products = [

    {
      name: "DAP Fertilizer",
      price: "₹1200",
      rating: "4.8",
      tag: "AI Recommended",
    },

    {
      name: "Organic Compost",
      price: "₹850",
      rating: "4.7",
      tag: "Best Seller",
    },

    {
      name: "Premium Wheat Seeds",
      price: "₹650",
      rating: "4.9",
      tag: "Top Rated",
    },

    {
      name: "Smart Irrigation Kit",
      price: "₹3200",
      rating: "4.6",
      tag: "Smart Farming",
    },

  ];

  return (

    <section className="marketplace-section">

      <div className="marketplace-header">

        <h2>
          AI Farming Marketplace
        </h2>

        <p>
          Discover fertilizers, seeds,
          smart tools and AI-recommended
          agricultural products.
        </p>

      </div>

      <div className="marketplace-grid">

        {products.map((product, index) => (

          <div
            className="product-card"
            key={index}
          >

            <div className="product-badge">
              {product.tag}
            </div>

            <h3>
              {product.name}
            </h3>

            <div className="product-rating">

              <FaStar />

              <span>
                {product.rating}
              </span>

            </div>

            <div className="product-price">
              {product.price}
            </div>

            <button>

              <FaShoppingCart />

              Add to Cart

            </button>

          </div>

        ))}

      </div>

    </section>
  );
}
