import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaPaperPlane, FaRobot } from "react-icons/fa";
import { api, getApiError } from "../api";

import "../styles/chatbot.css";

export default function ChatBot({ language: uiLanguage = "en" }){
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [chat, setChat] = useState([
    {
      sender: "ai",
      text: uiLanguage === "hi"
        ? "नमस्ते। मैं फसल, मिट्टी, मौसम, मंडी, रोग और प्रोसेसिंग लाभ में मदद कर सकता हूं।"
        : "Namaste. I can help with crop choice, soil reports, weather risk, mandi strategy, disease and processing profit.",
    },
  ]);
  const [suggestions, setSuggestions] = useState([
    uiLanguage === "hi" ? "नाइट्रोजन कैसे बढ़ाएं?" : "How to increase nitrogen?",
    uiLanguage === "hi" ? "गेहूं कब बेचूं?" : "When should I sell wheat?",
    uiLanguage === "hi" ? "टमाटर कैसे प्रोसेस करें?" : "How to process tomato?",
  ]);

  useEffect(() => {
    setSuggestions([
      uiLanguage === "hi" ? "नाइट्रोजन कैसे बढ़ाएं?" : "How to increase nitrogen?",
      uiLanguage === "hi" ? "गेहूं कब बेचूं?" : "When should I sell wheat?",
      uiLanguage === "hi" ? "टमाटर कैसे प्रोसेस करें?" : "How to process tomato?",
    ]);
  }, [uiLanguage]);

  const chatLanguage = useMemo(() => uiLanguage === "hi" || /[\u0900-\u097F]/.test(message) ? "Hindi + English" : "English", [message, uiLanguage]);

  const sendMessage = async () => {
    const cleanMessage = message.trim();
    if(!cleanMessage || loading) return;

    setChat((prev) => [...prev, { sender:"user", text: cleanMessage }]);
    setMessage("");
    setLoading(true);

    try{
      const res = await api.post("/ai-chat", {
        message: cleanMessage,
        language: chatLanguage,
        memory: chat.slice(-6),
      });

      setChat((prev) => [
        ...prev,
        {
          sender:"ai",
          text: res.data.reply,
          provider: res.data.provider,
          intent: res.data.intent,
        },
      ]);
      setSuggestions(res.data.suggestions || suggestions);
    } catch(err){
      setChat((prev) => [
        ...prev,
        {
          sender:"ai",
          text: getApiError(err, "AI server error. Please check Flask backend."),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return(
    <section className="chatbot-section" data-section="assistant">
      <div className="chatbot-container">
        <div className="chatbot-header">
          <div className="chatbot-title">
            <FaRobot />
            <div>
              <h2>{uiLanguage === "hi" ? "AI कृषि सहायक" : "AI Farming Assistant"}</h2>
              <p>{uiLanguage === "hi" ? "संदर्भ समझने वाला द्विभाषी सलाहकार" : "Context-aware bilingual advisory"}</p>
            </div>
          </div>
          <span className="chat-status">online</span>
        </div>

        <div className="prompt-strip">
          {suggestions.map((prompt) => (
            <button key={prompt} onClick={() => setMessage(prompt)}>{prompt}</button>
          ))}
        </div>

        <div className="chatbot-messages">
          <AnimatePresence initial={false}>
            {chat.map((msg,index)=>(
              <motion.div
                key={`${msg.sender}-${index}`}
                className={msg.sender === "user" ? "user-message" : "bot-message"}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                {msg.text}
                {msg.provider && <small>{msg.provider} · {msg.intent || "advisor"}</small>}
              </motion.div>
            ))}
            {loading && (
              <motion.div className="bot-message thinking-message" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <strong>AgriSmart AI is thinking</strong>
                <div className="typing"><span></span><span></span><span></span></div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="chatbot-input">
          <input
            type="text"
            placeholder={uiLanguage === "hi" ? "हिंदी या अंग्रेजी में पूछें..." : "Ask in Hindi or English..."}
            value={message}
            onChange={(e)=> setMessage(e.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") sendMessage();
            }}
          />
          <button onClick={sendMessage} disabled={loading}>
            <FaPaperPlane />
          </button>
        </div>
      </div>
    </section>
  );
}
