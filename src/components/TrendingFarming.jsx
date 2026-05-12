import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  FaBookOpen,
  FaChartLine,
  FaCheckCircle,
  FaExternalLinkAlt,
  FaFilter,
  FaGraduationCap,
  FaLeaf,
  FaMapMarkerAlt,
  FaRupeeSign,
  FaShoppingBasket,
  FaStore,
} from "react-icons/fa";
import NurseryMap from "./NurseryMap";
import { bhopalSuppliers, priceCatalog } from "../data/trendingFarmingData";
import "../styles/trendingFarming.css";

const categories = ["All", "Seeds/Saplings", "Organic Inputs", "Equipment", "Packaging"];

const copy = {
  en: {
    title: "Trending Farming + Training + Nursery Marketplace",
    subtitle: "AI-powered smart farming career guidance for farmers who want to start high-profit modern agriculture.",
    flow: ["Explore", "Understand", "Market Demand", "Profit", "Compare", "AI Recommendation", "Training", "Suppliers"],
    learn: "Learn More",
    selected: "Selected farming opportunity",
    what: "What is this farming?",
    why: "Why is it trending?",
    suitable: "Best suitable for",
    metrics: "Practical startup metrics",
    roadmap: "Step-by-step beginner roadmap",
    links: "Trusted learning links",
    products: "Required products",
    compare: "Farming comparison table",
    ai: "AI Farming Recommendation",
    should: "Should I Start This Farming?",
    score: "Suitability Score",
    probability: "Success Probability",
    best: "Best Farming Option",
    market: "Market demand",
    suppliers: "Nursery / supplier marketplace",
    map: "Nearby nursery/supplier map",
  },
  hi: {
    title: "ट्रेंडिंग फार्मिंग + ट्रेनिंग + नर्सरी मार्केटप्लेस",
    subtitle: "हाई-प्रॉफिट आधुनिक खेती शुरू करने वाले किसानों के लिए AI आधारित खेती करियर गाइडेंस।",
    flow: ["खोजें", "समझें", "बाजार मांग", "लाभ", "तुलना", "AI सुझाव", "ट्रेनिंग", "सप्लायर"],
    learn: "पूरी गाइड देखें",
    selected: "चुना गया खेती अवसर",
    what: "यह खेती क्या है?",
    why: "यह ट्रेंडिंग क्यों है?",
    suitable: "किसके लिए बेहतर",
    metrics: "व्यावहारिक शुरुआत मेट्रिक्स",
    roadmap: "स्टेप-बाय-स्टेप शुरुआती रोडमैप",
    links: "विश्वसनीय सीखने के लिंक",
    products: "जरूरी उत्पाद",
    compare: "खेती तुलना तालिका",
    ai: "AI खेती सुझाव",
    should: "क्या मुझे यह खेती शुरू करनी चाहिए?",
    score: "उपयुक्तता स्कोर",
    probability: "सफलता संभावना",
    best: "सबसे अच्छा खेती विकल्प",
    market: "बाजार मांग",
    suppliers: "नर्सरी / सप्लायर मार्केटप्लेस",
    map: "नजदीकी नर्सरी/सप्लायर मैप",
  },
};

