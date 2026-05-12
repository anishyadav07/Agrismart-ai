import { useState } from "react";
import { motion } from "framer-motion";
import { FaMicrophone, FaMicrophoneSlash } from "react-icons/fa";

import "../styles/voice.css";

export default function VoiceAssistant(){
  const [transcript, setTranscript] = useState("Tap the mic and speak in Hindi or English.");
  const [listening, setListening] = useState(false);

  const startVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setTranscript("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "hi-IN";
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setTranscript("Voice capture failed. Please try again.");
    recognition.onresult = (event) => {
      setTranscript(event.results[0][0].transcript);
    };
    recognition.start();
  };

  return(
    <section className="voice-section">
      <motion.div className="voice-card" whileHover={{ y: -6 }}>
        <button className={`voice-button${listening ? " listening" : ""}`} onClick={startVoice}>
          {listening ? <FaMicrophoneSlash /> : <FaMicrophone />}
        </button>
        <div>
          <span>Voice Assistant</span>
          <h2>{listening ? "Listening..." : "Hindi Voice Intelligence"}</h2>
          <p>{transcript}</p>
        </div>
      </motion.div>
    </section>
  );
}
