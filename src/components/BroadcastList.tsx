import React, { useState, useEffect } from "react";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Megaphone, Calendar, Tag, ChevronRight, Share2, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function BroadcastList() {
  const [broadcasts, setBroadcasts] = useState<any[]>([]);

  useEffect(() => {
    const q = query(
      collection(db, "broadcasts"),
      orderBy("createdAt", "desc"),
      limit(5)
    );
    const unsub = onSnapshot(q, (snap) => {
      setBroadcasts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  if (broadcasts.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-[10px] uppercase font-black text-primary tracking-widest flex items-center gap-2">
          <Megaphone className="w-3 h-3" /> Global Frequency
        </h3>
        <span className="text-[8px] text-white/20 font-black uppercase tracking-widest animate-pulse">Live Transmission</span>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {broadcasts.map((broadcast, index) => (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            key={broadcast.id}
            className="group bg-muted border border-white/5 p-8 relative overflow-hidden hover:border-primary/30 transition-all"
          >
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-4 items-center">
                  <span className="text-[8px] px-2 py-1 bg-primary/10 text-primary border border-primary/20 uppercase font-black tracking-widest">
                    {broadcast.category}
                  </span>
                  <span className="text-[10px] text-white/30 font-mono uppercase tracking-tighter">
                    {broadcast.createdAt?.toDate ? broadcast.createdAt.toDate().toLocaleDateString() : "Pending"}
                  </span>
                </div>
                <button className="text-white/10 hover:text-white transition-colors">
                  <Share2 className="w-4 h-4" />
                </button>
              </div>

              <h4 className="text-xl font-black italic uppercase tracking-tighter mb-3 group-hover:text-primary transition-colors">
                {broadcast.title}
              </h4>
              <p className="text-sm text-white/50 font-light leading-relaxed mb-6 max-w-2xl">
                {broadcast.content}
              </p>

              <div className="flex items-center gap-6">
                 {broadcast.link && (
                    <a 
                      href={broadcast.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-[10px] font-black uppercase text-primary hover:text-white transition-colors"
                    >
                      Intel Link <ExternalLink className="w-3 h-3" />
                    </a>
                 )}
              </div>
            </div>

            {broadcast.imageUrl && (
              <div className="absolute top-0 right-0 w-32 h-full opacity-10 grayscale group-hover:grayscale-0 group-hover:opacity-20 transition-all pointer-events-none">
                <img src={broadcast.imageUrl} className="w-full h-full object-cover" alt="" />
              </div>
            )}
            
            <div className="absolute bottom-0 right-0 p-2 opacity-5 group-hover:opacity-10 transition-opacity">
              <span className="text-[10px] text-white font-mono">SIGNAL_STRENGTH_100%</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
