import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MessageSquare, Send, X, Terminal, Bot, Sparkles, ChevronRight, HelpCircle } from "lucide-react";

interface Message {
  role: "user" | "model";
  text: string;
  timestamp: Date;
}

interface ChatbotProps {
  user?: {
    name?: string;
    role?: string;
  } | null;
}

export default function Chatbot({ user }: ChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text: `Tactical Communication Channel established. I am **Mustard Intel Core**. 

Report current coordinates and submit your inquiry sector:
- **Beard Ritual**: Learn structural grooming dynamics.
- **Retail Stockist Rules**: Inquire on trade perks, the 5km circle exclusivity, or sample requests.
- **Command HQ Products**: Discover unrefined cold-pressed cedarwood formulations.`,
      timestamp: new Date()
    }
  ]);
  const [inputInput, setInputInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(1);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setUnreadCount(0);
    }
  }, [messages, isOpen, isLoading]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      role: "user",
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: textToSend,
          history: messages.map(m => ({
            role: m.role,
            text: m.text
          }))
        })
      });

      if (!response.ok) {
        throw new Error("Transmission interrupted relative to Command HQ.");
      }

      const data = await response.json();
      const modelMsg: Message = {
        role: "model",
        text: data.text || "Direct line silent. Commencing retry protocol shortly.",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, modelMsg]);
    } catch (err: any) {
      console.error("[Chatbot UI] Error during transmission:", err.message);
      setMessages(prev => [
        ...prev,
        {
          role: "model",
          text: `**System Fault Indicator**: Connection latency exceeded. Ensure your regional connection is optimal and retry transmission.`,
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatInlineStyles = (part: string) => {
    // Bold styling helper (**text**)
    const regex = /\*\*(.*?)\*\*/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(part)) !== null) {
      if (match.index > lastIndex) {
        parts.push(part.substring(lastIndex, match.index));
      }
      parts.push(
        <strong key={match.index} className="font-extrabold text-[#FFDB4D] antialiased">
          {match[1]}
        </strong>
      );
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < part.length) {
      parts.push(part.substring(lastIndex));
    }

    return parts.length > 0 ? parts : part;
  };

  const renderFormattedMessage = (text: string) => {
    if (!text) return null;
    
    // Split block content by double newlines into logical segments
    const lines = text.split("\n");
    const blocks: React.ReactNode[] = [];
    let currentBlock: string[] = [];
    let currentBlockType: "paragraph" | "list" = "paragraph";

    const flushBlock = (index: number) => {
      if (currentBlock.length === 0) return;
      if (currentBlockType === "list") {
        blocks.push(
          <ul key={`list-${index}`} className="list-disc pl-4 space-y-1 my-2.5">
            {currentBlock.map((item, keyIdx) => (
              <li key={keyIdx} className="text-[11px] text-white/80 font-light leading-relaxed">
                {formatInlineStyles(item)}
              </li>
            ))}
          </ul>
        );
      } else {
        const pText = currentBlock.join(" ");
        blocks.push(
          <p key={`p-${index}`} className="text-[11px] text-white/80 font-light leading-relaxed mb-2.5">
            {formatInlineStyles(pText)}
          </p>
        );
      }
      currentBlock = [];
    };

    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      const isListItem = trimmed.startsWith("- ") || trimmed.startsWith("* ");
      
      if (isListItem) {
        if (currentBlockType === "paragraph" && currentBlock.length > 0) {
          flushBlock(idx);
        }
        currentBlockType = "list";
        currentBlock.push(trimmed.slice(2));
      } else if (trimmed === "") {
        flushBlock(idx);
        currentBlockType = "paragraph";
      } else {
        if (currentBlockType === "list") {
          flushBlock(idx);
          currentBlockType = "paragraph";
        }
        currentBlock.push(trimmed);
      }
    });

    flushBlock(lines.length);
    return <div className="space-y-1">{blocks}</div>;
  };

  const QUICK_PROMPTS = [
    { label: "Beard Care Ritual", text: "What is Mr Mustard's 4-step beard conditioning Ritual?" },
    { label: "B2B Stockist Perks", text: "What wholesale benefits, starter parcels, and delivery speeds apply to stockists?" },
    { label: "5km Exclusivity Guard", text: "How does the strict 5km territorial radius immunity rule protect my retail storefront?" },
    { label: "Request Free Tester", text: "Can I request a custom free Discovery packet of catalog testers for my barbershop?" }
  ];

  return (
    <div id="mr-mustard-chatbot" className="fixed bottom-20 md:bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="w-80 sm:w-96 h-[510px] bg-dark border border-[#FFDB4D]/20 bg-gradient-to-b from-dark via-dark/95 to-dark shadow-[0_12px_40px_rgba(0,0,0,0.8)] flex flex-col mb-4 overflow-hidden rounded-none"
          >
            {/* Intel Terminal Header */}
            <div className="bg-gradient-to-r from-[#FFDB4D]/10 to-dark/40 px-5 py-4 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-8 h-8 bg-[#FFDB4D]/10 border border-[#FFDB4D]/20 flex items-center justify-center text-[#FFDB4D] rounded-none">
                    <Terminal className="w-4 h-4" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-none border border-dark animate-pulse" />
                </div>
                <div>
                  <h4 className="text-[10px] uppercase font-black tracking-widest text-[#FFDB4D] font-sans">Mustard Intel Core</h4>
                  <p className="text-[8px] uppercase tracking-wider text-white/30 font-mono">Channel: Command HQ // Live</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 bg-white/2 hover:bg-white/10 text-white/40 hover:text-white transition-all flex items-center justify-center rounded-none cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Stream */}
            <div className="flex-1 overflow-y-auto px-5 py-6 space-y-5 scrollbar-thin scrollbar-thumb-white/10">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[85%] space-y-1`}>
                    <div className="flex items-center gap-1.5 px-1">
                      <span className="text-[7px] uppercase font-mono tracking-widest text-white/30">
                        {msg.role === "user" ? "Operative Source" : "Intel Core"}
                      </span>
                      <span className="text-[7px] text-white/15 font-mono">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div
                      className={`p-4 rounded-none border text-xs leading-relaxed ${
                        msg.role === "user"
                          ? "bg-[#FFDB4D]/10 border-[#FFDB4D]/20 text-white"
                          : "bg-white/3 border-white/5 text-white/90"
                      }`}
                    >
                      {msg.role === "model" ? (
                        renderFormattedMessage(msg.text)
                      ) : (
                        <p className="font-light text-[11px] whitespace-pre-wrap">{msg.text}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] space-y-1">
                    <span className="text-[7px] uppercase font-mono tracking-widest text-[#FFDB4D] animate-pulse px-1">
                      Syncing Command HQ Database...
                    </span>
                    <div className="bg-white/3 border border-white/5 px-4 py-3 flex items-center gap-2 rounded-none">
                      <span className="w-1.5 h-1.5 bg-[#FFDB4D] rounded-none animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 bg-[#FFDB4D] rounded-none animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 bg-[#FFDB4D] rounded-none animate-bounce" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions Panel */}
            {messages.length === 1 && (
              <div className="px-5 pb-3 pt-1 border-t border-white/5 bg-white/1 flex flex-col gap-1.5">
                <span className="text-[7px] uppercase font-bold text-white/35 tracking-wider mb-0.5">Quick Comms Inquiries:</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {QUICK_PROMPTS.map((qp, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(qp.text)}
                      className="text-left text-[9px] uppercase tracking-normal bg-white/2 hover:bg-white/5 border border-white/5 hover:border-[#FFDB4D]/40 px-2.5 py-1.5 text-white/60 hover:text-[#FFDB4D] transition-all rounded-none line-clamp-1 flex items-center justify-between cursor-pointer"
                    >
                      <span>{qp.label}</span>
                      <ChevronRight className="w-3 h-3 text-[#FFDB4D]/40 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Message input */}
            <div className="p-4 border-t border-white/5 bg-dark">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(inputInput);
                }}
                className="flex items-center gap-2 bg-white/2 border border-white/5 focus-within:border-[#FFDB4D]/40 transition-all p-1 rounded-none"
              >
                <input
                  type="text"
                  value={inputInput}
                  onChange={(e) => setInputInput(e.target.value)}
                  placeholder="Transmit message to HQ..."
                  disabled={isLoading}
                  className="flex-1 bg-transparent px-3 py-2 text-xs text-white placeholder-white/30 outline-none h-9 border-none font-light rounded-none"
                />
                <button
                  type="submit"
                  disabled={!inputInput.trim() || isLoading}
                  className="h-9 w-9 bg-[#FFDB4D] disabled:bg-white/5 text-dark disabled:text-white/20 transition-all flex items-center justify-center rounded-none cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 text-dark" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Circle Floating Trigger Button */}
      <motion.button
        id="chatbot-trigger-fab"
        onClick={() => {
          setIsOpen(!isOpen);
          setUnreadCount(0);
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 bg-[#FFDB4D] text-dark shadow-[0_4px_30px_rgba(255,219,77,0.25)] hover:shadow-[0_4px_35px_rgba(255,219,77,0.45)] border border-[#FFDB4D]/20 flex items-center justify-center relative cursor-pointer group rounded-none overflow-hidden"
      >
        {/* Pulsating backdrop */}
        <span className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close-icon"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
            >
              <X className="w-5.5 h-5.5 text-dark" />
            </motion.div>
          ) : (
            <motion.div
              key="open-icon"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              className="flex items-center justify-center relative"
            >
              <MessageSquare className="w-5.5 h-5.5 text-dark" />
              
              {/* Unread Alert */}
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 rounded-none">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-none bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-none h-4 w-4 bg-red-500 text-[8px] text-white font-bold items-center justify-center">
                    !
                  </span>
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
