import { motion } from "framer-motion";
import "../styles/analytics.css";

export default function AnalyticsCards(){

  const cards = [

    {
      title:"Soil Health",
      value:"82%",
      detail:"Live nutrient score"
    },

    {
      title:"AI Accuracy",
      value:"94%",
      detail:"Model readiness"
    },

    {
      title:"Yield Growth",
      value:"+37%",
      detail:"Projected yield lift"
    },

    {
      title:"Profit Increase",
      value:"+2.4x",
      detail:"Processing upside"
    }

  ];

  return(

    <div className="analytics-grid">

      {cards.map((card,index)=>(

        <motion.div
          className="analytics-card"
          key={index}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: index * 0.08 }}
          whileHover={{ y: -8 }}
        >

          <h3>
            {card.title}
          </h3>

          <h1>
            {card.value}
          </h1>
          <p>{card.detail}</p>

        </motion.div>

      ))}

    </div>
  );
}
