import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Mic, Send, Square, X } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Constants                                                                 */
/* -------------------------------------------------------------------------- */

const QUICK_ACTIONS = [
  "Find parking near me",
  "Book a slot",
  "My bookings",
  "Parking prices",
];

const GREETING = {
  id: "welcome",
  role: "bot", // "bot" | "user"
  text: "Hi, I'm Parky! Tell me where you're headed and for how long, and I'll help you find and book a parking spot.",
};

/* -------------------------------------------------------------------------- */
/*  Small UI pieces                                                           */
/* -------------------------------------------------------------------------- */

function BotAvatar({ size = "sm" }) {
  const box = size === "lg" ? "h-10 w-10" : "h-7 w-7";
  const icon = size === "lg" ? 22 : 16;
  return (
    <div
      className={`${box} shrink-0 rounded-full bg-yellow-500 text-gray-900 flex items-center justify-center`}
    >
      <Bot size={icon} />
    </div>
  );
}

function TypingDots() {
  return (
    <div className="flex items-end gap-2">
      <BotAvatar />
      <div
        className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-gray-100 dark:bg-gray-700 px-4 py-3"
        aria-label="Parky is typing"
      >
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-2 w-2 rounded-full bg-gray-400 dark:bg-gray-300"
            animate={{ y: [0, -4, 0] }}
            transition={{
              duration: 0.7,
              repeat: Infinity,
              delay: i * 0.15,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
    </div>
  );
}

function MessageBubble({ message }) {
  const isUser = message.role === "user";

  // TODO: later, render rich messages here (parking slot cards,
  // "Book now" / "Pay" buttons, Razorpay link, etc.) based on message.type

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`flex items-end gap-2 ${isUser ? "justify-end" : "justify-start"}`}
    >
      {!isUser && <BotAvatar />}
      <div
        className={`max-w-[80%] whitespace-pre-wrap break-words px-4 py-2.5 text-sm leading-relaxed rounded-2xl ${
          isUser
            ? "bg-yellow-500 text-gray-900 rounded-br-md"
            : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-bl-md"
        }`}
      >
        {message.text}
      </div>
    </motion.div>
  );
}