const farmingOptions = [
  {
    id: "mushroom",
    icon: "🍄",
    name: "Mushroom Farming",
    hi: "मशरूम खेती",
    image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&q=80",
    short: "Indoor high-value crop with fast harvest cycles and low land requirement.",
    hiShort: "कम जमीन में 30-45 दिन की तेज फसल वाला इंडोर हाई-वैल्यू बिजनेस।",
    investment: "₹15k-₹80k",
    profit: "₹12k-₹50k/month",
    water: "Low",
    difficulty: "Medium",
    demand: "High",
    harvest: "30-45 days",
    regions: "MP, UP, Bihar, Punjab, Maharashtra",
    score: 91,
    bestFor: "Small farmers, women SHGs, low-water areas and farmers near towns.",
    about: "Mushroom farming grows oyster or button mushrooms in clean rooms using spawn, straw/compost, humidity and temperature control.",
    why: ["Low land requirement", "Strong hotel and retail demand", "Fast cash cycle", "Can be run from a room or shed"],
    climate: "18-28°C, high humidity, clean shaded room",
    infrastructure: ["Clean room/shed", "Racks", "Humidity control", "Spawn", "Straw/compost", "Packaging table"],
    risk: "Moderate: contamination and humidity mistakes are common.",
    mistakes: ["Using contaminated straw", "Poor room hygiene", "Low humidity", "Late harvesting", "No buyer tie-up before production"],
    buyers: "Hotels, restaurants, supermarkets, weekly markets and vegetable vendors.",
    processing: "Dry mushroom, mushroom pickle, soup mix and packed fresh mushroom.",
    roadmap: [
      ["Room Setup", "Clean a 10x10 ft room, add racks and washable floor.", "₹8k-₹18k", "Do not use damp dirty rooms."],
      ["Raw Materials", "Buy quality spawn, straw/compost and growing bags.", "₹5k-₹15k", "Never buy spawn without source/date."],
      ["Climate Management", "Maintain humidity and ventilation daily.", "₹2k-₹8k", "Avoid direct sun and stagnant air."],
      ["Farming Process", "Pasteurize straw, inoculate spawn and incubate bags.", "₹3k-₹10k", "Use clean hands/tools every time."],
      ["Harvesting", "Harvest before caps flatten too much.", "Low", "Late harvest reduces quality."],
      ["Packaging", "Pack in small pouches and keep cool.", "₹1k-₹5k", "Avoid wet packaging."],
      ["Selling", "Tie up with hotels/vendors before full production.", "Low", "Do not produce first and search buyers later."],
    ],
    resources: [
      ["Learn Farming", "ICAR Directorate of Mushroom Research", "https://dmr.icar.gov.in/"],
      ["Market Guide", "ICAR e-Publications: Mushroom value addition", "https://epubs.icar.org.in/"],
      ["Government Support", "KVK training network", "https://kvk.icar.gov.in/"],
      ["Beginner Handbook", "ICAR farmer resources", "https://icar.org.in/"],
    ],
    products: ["Mushroom spawn", "Compost", "Growing bags", "Humidity meter", "Spray pump", "Packaging material"],
  },
  {
    id: "hydroponics",
    icon: "💧",
    name: "Hydroponics",
    hi: "हाइड्रोपोनिक्स",
    image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=900&q=80",
    short: "Soilless farming for premium leafy greens with very low water use.",
    hiShort: "कम पानी में मिट्टी के बिना प्रीमियम पत्तेदार सब्जियों की खेती।",
    investment: "₹1.5L-₹8L",
    profit: "₹35k-₹2L/month",
    water: "Very Low",
    difficulty: "High",
    demand: "Very High",
    harvest: "25-40 days",
    regions: "Near cities, peri-urban farms, controlled farms",
    score: 82,
    bestFor: "Young entrepreneurs, near-city farmers and greenhouse users.",
    about: "Hydroponics grows crops in nutrient-rich water using channels, pumps and pH/EC monitoring.",
    why: ["Uses 80-90% less water", "Premium urban buyer demand", "Clean pesticide-light produce", "Year-round production"],
    climate: "Controlled shade/net-house; temperature 18-30°C for leafy greens",
    infrastructure: ["NFT/DWC channels", "Water pump", "Nutrient tank", "pH/EC meter", "Net pots", "Shade net"],
    risk: "High: nutrient imbalance, power failure and market mismatch can reduce returns.",
    mistakes: ["Starting too large", "Ignoring pH/EC", "No backup pump/power", "Selling without premium buyers"],
    buyers: "Restaurants, supermarkets, cafes, subscription vegetable boxes.",
    processing: "Ready-to-cook salad packs, herb packs and premium vegetable boxes.",
    roadmap: [
      ["Pilot Setup", "Start with a small 100-200 plant unit.", "₹40k-₹1L", "Do not start with a large unit before demand testing."],
      ["Raw Materials", "Install channels, tank, pump, net pots and nutrients.", "₹60k-₹2L", "Use food-safe channels."],
      ["Climate Management", "Manage shade, airflow, pH and EC daily.", "₹5k-₹20k", "Do not ignore water temperature."],
      ["Farming Process", "Raise seedlings and shift to hydroponic channels.", "₹5k-₹15k", "Avoid weak seedlings."],
      ["Harvesting", "Harvest leafy greens early morning.", "Low", "Overgrown leaves reduce premium quality."],
      ["Packaging", "Use clean clamshells/pouches with date labels.", "₹3k-₹12k", "Avoid heat exposure after harvest."],
      ["Selling", "Sell to cafes, supermarkets and weekly subscriptions.", "Low", "Premium buyers need consistent quality."],
    ],
    resources: [
      ["Learn Farming", "FAO soilless culture guide", "https://www.fao.org/4/a0435e/a0435e00.htm"],
      ["Market Guide", "APEDA horticulture export portal", "https://apeda.gov.in/"],
      ["Government Support", "National Horticulture Board", "https://www.nhb.gov.in/"],
      ["Beginner Handbook", "ICAR e-Publications", "https://epubs.icar.org.in/"],
    ],
    products: ["NFT channels", "Nutrient solution", "Net pots", "pH meter", "Water pump", "Seedling trays"],
  },
  {
    id: "organic",
    icon: "🌿",
    name: "Organic Farming",
    hi: "जैविक खेती",
    image: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=900&q=80",
    short: "Soil-health focused farming with premium direct-market potential.",
    hiShort: "मिट्टी स्वास्थ्य, प्राकृतिक इनपुट और प्रीमियम बाजार वाली खेती।",
    investment: "₹40k-₹1.2L/acre",
    profit: "20-40% premium",
    water: "Medium",
    difficulty: "Medium",
    demand: "High",
    harvest: "Crop dependent",
    regions: "All India, especially near cities",
    score: 86,
    bestFor: "Vegetable farmers, direct sellers and farmers building soil health.",
    about: "Organic farming uses compost, bio-inputs, crop rotation and records to reduce chemical dependency and build premium buyer trust.",
    why: ["Health-conscious consumers", "Premium selling story", "Improves soil carbon", "Lower chemical dependency over time"],
    climate: "Crop-specific; works best with strong soil organic matter and water planning",
    infrastructure: ["Compost unit", "Bio-input storage", "Record book", "Mulch", "Buyer packaging"],
    risk: "Moderate: transition period and certification/market trust take time.",
    mistakes: ["Calling produce organic without records", "Stopping all pest control suddenly", "No buyer channel", "Poor compost quality"],
    buyers: "Organic stores, family subscriptions, restaurants and local premium markets.",
    processing: "Organic flour, pickles, cold-pressed products and branded vegetable boxes.",
    roadmap: [
      ["Land Setup", "Start with one plot and improve organic matter.", "₹10k-₹30k", "Avoid converting entire farm at once."],
      ["Raw Materials", "Prepare compost, neem cake and bio-fertilizers.", "₹15k-₹40k", "Do not use immature compost."],
      ["Crop Planning", "Use crop rotation and trap crops.", "Low", "Avoid same crop repeatedly."],
      ["Farming Process", "Use bio-inputs, mulching and regular scouting.", "₹5k-₹20k", "Do not wait until pest damage is high."],
      ["Harvesting", "Harvest and grade separately from conventional produce.", "Low", "Avoid mixing lots."],
      ["Packaging", "Label farm name, date and pesticide-safe story.", "₹3k-₹12k", "Do not overclaim certification."],
      ["Selling", "Build subscription buyers and local store tie-ups.", "Low", "Trust is the main premium driver."],
    ],
    resources: [
      ["Learn Farming", "NCOF organic farming portal", "https://ncof.dacnet.nic.in/"],
      ["Market Guide", "Jaivik Kheti portal", "https://www.jaivikkheti.in/"],
      ["Government Support", "PGS India organic certification", "https://pgsindia-ncof.gov.in/"],
      ["Beginner Handbook", "ICAR e-Publications", "https://epubs.icar.org.in/"],
    ],
    products: ["Vermicompost", "Neem cake", "Bio pesticide", "Mulch sheet", "Seed trays", "Organic packaging"],
  },
  {
    id: "dragon-fruit",
    icon: "🌵",
    name: "Dragon Fruit Farming",
    hi: "ड्रैगन फ्रूट खेती",
    image: "https://images.unsplash.com/photo-1527325678964-54921661f888?auto=format&fit=crop&w=900&q=80",
    short: "Low-water premium fruit crop with long-term income potential.",
    hiShort: "कम पानी वाला प्रीमियम फल, लंबे समय की आय क्षमता के साथ।",
    investment: "₹3L-₹6L/acre",
    profit: "₹3L-₹5L/year",
    water: "Low",
    difficulty: "Medium",
    demand: "High",
    harvest: "18 months first crop",
    regions: "Gujarat, Maharashtra, Karnataka, MP, Rajasthan",
    score: 78,
    bestFor: "Warm region farmers with drip irrigation and patience for perennial crop.",
    about: "Dragon fruit is a cactus fruit crop grown on poles with drip irrigation, pruning and nutrient management.",
    why: ["Premium fruit demand", "Low water need", "Long productive life", "Processing potential"],
    climate: "Warm, frost-free, well-drained soils; avoid waterlogging",
    infrastructure: ["Cement poles", "Cuttings", "Drip system", "Training rings", "Organic manure"],
    risk: "Medium: high setup cost and delayed first income.",
    mistakes: ["Poor pole spacing", "Waterlogging", "No pruning", "Buying weak cuttings"],
    buyers: "Fruit retailers, juice shops, supermarkets and direct boxes.",
    processing: "Juice, jam, dried slices, pulp and premium gift packs.",
    roadmap: [
      ["Land Setup", "Prepare well-drained beds and cement pole layout.", "₹1.5L-₹3L", "Avoid low waterlogged fields."],
      ["Raw Materials", "Buy healthy cuttings and manure.", "₹50k-₹1L", "Do not buy diseased cuttings."],
      ["Climate Management", "Use drip and avoid standing water.", "₹40k-₹80k", "Overwatering damages cactus roots."],
      ["Farming Process", "Train vines on poles and prune regularly.", "₹20k-₹50k", "Unmanaged canopy reduces fruiting."],
      ["Harvesting", "Harvest when fruit color is fully developed.", "Low", "Early harvest lowers sweetness."],
      ["Packaging", "Use crates and avoid bruising.", "₹5k-₹15k", "Do not pile fruit heavily."],
      ["Selling", "Target city fruit stores and juice buyers.", "Low", "Build buyers before peak harvest."],
    ],
    resources: [
      ["Learn Farming", "National Horticulture Board", "https://www.nhb.gov.in/"],
      ["Market Guide", "APEDA export portal", "https://apeda.gov.in/"],
      ["Government Support", "Agriculture Ministry portal", "https://agriwelfare.gov.in/"],
      ["Beginner Handbook", "ICAR e-Publications", "https://epubs.icar.org.in/"],
    ],
    products: ["Dragon fruit cuttings", "Cement poles", "Drip irrigation kit", "Organic fertilizer", "Plant ties", "Pruning tools"],
  },
  {
    id: "bee-keeping",
    icon: "🐝",
    name: "Bee Keeping",
    hi: "मधुमक्खी पालन",
    image: "https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=900&q=80",
    short: "Honey business with low land need and pollination benefits.",
    hiShort: "कम जमीन में शहद बिजनेस और फसल परागण का अतिरिक्त लाभ।",
    investment: "₹30k-₹80k",
    profit: "₹8k-₹25k/month",
    water: "Very Low",
    difficulty: "Medium",
    demand: "High",
    harvest: "Seasonal cycles",
    regions: "All India, best near flowering crops/orchards",
    score: 84,
    bestFor: "Small farmers, orchard owners and farmers in low-water zones.",
    about: "Bee keeping manages bee colonies in boxes for honey, wax and pollination services.",
    why: ["Works with existing farms", "Honey demand rising", "Improves pollination", "Low water and land need"],
    climate: "Flowering areas with pesticide-safe surroundings",
    infrastructure: ["Bee boxes", "Colonies", "Protective suit", "Smoker", "Extractor", "Bottles"],
    risk: "Medium: colony loss, pesticide exposure and poor handling.",
    mistakes: ["Keeping boxes near pesticide spray", "No protective gear", "Poor seasonal migration", "Unhygienic bottling"],
    buyers: "Ayurveda stores, organic shops, retail buyers and online customers.",
    processing: "Bottled honey, beeswax candles, pollen and propolis products.",
    roadmap: [
      ["Site Setup", "Choose flowering area away from pesticide drift.", "Low", "Avoid high spray zones."],
      ["Raw Materials", "Buy bee boxes, colonies and protective kit.", "₹30k-₹70k", "Buy from trained supplier only."],
      ["Climate Management", "Provide shade, water and seasonal migration if needed.", "Low", "Heat stress weakens colonies."],
      ["Farming Process", "Inspect colonies and manage queen/frames.", "₹2k-₹8k", "Do not disturb boxes too often."],
      ["Harvesting", "Extract mature honey hygienically.", "₹5k-₹15k", "Do not harvest unripe honey."],
      ["Packaging", "Bottle, label and seal properly.", "₹3k-₹10k", "Poor packaging reduces trust."],
      ["Selling", "Sell branded honey and pollination service.", "Low", "Trust and purity matter most."],
    ],
    resources: [
      ["Learn Farming", "National Bee Board", "https://nbb.gov.in/"],
      ["Market Guide", "NABARD beekeeping support", "https://www.nabard.org/"],
      ["Government Support", "Agriculture Ministry portal", "https://agriwelfare.gov.in/"],
      ["Beginner Handbook", "KVK training network", "https://kvk.icar.gov.in/"],
    ],
    products: ["Bee box", "Bee colony", "Protective suit", "Smoker", "Honey extractor", "Glass bottles"],
  },
  {
    id: "fish",
    icon: "🐟",
    name: "Fish Farming",
    hi: "मछली पालन",
    image: "https://images.unsplash.com/photo-1524704796725-9fc3044a58b2?auto=format&fit=crop&w=900&q=80",
    short: "Pond or tank-based protein business with steady local demand.",
    hiShort: "तालाब या टैंक आधारित प्रोटीन बिजनेस जिसकी स्थानीय मांग स्थिर रहती है।",
    investment: "₹1L-₹5L",
    profit: "₹1L-₹3L/pond",
    water: "High",
    difficulty: "Medium",
    demand: "High",
    harvest: "6-10 months",
    regions: "MP, Chhattisgarh, Bengal, Odisha, Bihar, UP",
    score: 76,
    bestFor: "Farmers with pond/water access and local fish markets.",
    about: "Fish farming raises fingerlings in ponds or tanks with feed, water quality and disease management.",
    why: ["Stable protein demand", "Government scheme support", "Can integrate with ducks/vegetables", "Repeat production cycles"],
    climate: "Water availability, oxygen management and species-specific temperature",
    infrastructure: ["Pond/tank", "Fingerlings", "Feed", "Aerator", "Water testing kit", "Net"],
    risk: "Medium: oxygen drop, disease and feed cost affect profit.",
    mistakes: ["Overstocking pond", "Ignoring water quality", "Poor feed schedule", "No market size planning"],
    buyers: "Fish markets, hotels, local vendors and direct consumers.",
    processing: "Cleaned fish packs, dried fish and ready-to-cook cuts.",
    roadmap: [
      ["Pond Setup", "Clean pond, lime and prepare water.", "₹20k-₹80k", "Do not stock before pond preparation."],
      ["Raw Materials", "Buy healthy fingerlings and feed.", "₹40k-₹1.5L", "Avoid mixed unknown fingerlings."],
      ["Water Management", "Check oxygen, pH and water color.", "₹5k-₹25k", "Low oxygen can kill fish quickly."],
      ["Farming Process", "Feed regularly and monitor growth.", "Monthly", "Overfeeding wastes money."],
      ["Harvesting", "Harvest by market size and demand.", "Low", "Do not harvest all without buyer planning."],
      ["Packaging", "Use ice and clean crates.", "₹5k-₹20k", "Fish spoils quickly without cold chain."],
      ["Selling", "Sell to fish market/hotels early morning.", "Low", "Freshness drives price."],
    ],
    resources: [
      ["Learn Farming", "National Fisheries Development Board", "https://nfdb.gov.in/"],
      ["Market Guide", "Department of Fisheries", "https://dof.gov.in/"],
      ["Government Support", "PM Matsya Sampada Yojana", "https://pmmsy.dof.gov.in/"],
      ["Beginner Handbook", "ICAR-CIFE", "https://www.cife.edu.in/"],
    ],
    products: ["Fish fingerlings", "Fish feed", "Aerator", "Water test kit", "Fishing net", "Pond lime"],
  },
  {
    id: "medicinal",
    icon: "🌱",
    name: "Medicinal Plants",
    hi: "औषधीय पौधे",
    image: "https://images.unsplash.com/photo-1515150144380-bca9f1650ed9?auto=format&fit=crop&w=900&q=80",
    short: "Herbal crops for Ayurveda, nutraceutical and contract buyers.",
    hiShort: "आयुर्वेद, हर्बल और कॉन्ट्रैक्ट खरीदारों के लिए औषधीय फसलें।",
    investment: "₹50k-₹1.5L/acre",
    profit: "₹1L-₹3L/acre",
    water: "Low-Medium",
    difficulty: "Medium",
    demand: "High",
    harvest: "4-12 months",
    regions: "MP, Rajasthan, UP, Uttarakhand, Maharashtra",
    score: 81,
    bestFor: "Dryland farmers and growers with buyer contracts.",
    about: "Medicinal plant farming includes ashwagandha, tulsi, aloe and aromatic crops for herbal processors.",
    why: ["Ayurveda demand", "Dryland crop options", "Storage-friendly produce", "Contract farming potential"],
    climate: "Crop specific; many medicinal crops tolerate dry conditions",
    infrastructure: ["Quality seeds", "Drying area", "Organic inputs", "Storage bags", "Buyer contract"],
    risk: "Medium: market linkage and crop authenticity are critical.",
    mistakes: ["Growing without buyer contract", "Wrong variety", "Poor drying", "Mixing grades"],
    buyers: "Ayurveda companies, herbal traders, processors and nurseries.",
    processing: "Dry roots/leaves, powders, extracts and herbal packs.",
    roadmap: [
      ["Crop Selection", "Choose crop based on region and buyer demand.", "Low", "Do not grow rare crops without buyer."],
      ["Raw Materials", "Buy verified seed/planting material.", "₹15k-₹50k", "Wrong variety reduces price."],
      ["Climate Management", "Use crop-specific spacing and water schedule.", "₹5k-₹20k", "Avoid waterlogging."],
      ["Farming Process", "Follow organic/low-residue practices.", "Monthly", "Chemical residues can block buyers."],
      ["Harvesting", "Harvest plant part at correct maturity.", "Low", "Wrong timing lowers active content."],
      ["Packaging", "Dry, grade and pack in clean bags.", "₹3k-₹12k", "Moisture causes fungus."],
      ["Selling", "Sell through contract/FPO/herbal mandi.", "Low", "Keep quality records."],
    ],
    resources: [
      ["Learn Farming", "National Medicinal Plants Board", "https://nmpb.nic.in/"],
      ["Market Guide", "Ministry of AYUSH", "https://ayush.gov.in/"],
      ["Government Support", "NMPB schemes", "https://nmpb.nic.in/schemes"],
      ["Beginner Handbook", "ICAR e-Publications", "https://epubs.icar.org.in/"],
    ],
    products: ["Ashwagandha seeds", "Tulsi seedlings", "Organic fertilizer", "Drying nets", "Storage bags"],
  },
  {
    id: "saffron",
    icon: "🌸",
    name: "Saffron Farming",
    hi: "केसर खेती",
    image: "https://images.unsplash.com/photo-1601913653921-82118cd95b7c?auto=format&fit=crop&w=900&q=80",
    short: "Premium spice crop suited to specific cool, dry conditions or controlled trials.",
    hiShort: "ठंडे-सूखे क्षेत्र या नियंत्रित ट्रायल के लिए प्रीमियम मसाला फसल।",
    investment: "₹2L-₹6L/acre",
    profit: "High but region-dependent",
    water: "Low",
    difficulty: "High",
    demand: "Very High",
    harvest: "5-7 months",
    regions: "Kashmir, high-altitude/cool dry regions, controlled pilot units",
    score: 62,
    bestFor: "Farmers in suitable cool dry areas or entrepreneurs doing controlled pilot trials.",
    about: "Saffron is a premium spice from Crocus sativus flowers. It needs very specific climate and careful harvesting.",
    why: ["Very high market value", "Export/premium demand", "Small quantity high value", "Protected cultivation experiments increasing"],
    climate: "Cool winters, dry autumn, well-drained soil; not suitable everywhere",
    infrastructure: ["Corms", "Raised beds", "Drying setup", "Storage jars", "Quality testing"],
    risk: "High: climate mismatch and fake planting material can cause failure.",
    mistakes: ["Starting outside suitable climate without trial", "Buying fake corms", "Poor drying", "No quality testing"],
    buyers: "Spice traders, premium retail, ayurvedic brands and export buyers.",
    processing: "Dried saffron strands, branded spice packs and value-added blends.",
    roadmap: [
      ["Suitability Check", "Confirm climate or start tiny controlled pilot.", "Low", "Do not invest large outside suitable areas."],
      ["Raw Materials", "Buy verified saffron corms.", "₹1L-₹4L", "Fake corms are a major risk."],
      ["Climate Management", "Ensure drainage and dry harvest period.", "₹20k-₹80k", "Waterlogging destroys corms."],
      ["Farming Process", "Plant corms at correct spacing and depth.", "₹20k-₹60k", "Wrong depth reduces flowering."],
      ["Harvesting", "Pick flowers early and separate stigmas carefully.", "Labor", "Delay reduces quality."],
      ["Packaging", "Dry and store airtight.", "₹5k-₹20k", "Moisture damages saffron."],
      ["Selling", "Sell tested quality through spice buyers.", "Low", "Authenticity drives price."],
    ],
    resources: [
      ["Learn Farming", "ICAR e-Publications", "https://epubs.icar.org.in/"],
      ["Market Guide", "APEDA spice/export information", "https://apeda.gov.in/"],
      ["Government Support", "National Horticulture Board", "https://www.nhb.gov.in/"],
      ["Beginner Handbook", "Resource link will be updated.", "#"],
    ],
    products: ["Saffron corms", "Organic fertilizer", "Raised bed tools", "Drying trays", "Glass jars"],
  },
  {
    id: "vertical",
    icon: "🏢",
    name: "Vertical Farming",
    hi: "वर्टिकल फार्मिंग",
    image: "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=900&q=80",
    short: "Layered controlled farming for compact spaces and premium crops.",
    hiShort: "कम जगह में लेयर वाली नियंत्रित खेती और प्रीमियम फसल उत्पादन।",
    investment: "₹5L-₹25L",
    profit: "₹40k-₹1.5L/month",
    water: "Low",
    difficulty: "High",
    demand: "Medium-High",
    harvest: "25-45 days",
    regions: "Urban/peri-urban markets",
    score: 74,
    bestFor: "Urban growers and high-skill entrepreneurs with premium buyers.",
    about: "Vertical farming stacks crop layers indoors or in protected units using lights, irrigation and climate control.",
    why: ["Space efficient", "Year-round production", "Premium clean produce", "Urban supply chain fit"],
    climate: "Controlled environment with stable light, airflow and nutrient system",
    infrastructure: ["Racks", "LED lights", "Irrigation system", "Climate sensors", "Nutrient solution"],
    risk: "High: capital cost, electricity and buyer consistency matter.",
    mistakes: ["Overbuilding before sales", "Ignoring power backup", "Poor airflow", "Wrong crop selection"],
    buyers: "Cafes, supermarkets, premium stores and subscription boxes.",
    processing: "Salad packs, microgreens boxes and herb kits.",
    roadmap: [
      ["Pilot Setup", "Build a small rack system first.", "₹80k-₹2L", "Avoid full-scale without market proof."],
      ["Raw Materials", "Buy racks, lights, trays and irrigation.", "₹2L-₹8L", "Use washable food-safe material."],
      ["Climate Management", "Control light, humidity and airflow.", "Monthly power", "Poor airflow causes disease."],
      ["Farming Process", "Grow leafy greens/microgreens in cycles.", "₹10k-₹40k", "Do not mix many crops at first."],
      ["Harvesting", "Harvest on order schedule.", "Low", "Unsold greens lose value fast."],
      ["Packaging", "Pack as premium clean produce.", "₹5k-₹25k", "Branding matters."],
      ["Selling", "Use subscription and restaurant channels.", "Low", "Consistency is key."],
    ],
    resources: [
      ["Learn Farming", "FAO soilless culture guide", "https://www.fao.org/4/a0435e/a0435e00.htm"],
      ["Market Guide", "National Horticulture Board", "https://www.nhb.gov.in/"],
      ["Government Support", "NABARD", "https://www.nabard.org/"],
      ["Beginner Handbook", "ICAR e-Publications", "https://epubs.icar.org.in/"],
    ],
    products: ["Vertical racks", "LED grow lights", "Nutrient solution", "Irrigation pump", "Seedling trays"],
  },
];

