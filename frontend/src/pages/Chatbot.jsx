import React, { useState, useRef, useEffect } from "react";
import api from "../services/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  Moon,
  Send,
  Sparkles,
  Flower2,
  Trash2,
  Copy,
  Mic,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

export default function Chatbot() {
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text:
        "🌙 Welcome to LUVIA! I'm Luna, your personal wellness companion. Ask me anything about periods, PCOS, nutrition, exercise, or women's health. 💜",
    },
  ]);

  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  const suggestions = [
    "🩸 Why is my period late?",
    "🌸 Tips to reduce cramps",
    "💜 Explain PCOS",
    "🥗 Best foods during periods",
    "🧘 Self-care during periods",
    "💤 Why am I tired on my period?",
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.start();

      recognition.onresult = (event) => {
        setMessage(event.results[0][0].transcript);
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
      };
    } catch (e) {
      console.error("Speech recognition failed:", e);
    }
  };

  const handleSend = async (userMessage) => {
    const textToSend = (userMessage || message).trim();
    if (!textToSend || loading) return;

    if (!userMessage) {
      setMessage("");
    }

    setMessages((prev) => [
      ...prev,
      {
        sender: "user",
        text: textToSend,
      },
    ]);

    setLoading(true);

    try {
      const res = await api.post("/chat", {
        message: textToSend,
      });

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: res.data?.reply || "🌸 I'm here to support you on your wellness journey. How else can I help?",
          fallback: res.data?.fallback || false,
        },
      ]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text:
            "🌸 Sorry... I couldn't connect to the wellness network right now. Please check your internet connection or try asking again.",
          isError: true,
          retryText: textToSend,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = (retryText) => {
    if (retryText) {
      handleSend(retryText);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestion = (text) => {
    setMessage(text);
  };

  const clearChat = () => {
    setMessages([
      {
        sender: "bot",
        text:
          "🌙 Chat cleared! I'm still here whenever you need me. 💜",
      },
    ]);
  };

  const copyMessage = (text) => {
    navigator.clipboard?.writeText(text);
    alert("Copied to clipboard!");
  };

  return (
    <div className="min-h-screen pt-24 px-4 pb-10 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-pink-500/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="backdrop-blur-xl bg-white/10 border border-purple-400/30 rounded-3xl p-6 shadow-2xl mb-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-400 flex items-center justify-center shadow-xl shrink-0">
              <Moon size={34} className="text-white" />
            </div>

            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-pink-300 via-purple-300 to-cyan-300 bg-clip-text text-transparent">
                Luna AI
              </h1>
              <p className="text-gray-300 text-sm mt-0.5">
                Your Personal Women's Wellness Companion 🌸
              </p>
            </div>
          </div>
        </motion.div>

        {/* Suggestions */}
        <div className="flex flex-wrap gap-2.5 mb-6">
          {suggestions.map((item, index) => (
            <button
              key={index}
              onClick={() => handleSuggestion(item)}
              className="px-4 py-2 rounded-full text-xs font-medium bg-white/10 border border-purple-500/30 hover:bg-purple-500/30 transition-colors"
            >
              {item}
            </button>
          ))}
        </div>

        {/* Chat Box */}
        <div className="backdrop-blur-xl bg-white/10 border border-purple-400/30 rounded-3xl shadow-2xl">
          <div className="h-[520px] overflow-y-auto p-4 sm:p-6 space-y-5">
            {messages.map((msg, index) => (
              <AnimatePresence key={index}>
                <motion.div
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${
                    msg.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {msg.sender === "bot" && (
                    <div className="mr-3 mt-1 shrink-0">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center shadow-md">
                        🌙
                      </div>
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-3xl px-5 py-4 shadow-lg ${
                      msg.sender === "user"
                        ? "bg-gradient-to-r from-purple-600 to-pink-500 text-white"
                        : msg.isError
                        ? "bg-rose-500/15 border border-rose-500/30 text-rose-200"
                        : "bg-white/10 border border-white/20 text-gray-100"
                    }`}
                  >
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">
                      {msg.text}
                    </p>

                    {msg.sender === "bot" && !msg.isError && (
                      <button
                        onClick={() => copyMessage(msg.text)}
                        className="mt-3 text-xs flex items-center gap-1 text-cyan-300 hover:text-white transition-colors"
                      >
                        <Copy size={13} />
                        <span>Copy</span>
                      </button>
                    )}

                    {msg.isError && msg.retryText && (
                      <button
                        onClick={() => handleRetry(msg.retryText)}
                        className="mt-3 text-xs inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/40 transition-colors"
                      >
                        <RefreshCw size={12} />
                        <span>Retry</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            ))}

            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center shrink-0">
                  🌙
                </div>

                <div className="bg-white/10 rounded-3xl px-6 py-4 border border-purple-400/20">
                  <div className="flex items-center gap-2 text-pink-300 text-sm">
                    <Flower2 className="w-4 h-4 animate-bounce" />
                    <Flower2
                      className="w-4 h-4 animate-bounce"
                      style={{ animationDelay: ".2s" }}
                    />
                    <Flower2
                      className="w-4 h-4 animate-bounce"
                      style={{ animationDelay: ".4s" }}
                    />
                    <span className="ml-2 font-medium">
                      Luna is gathering moonlight...
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef}></div>
          </div>

          {/* Bottom Input */}
          <div className="border-t border-white/10 p-4 sm:p-5">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={startListening}
                title="Voice Input"
                className="p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-pink-300"
              >
                <Mic size={20} />
              </button>

              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
                placeholder="Ask Luna anything about cycle symptoms, nutrition, comfort..."
                className="flex-1 bg-white/10 border border-purple-400/20 rounded-full px-5 sm:px-6 py-3.5 sm:py-4 outline-none text-white text-sm placeholder-gray-400 focus:border-purple-400/50"
              />

              <button
                onClick={() => handleSend()}
                disabled={loading || !message.trim()}
                title="Send Message"
                className="p-3.5 sm:p-4 rounded-full bg-gradient-to-r from-purple-600 via-pink-500 to-cyan-400 hover:scale-105 transition-transform shadow-xl disabled:opacity-50 disabled:hover:scale-100"
              >
                <Send size={18} />
              </button>

              <button
                onClick={clearChat}
                title="Clear Chat History"
                className="p-3.5 sm:p-4 rounded-full bg-red-500/20 hover:bg-red-500/40 text-red-300 transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>

            <p className="text-center text-xs text-gray-400 mt-4">
              ✨ Luna provides educational wellness guidance and is not a substitute for professional medical diagnosis or prescription.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
