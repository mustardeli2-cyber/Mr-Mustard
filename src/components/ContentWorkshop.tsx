import React, { useState } from "react";
import { Sparkles, Send, Copy, RefreshCw, PenTool, Layout, FileText, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";

export default function ContentWorkshop() {
  const [prompt, setPrompt] = useState("");
  const [type, setType] = useState<"broadcast" | "article">("broadcast");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const generateContent = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setResult(null);
    setSaved(false);

    try {
      const response = await fetch("/api/workshop/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, type }),
      });

      if (!response.ok) throw new Error("Intelligence link severed");

      const data = await response.json();
      setResult(data.text);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const publishBroadcast = async () => {
    if (!result) return;
    
    // Simple parsing logic for the generated result
    const lines = result.split("\n");
    const headline = lines.find(l => l.startsWith("Headline:"))?.replace("Headline:", "").trim() || "Automated Transmission";
    const content = lines.filter(l => !l.startsWith("Headline:") && !l.startsWith("Category:")).join("\n").trim();
    const categoryLine = lines.find(l => l.startsWith("Category:"))?.toLowerCase() || "";
    
    let category = "post";
    if (categoryLine.includes("event")) category = "event";
    if (categoryLine.includes("product")) category = "product";
    if (categoryLine.includes("stockist")) category = "stockist";

    try {
      await addDoc(collection(db, "broadcasts"), {
        title: headline,
        content: content,
        category: category,
        createdAt: serverTimestamp()
      });
      setSaved(true);
    } catch (err) {
      console.error("Failed to publish:", err);
    }
  };

  return (
    <div className="bg-muted border border-white/5 overflow-hidden group">
      <div className="p-8 md:p-12 border-b border-white/5 space-y-8">
        <div>
          <h3 className="text-[10px] uppercase font-black text-primary tracking-widest flex items-center gap-2 mb-2">
            <Sparkles className="w-3 h-3" /> HQ Content Workshop
          </h3>
          <h4 className="text-3xl font-black italic uppercase tracking-tighter text-white">Neural Draft Console</h4>
          <p className="text-sm text-white/40 font-light mt-2 max-w-xl">
            Deploy advanced AI to generate tactical news, event intelligence, and brand transmissions.
          </p>
        </div>

        <div className="space-y-6">
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={() => setType("broadcast")}
              className={`px-6 py-3 text-[10px] uppercase font-black tracking-widest border transition-all flex items-center gap-2 ${
                type === "broadcast" ? "bg-primary text-black border-primary" : "bg-white/5 text-white/40 border-white/10 hover:text-white"
              }`}
            >
              <Layout className="w-4 h-4" /> Global Broadcast
            </button>
            <button 
              onClick={() => setType("article")}
              className={`px-6 py-3 text-[10px] uppercase font-black tracking-widest border transition-all flex items-center gap-2 ${
                type === "article" ? "bg-primary text-black border-primary" : "bg-white/5 text-white/40 border-white/10 hover:text-white"
              }`}
            >
              <FileText className="w-4 h-4" /> Intel Article
            </button>
          </div>

          <div className="relative">
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="E.g. Write a post about the new Sandalwood Beard Balm launch with emphasis on the cold-pressed artisan process in the Cape Winelands..."
              className="w-full h-32 bg-white/5 border border-white/10 p-6 text-sm text-white focus:outline-none focus:border-primary/50 transition-all font-light resize-none"
            />
            <button 
              onClick={generateContent}
              disabled={loading || !prompt.trim()}
              className="absolute bottom-4 right-4 bg-primary hover:bg-primary/90 text-black px-6 py-2 text-[10px] uppercase font-black tracking-widest flex items-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
              Generate Draft
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-black/40 p-8 md:p-12 relative overflow-hidden"
          >
            <div className="relative z-10 space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-[8px] px-2 py-1 bg-primary/10 text-primary border border-primary/20 uppercase font-black tracking-widest">
                  Neural Output Generated
                </span>
                <div className="flex gap-2">
                   <button 
                    onClick={() => navigator.clipboard.writeText(result)}
                    className="p-2 text-white/20 hover:text-white transition-colors"
                   >
                     <Copy className="w-4 h-4" />
                   </button>
                </div>
              </div>

              <div className="prose prose-invert max-w-none">
                <pre className="whitespace-pre-wrap font-sans text-sm text-white/70 leading-relaxed border-l-2 border-primary/20 pl-6 py-2">
                  {result}
                </pre>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={publishBroadcast}
                  disabled={saved}
                  className={`px-8 py-3 text-[10px] uppercase font-black tracking-widest transition-all flex items-center gap-2 ${
                    saved ? "bg-green-600 text-white" : "bg-white text-black hover:bg-primary"
                  }`}
                >
                  {saved ? (
                    <>Live Transmitting <ChevronRight className="w-4 h-4" /></>
                  ) : (
                    <>Publish to Global Frequency <ChevronRight className="w-4 h-4" /></>
                  )}
                </button>
                <button 
                  onClick={generateContent}
                  className="px-8 py-3 bg-white/5 border border-white/10 text-[10px] uppercase font-black tracking-widest text-white/40 hover:text-white transition-all flex items-center gap-2"
                >
                  Regenerate <RefreshCw className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Aesthetic Grid */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]"></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