function productCategory(product) {
  const value = product.toLowerCase();
  if (value.includes("sapling") || value.includes("spawn") || value.includes("seed") || value.includes("runner") || value.includes("cutting") || value.includes("fingerling") || value.includes("corm")) return "Seeds/Saplings";
  if (value.includes("compost") || value.includes("fertilizer") || value.includes("cake") || value.includes("solution")) return "Organic Inputs";
  if (value.includes("bag") || value.includes("pouch") || value.includes("packaging") || value.includes("jar")) return "Packaging";
  return "Equipment";
}

function calculateSuitability(option, profile) {
  let score = option.score;
  const budgetFit = profile.budget === "High" || option.investment.includes("₹15k") || option.investment.includes("₹30k") || option.investment.includes("₹40k");
  if (profile.water === "Low" && option.water.toLowerCase().includes("high")) score -= 16;
  if (profile.water === "Low" && option.water.toLowerCase().includes("low")) score += 8;
  if (profile.farmSize === "Small" && ["mushroom", "bee-keeping", "hydroponics", "vertical"].includes(option.id)) score += 8;
  if (profile.region.toLowerCase().includes("bhopal") && ["mushroom", "organic", "dragon-fruit", "bee-keeping"].includes(option.id)) score += 4;
  if (!budgetFit && profile.budget === "Low") score -= 14;
  score = Math.max(45, Math.min(96, score));
  return {
    score,
    probability: score >= 85 ? "High" : score >= 70 ? "Medium-High" : "Pilot first",
    reason: score >= 85
      ? `${option.name} fits your land/water profile and has reachable market demand.`
      : `${option.name} can work, but start with a pilot and validate buyers before scaling.`,
  };
}

