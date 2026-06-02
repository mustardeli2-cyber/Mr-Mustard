import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { User, LogOut, Package, Star, Award, Gift, ChevronRight, Settings, Camera, LayoutDashboard, Sparkles, RefreshCcw, Zap, ShoppingBag, Megaphone, Play, Trophy, HelpCircle, BookOpen, Users, Building2, Shield, Info, Search, X } from "lucide-react";
import Logo from "./Logo";
import PhotoGallery from "./PhotoGallery";
import MustardVision from "./MustardVision";
import SubscriptionManager from "./SubscriptionManager";
import NotificationCenter from "./NotificationCenter";
import ProcessGuide from "./ProcessGuide";
import Store from "./Store";
import GlobalFeed from "./GlobalFeed";
import VideoVault from "./VideoVault";
import InventoryStatus from "./InventoryStatus";
import Leaderboard from "./Leaderboard";
import SupportView from "./SupportView";
import DigitalLibrary from "./DigitalLibrary";
import ReferralSystem from "./ReferralSystem";
import AmbassadorApplication from "./AmbassadorApplication";
import StockistApplication from "./StockistApplication";
import StockistList from "./StockistList";
import StockistPartnerVault from "./StockistPartnerVault";
import StockistOutreach from "./StockistOutreach";
import AccountSettings from "./AccountSettings";
import AffiliateDashboard from "./AffiliateDashboard";
import AdminDashboard from "./AdminDashboard";
import BroadcastList from "./BroadcastList";
import AboutUs from "./AboutUs";
import BeardDiary from "./BeardDiary";

import SecureMessenger from "./SecureMessenger";

import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../lib/firebase";

interface UserProfile {
  id: number | string;
  name: string;
  email: string;
  role: "member" | "ambassador" | "admin" | "stockist";
  ambassadorTier?: "recruit" | "legend" | "grand_mustard";
  commissionRate?: number;
  avatar?: string;
}

interface DashboardProps {
  user: UserProfile;
  firebaseUid: string;
  onLogout: () => void;
  products?: any[];
  initialView?: string;
  onViewChange?: (view: any) => void;
}

const LOYALTY_TIERS = [
  { name: "Scout", min: 0, max: 500, perk: "Standard Access" },
  { name: "Ranger", min: 501, max: 1500, perk: "10% Permanent Discount" },
  { name: "Commander", min: 1501, max: 5000, perk: "VIP Concierge & Samples" }
];

const REWARDS = [
  { title: "Artisan Soap Bar", cost: 250, type: "Product" },
  { title: "R150 Off Voucher", cost: 450, type: "Discount" },
  { title: "Engraved Wooden Comb", cost: 800, type: "Prestige" }
];

