import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Zap, Users, Package, ShoppingBag, Clock, TrendingUp } from "lucide-react";

interface Activity {
  id: string;
  type: "purchase" | "join" | "restock";
  message: string;
  time: string;
}

const ACTIVITIES: Activity[] = [
  { id: "1", type: "purchase", message: "New deployment: Signature Balm to Constantia, CT", time: "2 mins ago" },
  { id: "2", type: "join", message: "New operative joined the Ambassador Circle", time: "5 mins ago" },
  { id: "3", type: "restock", message: "Batch #412: Mr Mustard Oil now 40% depleted", time: "12 mins ago" },
  { id: "4", type: "purchase", message: "Elite Kit secured by operative in Sandton", time: "18 mins ago" },
];

export default function FOMOSection() {
  const [currentActivity, setCurrentActivity] = useState(0);
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 42, seconds: 12 });

  useEffect(() => {
    const activityInterval = setInterval(() => {
      setCurrentActivity((prev) => (prev + 1) % ACTIVITIES.length);
    }, 5000);

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);

    return () => {
      clearInterval(activityInterval);
      clearInterval(timer);
    };
  }, []);

  return (
    <section className="py-24 bg-dark relative overflow-hidden border-y border-white/5">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-center">
          
          {/* Live Intel Feed */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
              <span className="text-[10px] uppercase font-black tracking-[0.3em] text-white/60">Live Command Intel</span>
            </div>
            
            <div className="h-24 relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={ACTIVITIES[currentActivity].id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="bg-white/5 border border-white/10 p-6 flex gap-4 items-center"
                >
                  <div className="bg-primary/20 p-2 border border-primary/30">
                    {ACTIVITIES[currentActivity].type === "purchase" && <ShoppingBag className="w-4 h-4 text-primary" />}
                    {ACTIVITIES[currentActivity].type === "join" && <Users className="w-4 h-4 text-primary" />}
                    {ACTIVITIES[currentActivity].type === "restock" && <Package className="w-4 h-4 text-primary" />}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white mb-1">{ACTIVITIES[currentActivity].message}</p>
                    <p className="text-[10px] text-white/30 uppercase tracking-widest">{ACTIVITIES[currentActivity].time}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Core FOMO Stats */}
          <div className="lg:col-span-1 flex flex-col items-center text-center">
             <div className="inline-flex gap-8 mb-8">
                <div className="text-center">
                   <p className="text-3xl font-black text-white mb-1">1,482</p>
                   <p className="text-[9px] uppercase font-bold text-primary tracking-widest">Active Operatives</p>
                </div>
                <div className="w-[1px] h-12 bg-white/10" />
                <div className="text-center">
                   <p className="text-3xl font-black text-white mb-1">8</p>
                   <p className="text-[9px] uppercase font-bold text-primary tracking-widest">Units Left in Batch</p>
                </div>
             </div>
             
             <div className="bg-primary p-1 w-full max-w-xs">
                <div className="bg-dark p-6 border border-primary/20">
                   <p className="text-[10px] uppercase font-black text-primary tracking-[0.5em] mb-4">Next Drop Countdown</p>
                   <div className="flex justify-center gap-4 text-2xl font-black italic text-white">
                      <span>{String(timeLeft.hours).padStart(2, '0')}h</span>
                      <span className="opacity-30">:</span>
                      <span>{String(timeLeft.minutes).padStart(2, '0')}m</span>
                      <span className="opacity-30">:</span>
                      <span>{String(timeLeft.seconds).padStart(2, '0')}s</span>
                   </div>
                </div>
             </div>
          </div>

          {/* Social Proof / Urgency */}
          <div className="space-y-8">
            <div className="bg-white/2 border border-white/5 p-8 relative group overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                  <TrendingUp className="w-16 h-16" />
               </div>
               <h3 className="text-lg font-bold mb-4 italic">High Demand Protocol</h3>
               <p className="text-sm text-white/40 leading-relaxed font-light mb-6">
                 Our Port Elizabeth studio is currently operating at 94% capacity. Orders placed in the next 2 hours will ship with the morning tactical dispatch.
               </p>
               <button className="flex items-center gap-3 text-[10px] font-black uppercase text-primary hover:text-white transition-colors">
                  <Zap className="w-4 h-4" /> Secure Your Inventory
               </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