function ParkyChatbot() {
  // console.log("Chatbot is rendered");
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false); // Parky is "thinking"
  const [isListening, setIsListening] = useState(false); // mic is recording

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  /* ----------------------------- UI behaviour ----------------------------- */

  // Keep the newest message in view
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, isOpen]);

  // Focus the input after the window opens
  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => inputRef.current?.focus(), 250);
    return () => clearTimeout(t);
  }, [isOpen]);

  // Close with the Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  /* ------------------------------ Functions ------------------------------- */

  const addMessage = (role, text) => {
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-${prev.length}`, role, text },
    ]);
  };

  // TODO: Call your backend / Ollama LLM here and return Parky's reply text.
  // Example idea: POST the user's text (+ chat history) to your Spring Boot
  // API, let the AI call the nearby-parkings API, and return the reply.
  const getBotReply = async (userText) => {
    // TODO: remove this fake delay + placeholder reply
    await new Promise((resolve) => setTimeout(resolve, 1200));
    return "TODO: connect Parky to your AI backend.";
  };

  const handleSendMessage = async (text = input) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    addMessage("user", trimmed);
    setInput("");
    setIsTyping(true);

    try {
      const reply = await getBotReply(trimmed);
      addMessage("bot", reply);
    } catch (error) {
      // TODO: better error handling / retry option
      addMessage("bot", "Sorry, something went wrong. Please try again.");
    } finally {
      setIsTyping(false);
    }
  };

  // TODO: Start speech recognition and put the recognised text into `input`
  const startListening = () => {
    // TODO
  };

  // TODO: Stop speech recognition
  const stopListening = () => {
    // TODO
  };

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
      setIsListening(false);
    } else {
      startListening();
      setIsListening(true);
    }
  };

  // TODO: Decide what each quick action should do (for now it just sends text)
  const handleQuickAction = (label) => {
    handleSendMessage(label);
  };

  // TODO: Clear chat history (and any saved conversation on the backend)
  const handleClearChat = () => {
    setMessages([GREETING]);
  };

  /* -------------------------------- Render -------------------------------- */

  return (
    <>
      {/* ------------------------- Chat window ------------------------- */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="Parky parking assistant"
            initial={{ opacity: 0, scale: 0.85, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 24 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="fixed bottom-20 sm:bottom-24 right-4 sm:right-6 z-[60] origin-bottom-right flex flex-col w-[calc(100vw-2rem)] sm:w-96 h-[32rem] max-h-[75vh] overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center gap-3 bg-gray-900 px-4 py-3 text-white">
              <div className="relative">
                <BotAvatar size="lg" />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-gray-900 bg-green-400" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold leading-tight">Parky</h3>
                <p className="text-xs text-gray-300">Your parking assistant</p>
              </div>
              <button
                onClick={handleClearChat}
                className="rounded-lg px-2 py-1 text-xs text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
              >
                Clear chat
              </button>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="rounded-full p-1.5 text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div
              className="flex-1 space-y-3 overflow-y-auto bg-gray-50 dark:bg-gray-900/40 px-4 py-4"
              aria-live="polite"
            >
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}

              {/* Quick actions: only before the first user message */}
              {messages.length === 1 && !isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="flex flex-wrap gap-2 pl-9"
                >
                  {QUICK_ACTIONS.map((label) => (
                    <button
                      key={label}
                      onClick={() => handleQuickAction(label)}
                      className="rounded-full border border-yellow-500 px-3 py-1.5 text-xs font-medium text-gray-800 dark:text-gray-100 hover:bg-yellow-500 hover:text-gray-900 transition-colors"
                    >
                      {label}
                    </button>
                  ))}
                </motion.div>
              )}

              {isTyping && <TypingDots />}

              <div ref={messagesEndRef} />
            </div>

            {/* Input row */}
            <div className="flex items-center gap-2 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder={
                  isListening ? "Listening..." : "Ask Parky about parking..."
                }
                className="min-w-0 flex-1 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition"
              />

              {/* Mic */}
              <div className="relative">
                {isListening && (
                  <span className="pointer-events-none absolute inset-0 rounded-full bg-red-400 opacity-60 motion-safe:animate-ping" />
                )}
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={handleMicClick}
                  aria-label={
                    isListening ? "Stop voice input" : "Start voice input"
                  }
                  className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                    isListening
                      ? "bg-red-500 text-white"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600"
                  }`}
                >
                  {isListening ? <Square size={16} /> : <Mic size={20} />}
                </motion.button>
              </div>

              {/* Send */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => handleSendMessage()}
                disabled={!input.trim() || isTyping}
                aria-label="Send message"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-500 text-gray-900 hover:bg-yellow-400 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={18} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ----------------------- Floating icon button ----------------------- */}
      <div className="group fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-[60]">
        {/* Soft pulse ring while the chat is closed */}
        {!isOpen && (
          <span className="pointer-events-none absolute inset-0 rounded-full bg-yellow-400 opacity-60 motion-safe:animate-ping" />
        )}

        {/* Hover label */}
        {!isOpen && (
          <span className="pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 whitespace-nowrap rounded-lg bg-gray-900 px-3 py-1.5 text-sm text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
            Ask Parky
          </span>
        )}

        <motion.button
          onClick={() => setIsOpen((open) => !open)}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 18 }}
          aria-label={isOpen ? "Close Parky chat" : "Open Parky chat"}
          aria-expanded={isOpen}
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-yellow-500 text-gray-900 shadow-xl hover:bg-yellow-400 focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-300"
        >
          <AnimatePresence mode="wait" initial={false}>
            {isOpen ? (
              <motion.span
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <X size={26} />
              </motion.span>
            ) : (
              <motion.span
                key="bot"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <Bot size={28} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </>
  );
}
export default React.memo(ParkyChatbot);
