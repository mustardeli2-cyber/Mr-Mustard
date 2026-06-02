import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";
import { collection, doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";

interface ContactFormProps {
  initialName?: string;
  initialEmail?: string;
  className?: string;
}

export default function ContactForm({ initialName = "", initialEmail = "", className = "" }: ContactFormProps) {
  const [formData, setFormData] = useState({
    name: initialName,
    email: initialEmail,
    subject: "Support",
    message: ""
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    try {
      const contactId = `msg-${Date.now()}`;
      const payload = {
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message,
        status: "unread",
        createdAt: serverTimestamp()
      };

      await setDoc(doc(db, "contacts", contactId), payload);
      setStatus("success");
      setFormData({ 
        name: initialName, 
        email: initialEmail, 
        subject: "Support", 
        message: "" 
      });
    } catch (err: any) {
      console.error("Firestore Error: ", err);
      setStatus("error");
      setErrorMsg("Operational failure. Please check your signal or try again later.");
    }
  };

  return (
    <div className={`bg-white/5 border border-white/10 p-8 md:p-12 backdrop-blur-xl relative ${className}`}>
      <div className="absolute top-0 left-0 w-1.5 h-1.5 bg-primary" />
      <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-primary" />
      <div className="absolute bottom-0 left-0 w-1.5 h-1.5 bg-primary" />
      <div className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-primary" />

      <AnimatePresence mode="wait">
        {status === "success" ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="h-full flex flex-col items-center justify-center text-center py-12"
          >
            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mb-8 border border-green-500/20">
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </div>
            <h3 className="text-2xl font-black italic mb-4 uppercase">Message Logged.</h3>
            <p className="text-white/40 text-sm max-w-xs mb-10 leading-relaxed font-light">
              Your transmission has been received at HQ. An operative will decrypt and respond within 24 standard cycles.
            </p>
            <button 
              onClick={() => setStatus("idle")}
              className="px-8 py-4 bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all text-primary"
            >
              Send Another Transmission
            </button>
          </motion.div>
        ) : (
          <motion.form 
            onSubmit={handleSubmit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black text-white/40 tracking-[0.2em] block font-mono">Operative Name</label>
                <input 
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 px-4 py-4 focus:outline-none focus:border-primary/50 text-sm font-medium transition-colors"
                  placeholder="John Doe"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black text-white/40 tracking-[0.2em] block font-mono">Frequency (Email)</label>
                <input 
                  required
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 px-4 py-4 focus:outline-none focus:border-primary/50 text-sm font-medium transition-colors"
                  placeholder="j.doe@example.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black text-white/40 tracking-[0.2em] block font-mono">Inquiry Type</label>
              <select 
                value={formData.subject}
                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 px-4 py-4 focus:outline-none focus:border-primary/50 text-sm font-medium transition-colors appearance-none"
              >
                <option className="bg-dark text-white" value="Support">Tactical Support</option>
                <option className="bg-dark text-white" value="Wholesale">Wholesale Inquiry</option>
                <option className="bg-dark text-white" value="Press">Media & Press</option>
                <option className="bg-dark text-white" value="Other">General Frequency</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black text-white/40 tracking-[0.2em] block font-mono">Transmission Content</label>
              <textarea 
                required
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 px-4 py-4 focus:outline-none focus:border-primary/50 text-sm font-medium transition-colors resize-none"
                placeholder="Enter your message here..."
              />
            </div>

            {status === "error" && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 flex items-center gap-3">
                <AlertCircle className="w-4 h-4 text-red-500" />
                <p className="text-[10px] text-red-500 font-bold uppercase tracking-widest">{errorMsg}</p>
              </div>
            )}

            <button 
              disabled={status === "submitting"}
              className="w-full group relative px-10 py-5 bg-primary disabled:bg-primary/50 text-dark font-black uppercase text-xs tracking-widest overflow-hidden hover:opacity-90 transition-all flex items-center justify-center gap-3 shadow-gold"
            >
              {status === "submitting" ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-dark"></div>
                  Encrypting Transmission...
                </>
              ) : (
                <>
                  Log Transmission
                  <Send className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform font-mono" />
                </>
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