export default function Dashboard({ user, firebaseUid, onLogout, products = [], initialView, onViewChange }: DashboardProps) {
  const [internalView, setInternalView] = useState<"overview" | "gallery" | "vision" | "subscriptions" | "process" | "supply" | "news" | "academy" | "leaderboard" | "support" | "library" | "recruitment" | "ambassador" | "stockist" | "account" | "admin" | "comms" | "about" | "beard_diary">("overview");
  const [xp, setXp] = useState<number>(0);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const activeView = (initialView as any) || internalView;
  const setActiveView = (view: any) => {
    setInternalView(view);
    if (onViewChange) onViewChange(view);
    setIsSearchOpen(false);
  };

  const [stockistTab, setStockistTab] = useState<"list" | "apply" | "vault">("list");
  const isAmbassador = user.role === "ambassador";
  const isStockist = user.role === "stockist";
  const isAdmin = user.role === "admin";

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
      if (e.key === "Escape") {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    // Listen for XP and stats updates
    const unsub = onSnapshot(doc(db, "users", firebaseUid), (snap: any) => {
      if (snap.exists()) {
        const data = snap.data();
        setXp(data.experiencePoints || 0);
      }
    });

    return () => unsub();
  }, [firebaseUid]);

  const currentTier = LOYALTY_TIERS.find(t => xp >= t.min && xp <= t.max) || LOYALTY_TIERS[LOYALTY_TIERS.length - 1];
  const progress = xp >= LOYALTY_TIERS[LOYALTY_TIERS.length - 1].min 
    ? 100 
    : ((xp - currentTier.min) / (currentTier.max - currentTier.min)) * 100;

  return (
    <div className="min-h-screen bg-dark pt-32 pb-24 px-6">
      <div className="container mx-auto max-w-6xl">
        {/* Navigation Sidebar / Header for View Switching */}
        <div className="flex gap-4 mb-12 border-b border-white/5 pb-2 overflow-x-auto no-scrollbar">
          <button 
            onClick={() => setActiveView("overview")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "overview" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Overview
          </button>
          <button 
            onClick={() => setActiveView("gallery")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "gallery" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <Camera className="w-4 h-4" />
            Visual Journal
          </button>
          <button 
            onClick={() => setActiveView("beard_diary")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "beard_diary" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <BookOpen className="w-4 h-4" />
            Beard Diary
          </button>
          <button 
            onClick={() => setActiveView("vision")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "vision" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <Sparkles className="w-4 h-4" />
            Mustard Vision
          </button>
          <button 
            onClick={() => setActiveView("supply")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "supply" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <ShoppingBag className="w-4 h-4" />
            Supply
          </button>
          <button 
            onClick={() => setActiveView("subscriptions")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "subscriptions" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <RefreshCcw className="w-4 h-4" />
            Auto-Restock
          </button>
          <button 
            onClick={() => setActiveView("process")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "process" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <Zap className="w-4 h-4" />
            The Process
          </button>
          <button 
            onClick={() => setActiveView("news")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "news" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <Megaphone className="w-4 h-4" />
            HQ Transmissions
          </button>
          <button 
            onClick={() => setActiveView("academy")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "academy" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <Play className="w-4 h-4" />
            Academy
          </button>
          <button 
            onClick={() => setActiveView("library")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "library" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <BookOpen className="w-4 h-4" />
            Intelligence
          </button>
          <button 
            onClick={() => setActiveView("recruitment")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "recruitment" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <Users className="w-4 h-4" />
            Enlist
          </button>
          <button 
            onClick={() => setActiveView("ambassador")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "ambassador" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <Award className="w-4 h-4" />
            Elite Status
          </button>
          <button 
            onClick={() => { setActiveView("stockist"); setStockistTab("list"); }}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "stockist" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <Building2 className="w-4 h-4" />
            Partners
          </button>
          <button 
            onClick={() => setActiveView("leaderboard")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "leaderboard" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <Trophy className="w-4 h-4" />
            Hall of Respect
          </button>
          <button 
            onClick={() => setActiveView("account")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "account" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <User className="w-4 h-4" />
            Account
          </button>
          {isAdmin && (
            <button 
              onClick={() => setActiveView("admin")}
              className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "admin" ? "text-primary bg-primary/20 border border-primary/50" : "text-primary hover:text-white"}`}
            >
              <Shield className="w-4 h-4" />
              Command Center
            </button>
          )}
          <button 
            onClick={() => setActiveView("comms")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "comms" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <Shield className="w-4 h-4" />
            HQ Command
          </button>
          <button 
            onClick={() => setActiveView("support")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "support" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
            <HelpCircle className="w-4 h-4" />
            Support
          </button>
          <button 
            onClick={() => setActiveView("about")}
            className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black tracking-widest transition-all ${activeView === "about" ? "text-primary bg-primary/10" : "text-white/30 hover:text-white"}`}
          >
             <Info className="w-4 h-4" />
             The Manifesto
          </button>
          
          <div className="flex-1" />
          
          <button 
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 text-[10px] uppercase font-black tracking-widest text-primary hover:bg-primary hover:text-dark transition-all shadow-gold"
          >
            <Search className="w-4 h-4" />
            Neural Search
            <span className="hidden lg:inline-block ml-2 text-[8px] opacity-40 font-mono">⌘ K</span>
          </button>
        </div>

        {activeView === "overview" ? (
          <>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-8">
              <div className="flex items-center gap-8">
                <Logo className="w-24 h-24 hidden md:block" />
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className={`text-[10px] px-2 py-1 font-black uppercase tracking-widest ${isAmbassador ? "bg-primary text-dark shadow-gold" : isStockist ? "bg-amber-500 text-dark shadow-gold" : "bg-white/10 text-white"}`}>
                      {isAmbassador ? "Beard Ambassador" : isStockist ? "Authorized Stockist" : `${currentTier.name} Member`}
                    </span>
                    <span className="text-white/20 text-[10px] uppercase tracking-widest font-bold">Member ID: #M1284</span>
                  </div>
                  <h1 className="text-5xl md:text-7xl font-serif italic leading-none">
                    Welcome back, <br/>
                    <span className="not-italic font-sans font-black text-white">{user.name}</span>
                  </h1>
                </div>
              </div>
              
              <div className="flex items-center gap-6">
                 <NotificationCenter userId={firebaseUid} />
                 <button 
                    onClick={() => setActiveView("account")}
                    className="hidden md:flex items-center gap-2 text-[10px] uppercase font-black text-white/50 hover:text-white transition-all"
                 >
                    <Settings className="w-4 h-4" />
                    Vault Settings
                 </button>
                 <button 
                    onClick={onLogout}
                    className="flex items-center gap-3 text-[10px] uppercase font-black text-white/30 hover:text-red-400 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    End Session
                  </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Main Content Area */}
              <div className="col-span-1 md:col-span-2 space-y-12">
                
                {/* Outpost Live Event Banner */}
                {(() => {
                  const d = new Date();
                  d.setDate(d.getDate() + 2);
                  const formattedEventDate = d.toLocaleDateString("en-ZA", { weekday: "long", month: "long", day: "numeric" });
                  return (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-primary/10 border border-primary/20 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden group"
                    >
                      <div className="flex gap-4 items-start z-10">
                        <div className="w-10 h-10 bg-primary/20 text-primary flex items-center justify-center shrink-0">
                          <Megaphone className="w-5 h-5 animate-pulse text-primary" />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] font-black uppercase tracking-widest text-primary/80">Broadside Alert: Live Outpost Reminder</span>
                          <h4 className="text-lg font-black text-white leading-tight">Quick Reminder: Crossways Pop Up is in two days time!</h4>
                          <p className="text-xs text-white/50 leading-relaxed font-light">Join the Brotherhood on {formattedEventDate} at Thornhill. Our unrefined apothecary testers, diagnostics booth and elite ambassador setups will be live.</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setActiveView("news")} 
                        className="shrink-0 bg-primary hover:bg-white text-dark font-black text-[9.5px] uppercase tracking-widest px-4 py-2.5 transition-colors z-10 shadow-gold"
                      >
                        Inspect Outpost
                      </button>
                      <div className="absolute right-0 bottom-0 text-white/2 text-8xl font-black italic pointer-events-none select-none translate-x-8 translate-y-8 uppercase">
                        Live
                      </div>
                    </motion.div>
                  );
                })()}

                {/* Global Frequency - NEW */}
                <BroadcastList />

                {/* Loyalty & XP Progress */}
                {!isAmbassador && !isStockist && (
                  <div className="bg-muted border border-white/5 p-8 md:p-12 relative overflow-hidden group">
                    <div className="relative z-10">
                      <div className="flex justify-between items-end mb-8">
                        <div>
                          <h3 className="text-[10px] uppercase font-black text-primary tracking-widest mb-2">The Brotherhood Loyalty</h3>
                          <p className="text-3xl font-black">{xp} <span className="text-sm text-white/40 uppercase tracking-tighter">Mustard XP</span></p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] uppercase font-bold text-white/30 truncate">Next Tier: {xp >= 1501 ? "MAX" : LOYALTY_TIERS[LOYALTY_TIERS.findIndex(t => t === currentTier) + 1]?.name || "MAX"}</p>
                        </div>
                      </div>

                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden mb-4">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className="h-full bg-primary shadow-gold"
                        />
                      </div>
                      
                      <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-white/30">
                        <span>{currentTier.name} ({currentTier.min}XP)</span>
                        <span>{progress.toFixed(0)}% to {LOYALTY_TIERS[2].name}</span>
                      </div>
                    </div>

                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white/5 text-[15vw] font-black italic pointer-events-none select-none">
                      XP
                    </div>
                  </div>
                )}

                {isAmbassador ? (
                  <div className="bg-muted border border-white/5 p-8 md:p-12">
                     <h3 className="text-[10px] uppercase font-black text-primary tracking-widest mb-8 border-b border-primary/20 pb-2 inline-block">Ambassador Performance</h3>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div>
                          <p className="text-white/30 text-[10px] uppercase font-bold tracking-widest mb-1">Total Sales</p>
                          <p className="text-2xl font-black">R18,400</p>
                        </div>
                        <div>
                          <p className="text-white/30 text-[10px] uppercase font-bold tracking-widest mb-1">Referrals</p>
                          <p className="text-2xl font-black">42</p>
                        </div>
                        <div>
                          <p className="text-white/30 text-[10px] uppercase font-bold tracking-widest mb-1">Commission</p>
                          <p className="text-2xl font-black text-primary">R1,840</p>
                        </div>
                     </div>
                  </div>
                ) : (
                  /* Reward Redemption Grid */
                  <div className="bg-white/2 overflow-hidden border border-white/5 p-8 md:p-10">
                    <h3 className="text-[10px] uppercase font-black text-primary tracking-widest mb-10">Redeem Your XP</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {REWARDS.map((reward, i) => (
                        <div key={i} className="bg-muted/50 p-6 border border-white/10 hover:border-primary/40 transition-all group cursor-pointer">
                          <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center mb-4 text-primary group-hover:bg-primary group-hover:text-dark transition-colors">
                            <Gift className="w-5 h-5" />
                          </div>
                          <h4 className="font-bold text-sm mb-1">{reward.title}</h4>
                          <p className="text-[10px] uppercase text-white/30 mb-6">{reward.type}</p>
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-black text-primary">{reward.cost} XP</span>
                            <button className="text-[10px] font-black uppercase text-white hover:text-primary transition-colors opacity-0 group-hover:opacity-100">Claim</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white/5 hover:bg-white/10 p-8 border border-white/5 transition-colors group cursor-pointer relative overflow-hidden" onClick={() => setActiveView("supply")}>
                    <ShoppingBag className="w-8 h-8 text-primary mb-6" />
                    <h4 className="text-xl font-bold mb-2">Curated Supply</h4>
                    <p className="text-sm text-white/40 font-light mb-6">Browse the vault for high-performance grooming tools.</p>
                    <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                      Enter Vault <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                  <div className="bg-white/5 hover:bg-white/10 p-8 border border-white/5 transition-colors group cursor-pointer relative overflow-hidden" onClick={() => setActiveView("news")}>
                    <Megaphone className="w-8 h-8 text-primary mb-6" />
                    <h4 className="text-xl font-bold mb-2">HQ News Feed</h4>
                    <p className="text-sm text-white/40 font-light mb-6">Stay updated on events, stockists, and official transmissions.</p>
                    <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                      Listen In <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                  <div className="bg-white/5 hover:bg-white/10 p-8 border border-white/5 transition-colors group cursor-pointer relative overflow-hidden" onClick={() => setActiveView("subscriptions")}>
                    <RefreshCcw className="w-8 h-8 text-primary mb-6" />
                    <h4 className="text-xl font-bold mb-2">Auto-Restock</h4>
                    <p className="text-sm text-white/40 font-light mb-6">Manage your monthly refills and subscription benefits.</p>
                    <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                      Manage Supplies <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                  <div className="bg-white/5 hover:bg-white/10 p-8 border border-white/5 transition-colors group cursor-pointer relative overflow-hidden" onClick={() => setActiveView("process")}>
                    <Zap className="w-8 h-8 text-primary mb-6" />
                    <h4 className="text-xl font-bold mb-2">The Process</h4>
                    <p className="text-sm text-white/40 font-light mb-6">Maintain your grooming frequency and earn loyalty XP.</p>
                    <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                      Sync Rituals <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                  <div className="bg-white/5 hover:bg-white/10 p-8 border border-white/5 transition-colors group cursor-pointer relative overflow-hidden" onClick={() => setActiveView("beard_diary")}>
                    <BookOpen className="w-8 h-8 text-primary mb-6" />
                    <h4 className="text-xl font-bold mb-2">Beard Diary</h4>
                    <p className="text-sm text-white/40 font-light mb-6">Log daily habits, post progress scans, and get AI consults.</p>
                    <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                      Calibrate Log <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                  <div className="bg-white/5 hover:bg-white/10 p-8 border border-white/5 transition-colors group cursor-pointer relative overflow-hidden" onClick={() => setActiveView("vision")}>
                    <Sparkles className="w-8 h-8 text-primary mb-6" />
                    <h4 className="text-xl font-bold mb-2">Mustard Vision</h4>
                    <p className="text-sm text-white/40 font-light mb-6">AI analysis of your beard growth & health profile.</p>
                    <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                      Consult AI <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                  <div className="bg-white/5 hover:bg-white/10 p-8 border border-white/5 transition-colors group cursor-pointer relative overflow-hidden" onClick={() => setActiveView("leaderboard")}>
                    <Trophy className="w-8 h-8 text-primary mb-6" />
                    <h4 className="text-xl font-bold mb-2">Hall of Respect</h4>
                    <p className="text-sm text-white/40 font-light mb-6">See how your ritual consistency compares with the brotherhood.</p>
                    <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                      View Ranks <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                  <div className="bg-white/5 hover:bg-white/10 p-8 border border-white/5 transition-colors group cursor-pointer relative overflow-hidden" onClick={() => setActiveView("library")}>
                    <BookOpen className="w-8 h-8 text-primary mb-6" />
                    <h4 className="text-xl font-bold mb-2">Command Intel</h4>
                    <p className="text-sm text-white/40 font-light mb-6">Access free ebooks on dry beards, growth, and ritual recipes.</p>
                    <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                       Library <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                  <div className="bg-white/5 hover:bg-white/10 p-8 border border-white/5 transition-colors group cursor-pointer relative overflow-hidden" onClick={() => setActiveView("recruitment")}>
                    <Users className="w-8 h-8 text-primary mb-6" />
                    <h4 className="text-xl font-bold mb-2">Recruit Peers</h4>
                    <p className="text-sm text-white/40 font-light mb-6">Enlist your brotherhood and earn 200 XP for every successful join.</p>
                    <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                       Invite Friends <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                  <div className="bg-white/5 hover:bg-white/10 p-8 border border-white/5 transition-colors group cursor-pointer relative overflow-hidden" onClick={() => { setActiveView("stockist"); setStockistTab("list"); }}>
                    <Building2 className="w-8 h-8 text-primary mb-6" />
                    <h4 className="text-xl font-bold mb-2">Wholesale Partners</h4>
                    <p className="text-sm text-white/40 font-light mb-6">Apply for your barbershop, pharmacy, or surf shop to stock Mr Mustard.</p>
                    <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                       Partner Application <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                  {isAmbassador && (
                    <div className="bg-white/5 hover:bg-white/10 p-8 border border-white/5 transition-colors group cursor-pointer relative overflow-hidden" onClick={() => setActiveView("academy")}>
                      <Play className="w-8 h-8 text-primary mb-6" />
                      <h4 className="text-xl font-bold mb-2">Academy Vault</h4>
                      <p className="text-sm text-white/40 font-light mb-6">Exclusive training and laboratory frequencies for Ambassadors.</p>
                      <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                        Enter Academy <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar Area */}
              <div className="space-y-8">
                <InventoryStatus 
                  userId={firebaseUid} 
                  onNavigateToStore={() => setActiveView("supply")} 
                />

                {isAmbassador ? (
                  <div className="bg-primary text-dark p-8 md:p-10 border border-primary relative overflow-hidden shadow-gold">
                    <div className="relative z-10">
                      <Award className="w-10 h-10 mb-6" />
                      <h3 className="text-2xl font-black uppercase tracking-tighter leading-none mb-6">Ambassador <br/>Dashboard</h3>
                      <div className="space-y-6 mb-10 text-dark/70 text-sm font-bold">
                        <div className="border-b border-dark/10 pb-4">
                          <p className="text-[10px] uppercase font-black mb-1 opacity-60">Referral Code</p>
                          <p className="font-black text-xl flex justify-between items-center tracking-widest">
                            {user.name.toUpperCase()}20
                            <button className="text-[10px] p-1 border border-dark/20 uppercase">Copy</button>
                          </p>
                        </div>
                      </div>
                      <button className="w-full py-5 bg-dark text-white font-black uppercase text-xs tracking-[0.2em] hover:bg-accent transition-colors shadow-2xl mb-4">
                        Claim Commission
                      </button>
                      <button 
                        onClick={() => setActiveView("academy")}
                        className="w-full py-5 border border-dark/20 text-dark font-black uppercase text-xs tracking-[0.2em] hover:bg-dark hover:text-white transition-all flex items-center justify-center gap-2"
                      >
                        <Play className="w-4 h-4" /> Vault Academy
                      </button>
                    </div>
                    <div className="absolute -bottom-10 -right-10 w-40 h-40 border-[20px] border-dark/5 rounded-full" />
                  </div>
                ) : (
                    <div className="bg-white/5 p-8 border border-white/5 relative overflow-hidden">
                       <h3 className="text-[10px] uppercase font-black text-primary tracking-widest mb-8">How to earn XP</h3>
                       <ul className="space-y-6">
                          <li className="flex gap-4 items-start">
                             <div className="text-primary font-black text-xs mt-1">01</div>
                             <div>
                                <p className="text-sm font-bold">Shop The Collection</p>
                                <p className="text-[10px] text-white/30 uppercase mt-1">1 XP per R1 spent</p>
                             </div>
                          </li>
                          <li className="flex gap-4 items-start">
                             <div className="text-primary font-black text-xs mt-1">02</div>
                             <div>
                                <p className="text-sm font-bold">Product Feedback</p>
                                <p className="text-[10px] text-white/30 uppercase mt-1">50 XP per Review</p>
                             </div>
                          </li>
                          <li className="flex gap-4 items-start">
                             <div className="text-primary font-black text-xs mt-1">03</div>
                             <div>
                                <p className="text-sm font-bold">IG Feature</p>
                                <p className="text-[10px] text-white/30 uppercase mt-1">100 XP per Story tag</p>
                             </div>
                          </li>
                       </ul>
                    </div>
                )}

                <div className="bg-muted p-8 border border-white/5 relative group">
                    <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/5 transition-colors" />
                    <h3 className="text-[10px] uppercase font-black text-primary tracking-widest mb-8">Visual Pulse</h3>
                    <div className="space-y-8 relative z-10">
                       {[1,2].map(i => (
                         <div key={i} className="flex gap-4 group/item cursor-pointer" onClick={() => setActiveView("gallery")}>
                            <div className="w-16 h-16 bg-dark shrink-0 overflow-hidden border border-white/5 relative">
                               <img src={`https://images.unsplash.com/photo-1626285861696-9f0bf5a49c6d?auto=format&fit=crop&q=80&w=200`} className="w-full h-full object-cover grayscale opacity-50 group-hover/item:opacity-100 group-hover/item:grayscale-0 transition-all duration-500" />
                            </div>
                            <div>
                               <p className="text-xs font-bold leading-tight group-hover/item:text-primary transition-colors">Go to Gallery</p>
                               <p className="text-[10px] text-white/30 uppercase font-black mt-1">Check visual logs</p>
                            </div>
                         </div>
                       ))}
                    </div>
                </div>
              </div>
            </div>

            {/* The Ritual Process Section */}
            <div className="mt-24 bg-muted grid grid-cols-1 md:grid-cols-2 border border-white/5">
               <div className="relative min-h-[400px] bg-zinc-900">
                  <img 
                    src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=1200" 
                    alt="Process"
                    className="absolute inset-0 w-full h-full object-cover opacity-60"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-dark/20 to-transparent" />
               </div>
               <div className="p-12 md:p-20 flex flex-col justify-center bg-dark">
                  <span className="text-[10px] uppercase font-black text-primary tracking-[0.4em] mb-6 block">The Ritual</span>
                  <h2 className="text-3xl md:text-5xl font-serif italic mb-10 leading-tight">Apply. <br/> Sculpt. <br/> Command.</h2>
                  <p className="text-white/60 mb-12 max-w-md leading-relaxed font-light text-sm">
                    Grooming is more than a routine; it's a statement of intent. Our triple-filtered formulas ensure your beard looks as sharp as your mind.
                  </p>
                  <div className="flex items-center gap-4 group cursor-pointer" onClick={() => setActiveView("process")}>
                    <div className="w-12 h-[1px] bg-primary group-hover:w-20 transition-all" />
                    <span className="text-[10px] uppercase font-bold tracking-widest group-hover:text-primary transition-colors">Experience Full Process</span>
                  </div>
               </div>
            </div>
          </>
        ) : activeView === "gallery" ? (
          <PhotoGallery user={user} firebaseUid={firebaseUid} />
        ) : activeView === "vision" ? (
          <MustardVision onNavigateToStore={() => setActiveView("supply")} />
        ) : activeView === "subscriptions" ? (
          <SubscriptionManager userId={firebaseUid} />
        ) : activeView === "process" ? (
          <ProcessGuide userId={firebaseUid} onNavigateToStore={() => setActiveView("supply")} />
        ) : activeView === "supply" ? (
          <Store user={user} userId={firebaseUid} onNavigateToReferral={() => setActiveView("recruitment")} products={products} />
        ) : activeView === "news" ? (
          <GlobalFeed user={user} />
        ) : activeView === "leaderboard" ? (
          <Leaderboard />
        ) : activeView === "support" ? (
          <SupportView user={user} onNavigateToStockist={() => { setActiveView("stockist"); setStockistTab("list"); }} />
        ) : activeView === "library" ? (
          <DigitalLibrary />
        ) : activeView === "recruitment" ? (
          <ReferralSystem userId={firebaseUid} user={user} />
        ) : activeView === "ambassador" ? (
          isAmbassador ? (
            <AffiliateDashboard user={user} firebaseUid={firebaseUid} onNavigate={setActiveView} />
          ) : (
            <AmbassadorApplication />
          )
        ) : activeView === "stockist" ? (
          <div className="space-y-12">
            <div className="flex bg-white/5 border border-white/10 p-1 w-fit flex-wrap gap-1">
              <button 
                onClick={() => setStockistTab("list")}
                className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${stockistTab === "list" ? "bg-primary text-dark" : "text-white/40 hover:text-white"}`}
              >
                Current Outposts
              </button>
              <button 
                onClick={() => setStockistTab("apply")}
                className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${stockistTab === "apply" ? "bg-primary text-dark" : "text-white/40 hover:text-white"}`}
              >
                Wholesale Application
              </button>
              <button 
                onClick={() => setStockistTab("vault")}
                className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${stockistTab === "vault" ? "bg-primary text-dark" : "text-white/40 hover:text-white"}`}
              >
                Partner Assets & Restocks
              </button>
              <button 
                onClick={() => setStockistTab("outreach")}
                className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${stockistTab === "outreach" ? "bg-primary text-dark" : "text-white/40 hover:text-white"}`}
              >
                Lead Outreach Campaign
              </button>
            </div>
            {stockistTab === "list" ? (
              <StockistList user={user} />
            ) : stockistTab === "apply" ? (
              <StockistApplication />
            ) : stockistTab === "vault" ? (
              <StockistPartnerVault user={user} firebaseUid={firebaseUid} />
            ) : (
              <StockistOutreach />
            )}
          </div>
        ) : activeView === "beard_diary" ? (
          <BeardDiary userId={firebaseUid} />
        ) : activeView === "account" ? (
          <AccountSettings user={user} />
        ) : activeView === "admin" ? (
          <AdminDashboard user={user} />
        ) : activeView === "comms" ? (
          <SecureMessenger user={{ uid: firebaseUid, name: user.name, role: user.role }} />
        ) : activeView === "about" ? (
          <AboutUs />
        ) : (
          <VideoVault user={user} />
        )}
      </div>

      {/* Global Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <div className="fixed inset-0 z-[100] flex items-start justify-center p-6 sm:p-24 bg-dark/90 backdrop-blur-xl">
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-2xl bg-muted border border-white/10 shadow-2xl overflow-hidden"
            >
              <div className="relative">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-primary" />
                <input 
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Neural Search // Command + K"
                  className="w-full bg-white/5 py-8 pl-16 pr-8 text-xl font-black italic uppercase italic tracking-tighter outline-none border-b border-white/10"
                />
                <button 
                  onClick={() => setIsSearchOpen(false)}
                  className="absolute right-6 top-1/2 -translate-y-1/2 p-2 text-white/20 hover:text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
                {searchQuery.length > 0 ? (
                  <div className="space-y-8">
                    {/* Navigation Results */}
                    <div className="space-y-4">
                      <h4 className="text-[10px] uppercase font-black text-white/20 tracking-widest">Neural Paths</h4>
                      <div className="grid grid-cols-1 gap-2">
                        {[
                          { id: "overview", label: "Overview", icon: LayoutDashboard },
                          { id: "beard_diary", label: "Beard Diary", icon: BookOpen },
                          { id: "supply", label: "Curated Supply", icon: ShoppingBag },
                          { id: "comms", label: "HQ Command", icon: Shield },
                          { id: "academy", label: "Academy Vault", icon: Play },
                          { id: "gallery", label: "Visual Journal", icon: Camera },
                          { id: "account", label: "Account Settings", icon: Settings },
                          { id: "about", label: "The Manifesto", icon: Info },
                        ].filter(item => item.label.toLowerCase().includes(searchQuery.toLowerCase())).map(item => (
                          <button 
                            key={item.id}
                            onClick={() => setActiveView(item.id)}
                            className="flex items-center gap-4 p-4 bg-white/2 border border-blue-500/0 hover:border-primary/50 hover:bg-white/5 transition-all text-left group"
                          >
                            <item.icon className="w-5 h-5 text-white/20 group-hover:text-primary transition-colors" />
                            <span className="font-bold text-sm uppercase tracking-tight">{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Store Preview Results */}
                    {products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).length > 0 && (
                      <div className="space-y-4">
                        <h4 className="text-[10px] uppercase font-black text-white/20 tracking-widest">Supply Chain Items</h4>
                        <div className="grid grid-cols-1 gap-2">
                          {products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3).map(product => (
                            <button 
                              key={product.id}
                              onClick={() => { setActiveView("supply"); setIsSearchOpen(false); }}
                              className="flex items-center justify-between p-4 bg-white/2 border border-white/5 hover:border-primary/50 transition-all group"
                            >
                              <div className="flex items-center gap-4">
                                <ShoppingBag className="w-4 h-4 text-primary/40" />
                                <span className="text-sm font-bold uppercase">{product.name}</span>
                              </div>
                              <span className="text-xs font-black text-primary">R{product.price}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-sm text-white/20 uppercase font-black tracking-widest">Awaiting Signal Input...</p>
                    <div className="mt-8 flex flex-wrap justify-center gap-2">
                      {["Vault", "Orders", "Training", "Settings"].map(suggestion => (
                        <button 
                          key={suggestion}
                          onClick={() => setSearchQuery(suggestion)}
                          className="px-4 py-2 bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest hover:border-primary transition-colors"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