export default function TrendingFarming({ language = "en" }) {
  const t = copy[language] || copy.en;
  const isHindi = language === "hi";
  const [selectedId, setSelectedId] = useState("mushroom");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("nearest");
  const [deliveryOnly, setDeliveryOnly] = useState(false);
  const [minRating, setMinRating] = useState(false);
  const [profile, setProfile] = useState({ budget: "Medium", region: "Bhopal", water: "Low", farmSize: "Small" });
  const [analysis, setAnalysis] = useState(null);

  const selected = useMemo(() => farmingOptions.find((item) => item.id === selectedId) || farmingOptions[0], [selectedId]);
  const bestOption = useMemo(() => {
    return [...farmingOptions]
      .map((item) => ({ item, fit: calculateSuitability(item, profile).score }))
      .sort((a, b) => b.fit - a.fit)[0];
  }, [profile]);

  const relevantPrices = useMemo(() => {
    const productSet = new Set(selected.products);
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
  }, [category, deliveryOnly, minRating, selected.products, sortBy]);

  const relevantSuppliers = useMemo(() => {
    const productSet = new Set(selected.products);
    return bhopalSuppliers
      .filter((supplier) => supplier.products.some((product) => productSet.has(product)))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [selected.products]);

  const analyze = () => setAnalysis(calculateSuitability(selected, profile));

  return (
    <section className="trending-farming-page">
      <div className="tf-hero">
        <div>
          <span className="eyebrow">{t.title}</span>
          <h2>{isHindi ? "आधुनिक खेती सीखें, तुलना करें और सही अवसर चुनें।" : "Learn, compare and start the right modern farming opportunity."}</h2>
          <p>{t.subtitle}</p>
        </div>
        <div className="tf-flow">
          {t.flow.map((step) => <span key={step}>{step}</span>)}
        </div>
      </div>

      <div className="tf-card-grid">
        {farmingOptions.map((option) => (
          <motion.article className={`tf-option-card premium ${option.id === selected.id ? "active" : ""}`} key={option.id} whileHover={{ y: -6 }} onClick={() => setSelectedId(option.id)}>
            <div className="tf-card-image" style={{ backgroundImage: `linear-gradient(180deg, rgba(7, 36, 23, .08), rgba(7, 36, 23, .55)), url(${option.image})` }}>
              <span className="tf-icon">{option.icon}</span>
              <strong>{option.score}%</strong>
            </div>
            <h3>{isHindi ? option.hi : option.name}</h3>
            <p>{isHindi ? option.hiShort : option.short}</p>
            <div className="tf-tags">
              <span>{option.investment}</span>
              <span>{option.demand} demand</span>
              <span>{option.water} water</span>
              <span>{option.harvest}</span>
            </div>
            <strong>{option.profit}</strong>
            <button type="button">{t.learn}</button>
          </motion.article>
        ))}
      </div>

      <div className="tf-detail-layout">
        <section className="tf-detail-main">
          <div className="tf-detail-head">
            <span className="tf-icon large">{selected.icon}</span>
            <div>
              <span className="eyebrow">{t.selected}</span>
              <h2>{isHindi ? selected.hi : selected.name}</h2>
              <p>{isHindi ? selected.hiShort : selected.about}</p>
            </div>
          </div>

          <div className="tf-info-grid guide">
            <article><h3>{t.what}</h3><p>{selected.about}</p></article>
            <article><h3>{t.why}</h3><ul>{selected.why.map((item) => <li key={item}>{item}</li>)}</ul></article>
            <article><h3>{t.suitable}</h3><p>{selected.bestFor}</p></article>
            <article><h3>Climate suitability</h3><p>{selected.climate}</p></article>
            <article><h3>Infrastructure needed</h3><ul>{selected.infrastructure.map((item) => <li key={item}>{item}</li>)}</ul></article>
            <article><h3>Risk level</h3><p>{selected.risk}</p></article>
            <article><h3>Buyer demand</h3><p>{selected.buyers}</p></article>
            <article><h3>Processing opportunities</h3><p>{selected.processing}</p></article>
            <article><h3>Common mistakes</h3><ul>{selected.mistakes.map((item) => <li key={item}>{item}</li>)}</ul></article>
          </div>
        </section>

        <aside className="tf-demand-card">
          <FaChartLine />
          <span>{t.market}</span>
          <h3>{selected.demand}</h3>
          <p><strong>Best regions:</strong> {selected.regions}</p>
          <p><strong>Expected profit:</strong> {selected.profit}</p>
          <p><strong>Harvest time:</strong> {selected.harvest}</p>
          <p><strong>Best for:</strong> {selected.bestFor}</p>
        </aside>
      </div>

      <section className="tf-roadmap-section">
        <div className="section-mini-head">
          <FaGraduationCap />
          <div>
            <span className="eyebrow">{t.roadmap}</span>
            <h3>{isHindi ? "किसान को शुरू करने लायक साफ रोडमैप" : "A clear roadmap a farmer can actually start with"}</h3>
          </div>
        </div>
        <div className="tf-roadmap-grid">
          {selected.roadmap.map(([step, detail, cost, avoid], index) => (
            <motion.article className="tf-roadmap-card" key={step} whileHover={{ y: -5 }}>
              <span>Step {index + 1}</span>
              <h4>{step}</h4>
              <p>{detail}</p>
              <strong>Cost: {cost}</strong>
              <small>Mistake to avoid: {avoid}</small>
            </motion.article>
          ))}
        </div>
      </section>

      <div className="tf-profit-training-grid">
        <section className="tf-profit-card">
          <div className="section-mini-head">
            <FaRupeeSign />
            <div><span className="eyebrow">{t.metrics}</span><h3>{isHindi ? "लाभ और शुरुआत की जानकारी" : "Startup economics"}</h3></div>
          </div>
          <div className="tf-profit-grid">
            {[
              ["Investment", selected.investment],
              ["Expected Profit", selected.profit],
              ["Water Need", selected.water],
              ["Difficulty", selected.difficulty],
              ["Demand", selected.demand],
              ["Harvest Time", selected.harvest],
              ["Suitability", `${selected.score}%`],
              ["Best Regions", selected.regions],
            ].map(([key, value]) => <span key={key}>{key}<strong>{value}</strong></span>)}
          </div>
        </section>

        <section className="tf-resource-card">
          <div className="section-mini-head">
            <FaBookOpen />
            <div><span className="eyebrow">{t.links}</span><h3>{isHindi ? "आधिकारिक और विश्वसनीय स्रोत" : "Official and credible resources"}</h3></div>
          </div>
          <div className="tf-resource-grid">
            {selected.resources.map(([label, title, url]) => (
              <article className="tf-resource-module" key={`${selected.id}-${label}`}>
                <FaBookOpen />
                <h4>{title}</h4>
                <p>{url === "#" ? "Resource link will be updated." : "Opens a trusted external learning/support source."}</p>
                <a href={url} target={url === "#" ? undefined : "_blank"} rel="noopener noreferrer">
                  <FaExternalLinkAlt /> {label}
                </a>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="tf-ai-panel">
        <div>
          <span className="eyebrow">{t.ai}</span>
          <h3>{t.should}</h3>
          <p>{isHindi ? "बजट, क्षेत्र, पानी और खेत के आकार के आधार पर सरल AI-स्टाइल विश्लेषण।" : "A simple AI-style analysis based on budget, region, water and farm size."}</p>
        </div>
        <div className="tf-ai-inputs">
          <label>Budget<select value={profile.budget} onChange={(e) => setProfile({ ...profile, budget: e.target.value })}>{["Low", "Medium", "High"].map((v) => <option key={v}>{v}</option>)}</select></label>
          <label>Region<input value={profile.region} onChange={(e) => setProfile({ ...profile, region: e.target.value })} /></label>
          <label>Water<select value={profile.water} onChange={(e) => setProfile({ ...profile, water: e.target.value })}>{["Low", "Medium", "High"].map((v) => <option key={v}>{v}</option>)}</select></label>
          <label>Farm size<select value={profile.farmSize} onChange={(e) => setProfile({ ...profile, farmSize: e.target.value })}>{["Small", "Medium", "Large"].map((v) => <option key={v}>{v}</option>)}</select></label>
          <button onClick={analyze}><FaCheckCircle /> {t.should}</button>
        </div>
        <div className="tf-ai-result">
          <span>{t.best}: <strong>{isHindi ? bestOption.item.hi : bestOption.item.name}</strong></span>
          <span>{t.score}: <strong>{analysis ? analysis.score : bestOption.fit}%</strong></span>
          <span>{t.probability}: <strong>{analysis ? analysis.probability : "Run analysis"}</strong></span>
          <p>{analysis ? analysis.reason : "Click the button to generate a suitability recommendation for the selected farming option."}</p>
        </div>
      </section>

      <section className="tf-products-section">
        <div className="section-mini-head">
          <FaShoppingBasket />
          <div><span className="eyebrow">{t.products}</span><h3>Products needed for {isHindi ? selected.hi : selected.name}</h3></div>
        </div>
        <div className="tf-required-products">
          {selected.products.map((product) => <span key={product}><FaLeaf /> {product}</span>)}
        </div>
      </section>

      <section className="tf-comparison-section">
        <div className="section-mini-head">
          <FaChartLine />
          <div><span className="eyebrow">{t.compare}</span><h3>{isHindi ? "जल्दी निर्णय लेने के लिए तुलना" : "Compare opportunities before choosing"}</h3></div>
        </div>
        <div className="tf-compare-table">
          <div className="tf-compare-row head"><span>Farming</span><span>Investment</span><span>Profit</span><span>Water</span><span>Difficulty</span><span>Demand</span></div>
          {farmingOptions.map((item) => (
            <div className="tf-compare-row" key={item.id}>
              <span>{item.icon} {isHindi ? item.hi : item.name}</span><span>{item.investment}</span><span>{item.profit}</span><span>{item.water}</span><span>{item.difficulty}</span><span>{item.demand}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="tf-marketplace-section">
        <div className="tf-market-head">
          <div className="section-mini-head">
            <FaStore />
            <div><span className="eyebrow">{t.suppliers}</span><h3>{isHindi ? "भोपाल के पास कीमत तुलना" : "Price comparison near Bhopal"}</h3></div>
          </div>
          <div className="tf-filters">
            <label><FaFilter /> Category<select value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Sort<select value={sortBy} onChange={(e) => setSortBy(e.target.value)}><option value="nearest">Nearest first</option><option value="price">Price low to high</option><option value="rating">Rating high to low</option></select></label>
            <label className="tf-check"><input type="checkbox" checked={deliveryOnly} onChange={(e) => setDeliveryOnly(e.target.checked)} /> Delivery</label>
            <label className="tf-check"><input type="checkbox" checked={minRating} onChange={(e) => setMinRating(e.target.checked)} /> Rating 4.6+</label>
          </div>
        </div>
        <div className="tf-price-table">
          <div className="tf-price-row head"><span>Product</span><span>Seller / Nursery</span><span>Price</span><span>Unit</span><span>Distance</span><span>Rating</span><span>Delivery</span><span>Action</span></div>
          {relevantPrices.map((item) => (
            <div className="tf-price-row" key={`${item.product}-${item.seller}`}>
              <span>{item.product}</span><span>{item.seller}</span><span>₹{item.price}</span><span>{item.unit}</span><span>{item.distance} km</span><span>★ {item.rating}</span><span>{item.delivery ? "Available" : "Pickup"}</span><button>Contact / Buy</button>
            </div>
          ))}
          {relevantPrices.length === 0 && <p className="tf-empty">No supplier matched these filters. Try All category or disable filters.</p>}
        </div>
      </section>

      <section className="tf-map-section">
        <div className="section-mini-head">
          <FaMapMarkerAlt />
          <div><span className="eyebrow">{t.map}</span><h3>{isHindi ? "सप्लायर खोज और दूरी" : "Supplier discovery and distance"}</h3></div>
        </div>
        <NurseryMap suppliers={relevantSuppliers.length ? relevantSuppliers : bhopalSuppliers} />
      </section>
    </section>
  );
}
