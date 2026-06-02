import React from "react";
import { motion } from "motion/react";
import { Home, ShoppingBag, Radio, User, LayoutDashboard } from "lucide-react";

interface MobileBottomNavProps {
  activeView: string | null;
  onNavigate: (view: string | null) => void;
  isLoggedIn: boolean;
}

export default function MobileBottomNav({ activeView, onNavigate, isLoggedIn }: MobileBottomNavProps) {
  return (
    <motion.nav 
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="md:hidden fixed bottom-6 left-6 right-6 z-[100] bg-dark/80 backdrop-blur-xl border border-white/10 rounded-2xl p-2 flex justify-around items-center shadow-2xl"
    >
      <button 
        onClick={() => onNavigate(null)}
        className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all ${!activeView ? "text-primary bg-primary/10" : "text-white/40 hover:text-white"}`}
      >
        <Home className="w-5 h-5" />
        <span className="text-[8px] uppercase font-black tracking-widest">HQ</span>
      </button>

      <button 
        onClick={() => {
           if (isLoggedIn) {
             onNavigate("supply");
           } else {
             const storeEl = document.getElementById('collection');
             if (storeEl) {
               storeEl.scrollIntoView({ behavior: 'smooth' });
             } else {
               onNavigate(null);
               setTimeout(() => {
                 document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
               }, 100);
             }
           }
        }}
        className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all ${activeView === "supply" ? "text-primary bg-primary/10" : "text-white/40 hover:text-white"}`}
      >
        <ShoppingBag className="w-5 h-5" />
        <span className="text-[8px] uppercase font-black tracking-widest">Arsenal</span>
      </button>

      <button 
        onClick={() => onNavigate("news")}
        className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all ${activeView === "news" ? "text-primary bg-primary/10" : "text-white/40 hover:text-white"}`}
      >
        <Radio className="w-5 h-5" />
        <span className="text-[8px] uppercase font-black tracking-widest">Intel</span>
      </button>

      <button 
        onClick={() => {
          if (isLoggedIn) {
            onNavigate("overview");
          } else {
            // Signal to open auth modal in parent
            onNavigate("auth_trigger");
          }
        }}
        className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all ${activeView === "overview" || activeView === "account" ? "text-primary bg-primary/10" : "text-white/40 hover:text-white"}`}
      >
        {isLoggedIn ? <LayoutDashboard className="w-5 h-5" /> : <User className="w-5 h-5" />}
        <span className="text-[8px] uppercase font-black tracking-widest">{isLoggedIn ? "Vault" : "Join"}</span>
      </button>
    </motion.nav>
  );
}
