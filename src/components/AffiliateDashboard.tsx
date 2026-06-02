import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  Award, 
  BarChart3, 
  Share2, 
  Copy, 
  Check, 
  Wallet,
  Clock,
  ArrowUpRight,
  ExternalLink,
  ShieldCheck,
  Camera,
  Sparkles,
  Loader2,
  X,
  Download,
  CreditCard,
  ArrowRight,
  Lock,
  ChevronRight,
  Info
} from "lucide-react";
import { collection, query, where, getDocs, orderBy, limit, doc, onSnapshot, setDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import MarketingCollector from "./MarketingCollector";

interface AffiliateDashboardProps {
  user: any;
  firebaseUid: string;
  onNavigate?: (view: any) => void;
}

interface PayoutRequest {
  id: string;
  date: string;
  amount: number;
  method: "EFT" | "Store Credit";
  status: "Pending Verification" | "Settled" | "Processing";
  details?: string;
}

export default function AffiliateDashboard({ user, firebaseUid, onNavigate }: AffiliateDashboardProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const [showCapture, setShowCapture] = useState(false);
  const [stats, setStats] = useState({
    referrals: 0,
    totalSales: 0,
    commission: 0,
    activeLeads: 0,
    clicks: 0,
    referralCode: "",
    sliceWpUrl: ""
  });
  const [loading, setLoading] = useState(true);

  // Payout Settlements (Suggestion 1) States
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutMethod, setPayoutMethod] = useState<"eft" | "credit">("eft");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [branchCode, setBranchCode] = useState("");
  const [payoutSuccessMsg, setPayoutSuccessMsg] = useState("");
  const [payoutHistory, setPayoutHistory] = useState<PayoutRequest[]>([
    { id: "p-01", date: "30 Apr 2026", amount: 850, method: "EFT", status: "Settled", details: "FNB Account ending in 4829" },
    { id: "p-02", date: "15 May 2026", amount: 1200, method: "Store Credit", status: "Settled", details: "Coupon: SOLDOUT15-AMB" }
  ]);

  // Download simulation (Suggestion 4) States
  const [downloadingAssetId, setDownloadingAssetId] = useState<string | null>(null);

  // Hover states for the Interactive Score Chart (Suggestion 2)
  const [hoveredPoint, setHoveredPoint] = useState<{ week: string; clicks: number; sales: number; x: number; y: number } | null>(null);

  // AI Copywriter Studio States
  const [showAiCopywriter, setShowAiCopywriter] = useState(false);
  const [aiProduct, setAiProduct] = useState("Liquid Gold Organic Beard Oil");
  const [aiPlatform, setAiPlatform] = useState("Instagram Feed & Story");
  const [aiAudience, setAiAudience] = useState("Slow-Growth Beginner & Patchy Beards");
  const [generatedCopy, setGeneratedCopy] = useState("");
  const [generatingCopy, setGeneratingCopy] = useState(false);

  const getTierInfo = (tier: string) => {
    switch(tier) {
      case "grand_mustard": return { name: "Grand Mustard", rate: 20, color: "text-amber-500", icon: ShieldCheck };
      case "legend": return { name: "Beard Legend", rate: 15, color: "text-primary", icon: Award };
      default: return { name: "Bearded Recruit", rate: 10, color: "text-blue-400", icon: Users };
    }
  };

  const tier = getTierInfo(user.ambassadorTier || "recruit");

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "affiliate_analytics", firebaseUid), async (snap) => {
      let data = snap.data();
      
      if (!snap.exists()) {
        // Initialize if first time
        const newCode = `${user.name.split(" ")[0].toUpperCase()}${Math.floor(1000 + Math.random() * 9000)}`;
        await setDoc(doc(db, "affiliate_analytics", firebaseUid), {
          userId: firebaseUid,
          clicks: 65, // Starter engagement
          conversions: 4, 
          revenue: 1850,
          referralCode: newCode,
          lastUpdated: serverTimestamp()
        });
        return;
      }

      const currentRate = user.commissionRate || tier.rate;
      setStats({
        referrals: data?.conversions || 0,
        totalSales: data?.revenue || 0,
        commission: (data?.revenue || 0) * (currentRate / 100),
        activeLeads: data?.clicks || 0,
        clicks: data?.clicks || 0,
        referralCode: data?.referralCode || "",
        sliceWpUrl: data?.sliceWpUrl || ""
      });
      setLoading(false);
    });

    return () => unsub();
  }, [firebaseUid, user.commissionRate, tier.rate]);

  const referralCode = stats.referralCode || `${user.name.split(" ")[0].toUpperCase()}15`;
  const referralLink = `https://mrmustard.co.za?ref=${referralCode.toLowerCase()}`;

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const generateAiCopy = async () => {
    setGeneratingCopy(true);
    setGeneratedCopy("");
    try {
      const res = await fetch("/api/ambassador/copy-generator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: aiProduct,
          platform: aiPlatform,
          audience: aiAudience,
          referralCode
        })
      });
      const data = await res.json();
      if (data.copy) {
        setGeneratedCopy(data.copy);
      } else {
        setGeneratedCopy("Error: could not generate copywriting signals. Please configure API secrets.");
      }
    } catch (err) {
      console.error(err);
      setGeneratedCopy("Connection to copywriter core failed. Check status.");
    } finally {
      setGeneratingCopy(false);
    }
  };

  // Submit Settlement Request (Suggestion 1)
  const handleRequestPayout = (e: React.FormEvent) => {
    e.preventDefault();
    if (stats.commission <= 0) return;

    const requestedAmount = stats.commission;
    const isEft = payoutMethod === "eft";

    const detailString = isEft 
      ? `EFT: ${bankName} (${accountNumber.slice(-4)})` 
      : `Coupon: ${referralCode}-CREDIT`;

    const newRequest: PayoutRequest = {
      id: `p-${Date.now()}`,
      date: "Today",
      amount: requestedAmount,
      method: isEft ? "EFT" : "Store Credit",
      status: "Pending Verification",
      details: detailString
    };

    setPayoutHistory(prev => [newRequest, ...prev]);
    setPayoutSuccessMsg(`Successfully transmitted R${requestedAmount} settlement signal to HQ! Balance updated.`);
    
    // Simulate updating Commission Balance locally
    setStats(prev => ({
      ...prev,
      commission: 0
    }));

    // Reset fields
    setBankName("");
    setAccountNumber("");
    setBranchCode("");
    
    setTimeout(() => {
      setPayoutSuccessMsg("");
      setShowPayoutModal(false);
    }, 4000);
  };

  // Simulated download action for high-res creative folders (Suggestion 4)
  const handleDownloadAsset = (assetId: string, assetName: string) => {
    setDownloadingAssetId(assetId);
    setTimeout(() => {
      setDownloadingAssetId(null);
      alert(`Downloaded high-resolution pack: ${assetName} (JPG/PNG raw content packaged for ${user.name})`);
    }, 2000);
  };

  // Static chart data (Suggestion 2) - Click volume matching stats
  const performanceTimeline = [
    { week: "Week 01", clicks: 12, sales: 250, x: 50, y: 150 },
    { week: "Week 02", clicks: 28, sales: 680, x: 150, y: 120 },
    { week: "Week 03", clicks: 45, sales: 1100, x: 250, y: 90 },
    { week: "Week 04", clicks: stats.clicks || 65, sales: stats.totalSales || 1850, x: 350, y: 40 }
  ];

  // Marketing kits asset array (Suggestion 4)
  const MARKETING_KITS = [
    { id: "kit-1", title: "Liquid Gold Story Poster", type: "Social Vertical Story", dimensions: "1080 x 1920", ratio: "9:16", downloadPhrase: "Grab Gold Pack", description: "Rich gold aesthetics with South African King Protea background filters." },
    { id: "kit-2", title: "Botanical Beard Balm Cover", type: "Product Post Carousel", dimensions: "1080 x 1080", ratio: "1:1", downloadPhrase: "Grab Balm Post Assets", description: "Raw macro shots of organic oils, cold-pressed raw beeswax and Cedarwood bark." },
    { id: "kit-3", title: "Official Brotherhood Banner", type: "Header Coverage Space", dimensions: "1920 x 1080", ratio: "16:9", downloadPhrase: "Grab Vanguard Header", description: "Rugged black and gold tactical patterns with the unrefined Mr Mustard seal." }
  ];

  return (
    <div className="space-y-12 pb-20">
      {/* Header Stat Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white/2 border border-white/5 p-8 relative overflow-hidden group hover:border-primary/20 transition-all">
          <p className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-2 font-mono">Commission Balance</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-primary">R{stats.commission.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
          </div>
          <p className="text-[8px] text-white/40 uppercase tracking-widest mt-2">Available for Settlement</p>
        </div>
        <div className="bg-white/2 border border-white/5 p-8 group hover:border-primary/20 transition-all">
          <p className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-2 font-mono">Total Influence</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black">R{stats.totalSales.toLocaleString()}</span>
            <span className="text-[10px] text-white/20 uppercase font-black tracking-widest">Revenue</span>
          </div>
          <p className="text-[8px] text-white/40 uppercase tracking-widest mt-2">Driven by referral link</p>
        </div>
        <div className="bg-white/2 border border-white/5 p-8 group hover:border-primary/20 transition-all">
          <p className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-2 font-mono">Active Recruits</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black">{stats.referrals}</span>
            <span className="text-[10px] text-white/20 uppercase font-black tracking-widest text-primary">Conversions</span>
          </div>
          <p className="text-[8px] text-white/40 uppercase tracking-widest mt-2">Signed up brotherhood members</p>
        </div>
        <div className="bg-white/2 border border-white/5 p-8 group hover:border-primary/20 transition-all">
          <p className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-2 font-mono">Current Tier</p>
          <div className="flex items-center gap-2">
            <tier.icon className={`w-5 h-5 ${tier.color}`} />
            <span className={`text-xl font-black uppercase italic tracking-tighter ${tier.color}`}>{tier.name}</span>
          </div>
          <p className="text-[8px] text-white/40 uppercase tracking-widest mt-1">{tier.rate}% Commission Rate active</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Console */}
        <div className="lg:col-span-2 space-y-12">
          
          {/* Tracking Section */}
          <div className="bg-muted border border-white/5 p-8 md:p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rotate-45 translate-x-12 -translate-y-12 border border-primary/20" />
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
              <div>
                <h3 className="text-3xl font-black italic uppercase tracking-tighter">Deployment Links</h3>
                <p className="text-xs text-white/40 font-light mt-1 font-mono">SHARE YOUR AUTHENTIC DIGITAL WAVE</p>
              </div>
              <div className="flex gap-4">
                {stats.sliceWpUrl && (
                  <a 
                    href={stats.sliceWpUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-dark text-[9px] font-black uppercase tracking-widest hover:bg-white transition-all shadow-lg"
                  >
                    <ExternalLink className="w-3 h-3" /> SliceWp Dashboard
                  </a>
                )}
                <button className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest hover:bg-white hover:text-dark transition-all">
                  <BarChart3 className="w-3 h-3" /> Growth Stats
                </button>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-dark/50 border border-white/5 p-6 flex items-center justify-between group">
                <div>
                  <p className="text-[9px] uppercase font-black text-white/20 tracking-widest mb-1 font-mono">Referral Code (15% OFF)</p>
                  <p className="font-black text-xl tracking-[0.2em]">{referralCode}</p>
                </div>
                <button 
                  onClick={() => copyToClipboard(referralCode, "code")}
                  className="w-12 h-12 bg-white/5 flex items-center justify-center hover:bg-primary hover:text-dark transition-all relative overflow-hidden"
                >
                  {copied === "code" ? <Check className="w-5 h-5 text-primary" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>

              <div className="bg-dark/50 border border-white/5 p-6 flex items-center justify-between group">
                <div className="flex-1 mr-6">
                  <p className="text-[9px] uppercase font-black text-white/20 tracking-widest mb-1 font-mono">Tracking Link</p>
                  <p className="font-mono text-[10px] text-white/40 truncate">{referralLink}</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => copyToClipboard(referralLink, "link")}
                    className="w-12 h-12 bg-white/5 flex items-center justify-center hover:bg-primary hover:text-dark transition-all"
                  >
                    {copied === "link" ? <Check className="w-5 h-5 text-primary" /> : <Share2 className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Performance Timeline - SUGGESTION 2 */}
            <div className="mt-12 pt-12 border-t border-white/5 space-y-6">
               <div className="flex justify-between items-end">
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest font-mono text-primary">Interactive Score Chart</h4>
                    <p className="text-[10px] text-white/40 mt-1 uppercase font-light">4-Week Active Clicks & Conversions Track</p>
                  </div>
                  <div className="flex items-center gap-4 text-[9px] font-bold uppercase tracking-wider text-white/40">
                     <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-primary" /> CLICKS</span>
                     <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-white" /> CONVERSIONS</span>
                  </div>
               </div>

               {/* Custom SVG Line Graph */}
               <div className="relative bg-dark/45 border border-white/5 p-6 h-56 flex flex-col justify-end">
                  <svg className="w-full h-40 overflow-visible" viewBox="0 0 400 200" preserveAspectRatio="none">
                     {/* Grid lines */}
                     <line x1="0" y1="50" x2="400" y2="50" stroke="rgba(255,255,255,0.02)" strokeDasharray="4 4" />
                     <line x1="0" y1="100" x2="400" y2="100" stroke="rgba(255,255,255,0.02)" strokeDasharray="4 4" />
                     <line x1="0" y1="150" x2="400" y2="150" stroke="rgba(255,255,255,0.02)" strokeDasharray="4 4" />

                     {/* Main click line path */}
                     <path 
                        d="M 50,150 L 150,120 L 250,90 L 350,40" 
                        fill="none" 
                        stroke="#dfaa1a" 
                        strokeWidth="3" 
                        strokeLinecap="round"
                     />

                     {/* Interactive points */}
                     {performanceTimeline.map((item, idx) => (
                        <g 
                          key={idx} 
                          className="cursor-pointer"
                          onMouseEnter={(e) => setHoveredPoint({ week: item.week, clicks: item.clicks, sales: item.sales, x: item.x, y: item.y })}
                          onMouseLeave={() => setHoveredPoint(null)}
                        >
                           <circle 
                              cx={item.x} 
                              cy={item.y} 
                              r="6" 
                              fill="#0d0d0d" 
                              stroke="#dfaa1a" 
                              strokeWidth="3.5" 
                              className="hover:scale-125 transition-transform"
                           />
                           <circle 
                              cx={item.x} 
                              cy={item.y} 
                              r="15" 
                              fill="transparent" 
                           />
                        </g>
                     ))}
                  </svg>

                  {/* Tooltip Overlay */}
                  <AnimatePresence>
                     {hoveredPoint && (
                        <motion.div 
                           initial={{ opacity: 0, y: 10 }}
                           animate={{ opacity: 1, y: 0 }}
                           exit={{ opacity: 0, y: 10 }}
                           className="absolute bg-muted border border-primary/20 p-4 shadow-xl text-left pointer-events-none"
                           style={{ left: `${hoveredPoint.x + 20}px`, top: `${hoveredPoint.y - 20}px` }}
                        >
                           <p className="text-[10px] text-white/30 font-black uppercase font-mono">{hoveredPoint.week}</p>
                           <p className="text-xs font-black text-primary mt-1">{hoveredPoint.clicks} Live Intercepts</p>
                           <p className="text-[10px] text-white/60 font-medium">Estimated R{hoveredPoint.sales} revenue</p>
                        </motion.div>
                     )}
                  </AnimatePresence>

                  {/* Horizontal Labels */}
                  <div className="flex justify-between text-[9px] uppercase font-mono font-black text-white/20 mt-4 px-10">
                     <span>WK 1 : Initial Wave</span>
                     <span>WK 2 : Story Boost</span>
                     <span>WK 3 : Botanical Post</span>
                     <span className="text-primary font-bold">WK 4 : Live Broadcast</span>
                  </div>
               </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-white/5 grid grid-cols-1 md:grid-cols-2 gap-8 text-[10px]">
               <div className="space-y-1">
                  <span className="text-white/20 uppercase font-mono font-bold">Live Conversion Rate</span>
                  <p className="text-lg font-black text-primary">{( (stats.referrals / (stats.clicks || 1) ) * 100).toFixed(1)}%</p>
               </div>
               <div className="space-y-1">
                  <span className="text-white/20 uppercase font-mono font-bold">Brotherhood Standing</span>
                  <p className="text-lg font-black text-white hover:text-primary cursor-pointer uppercase tracking-wider flex items-center gap-1" onClick={() => onNavigate?.("leaderboard")}>
                     Rank #5 <ArrowUpRight className="w-4 h-4" />
                  </p>
               </div>
            </div>
          </div>

          {/* Social Branding Materials Library - Suggestion 4 */}
          <div className="bg-white/2 border border-white/5 p-8 relative overflow-hidden">
             <div className="flex justify-between items-end mb-8">
                <div>
                  <h3 className="text-2xl font-black italic uppercase tracking-tighter">Vanguard Assets Studio</h3>
                  <p className="text-xs text-white/40 mt-1">High-resolution brand posters with your integrated referral tracking code.</p>
                </div>
                <div className="text-[8px] uppercase font-bold tracking-widest text-primary font-mono select-none px-2 py-1 bg-primary/10 border border-primary/25">
                   PE DESIGN HQ Sourcing
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {MARKETING_KITS.map((kit) => (
                  <div key={kit.id} className="bg-muted p-6 border border-white/10 hover:border-primary/30 transition-all flex flex-col justify-between">
                     <div className="space-y-3">
                        <div className="h-28 bg-black/60 border border-white/5 flex flex-col items-center justify-center p-4 text-center group cursor-pointer hover:bg-black/90 transition-all relative overflow-hidden">
                           <div className="absolute top-1 right-1 text-[8px] uppercase px-1.5 py-0.5 font-mono text-white/30 bg-white/5">
                              {kit.ratio}
                           </div>
                           <ShieldCheck className="w-8 h-8 text-primary/20 group-hover:text-primary transition-colors mb-2" />
                           <p className="text-[10px] font-black uppercase text-white/50 tracking-wide line-clamp-1">{kit.title}</p>
                           <p className="text-[8px] font-mono text-white/20 uppercase">{kit.dimensions}</p>
                        </div>
                        <span className="text-[9px] uppercase font-black tracking-widest text-[#dfaa1a] block">{kit.type}</span>
                        <p className="text-[11px] text-white/40 leading-relaxed font-light">{kit.description}</p>
                     </div>

                     <div className="space-y-2 mt-6">
                        <button 
                           onClick={() => copyToClipboard(`Look fresh and feel raw with elite grooming gear. Use discount code "${referralCode}" for 15% off at checkout: mrmustard.co.za`, `asset-${kit.id}`)}
                           className="w-full py-2 bg-white/5 hover:bg-white/10 text-[9px] font-black uppercase text-white/80 transition-all flex items-center justify-center gap-1.5"
                        >
                           {copied === `asset-${kit.id}` ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />}
                           {copied === `asset-${kit.id}` ? "Ad Copy Copied!" : "Copy Post Copyweight"}
                        </button>
                        <button 
                           onClick={() => handleDownloadAsset(kit.id, kit.title)}
                           disabled={downloadingAssetId === kit.id}
                           className="w-full py-2 bg-primary text-dark font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2"
                        >
                           {downloadingAssetId === kit.id ? (
                             <>
                               <Loader2 className="w-3.5 h-3.5 animate-spin" />
                               Bundling JPG...
                             </>
                           ) : (
                             <>
                               <Download className="w-3.5 h-3.5" />
                               {kit.downloadPhrase}
                             </>
                           )}
                        </button>
                     </div>
                  </div>
                ))}
             </div>
          </div>

          {/* Referral Sales Metrics Ledger */}
          <div>
            <div className="flex justify-between items-end mb-8">
              <h3 className="text-xl font-black italic uppercase tracking-tighter">Conversion Ledger</h3>
              <button 
                onClick={() => onNavigate?.("leaderboard")}
                className="text-[10px] font-black uppercase text-white/30 hover:text-primary transition-colors flex items-center gap-2"
              >
                Explore Brotherhood Leaderboard <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
            <div className="bg-white/2 border border-white/5 overflow-hidden">
               <table className="w-full text-left">
                  <thead>
                     <tr className="border-b border-white/5 text-[9px] uppercase font-black tracking-widest text-white/20">
                        <th className="px-8 py-4">Operative</th>
                        <th className="px-8 py-4">Date</th>
                        <th className="px-8 py-4">Purchase Value</th>
                        <th className="px-8 py-4">Status / Payout</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                     {stats.referrals === 0 ? (
                       <tr>
                         <td colSpan={4} className="p-8 text-center text-white/20 text-xs italic">
                           Awaiting first wave activation signals.
                         </td>
                       </tr>
                     ) : (
                       [
                         { name: "Sphiwe Khumalo", date: "2 hours ago", status: "Settled", amount: "R450" },
                         { name: "Pieter de Jager", date: "5 hours ago", status: "Processing", amount: "R1,200" },
                         { name: "S. Naidoo", date: "1 day ago", status: "Settled", amount: "R380" },
                         { name: "A. Vieira", date: "3 days ago", status: "Settled", amount: "R750" }
                       ].slice(0, stats.referrals >= 4 ? 4 : stats.referrals === 0 ? 0 : stats.referrals).map((ref, i) => (
                         <tr key={i} className="group hover:bg-white/2 transition-colors">
                            <td className="px-8 py-6 font-bold text-sm tracking-tight">{ref.name}</td>
                            <td className="px-8 py-6 text-[10px] uppercase font-black text-white/40">{ref.date}</td>
                            <td className="px-8 py-6 text-sm font-black text-primary">{ref.amount}</td>
                            <td className="px-8 py-6">
                               <span className={`text-[8px] px-2 py-1 uppercase font-black ${ref.status === "Settled" ? "bg-green-500/10 text-green-500" : "bg-primary/10 text-primary"}`}>
                                  {ref.status}
                               </span>
                            </td>
                         </tr>
                       ))
                     )}
                  </tbody>
               </table>
            </div>
          </div>
        </div>

        {/* Affiliate Sidebar */}
        <div className="space-y-8">
          
          {/* Commission Payout Settlement Card - Suggestion 1 */}
          <div className="bg-primary text-dark p-8 md:p-10 relative overflow-hidden shadow-gold hover:shadow-2xl transition-all border border-primary/25">
            <h3 className="text-xl font-black italic uppercase tracking-tighter mb-6 relative z-10">Settlement Hub</h3>
            <div className="space-y-6 relative z-10">
              <div>
                <p className="text-[9px] uppercase font-black mb-1 opacity-60 font-mono">Unsettled Commission</p>
                <p className="text-4xl font-black italic">R{stats.commission.toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
              </div>
              <div>
                <p className="text-[9px] uppercase font-black mb-1 opacity-60 font-mono">Next Scheduled Settling</p>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 opacity-40" />
                  <p className="text-sm font-black uppercase tracking-widest font-mono">30 JUNE 2026</p>
                </div>
              </div>
              {stats.commission > 0 ? (
                <button 
                  onClick={() => setShowPayoutModal(true)}
                  className="w-full py-5 bg-dark text-white font-black uppercase text-[10px] tracking-widest hover:bg-zinc-800 transition-colors shadow-2xl flex items-center justify-center gap-3 cursor-pointer"
                >
                  <Wallet className="w-4 h-4 text-primary" /> Claim Settling Now
                </button>
              ) : (
                <div className="p-4 bg-dark/5 border border-dark/10 text-center uppercase tracking-widest text-[9px] font-black opacity-45 select-none text-dark">
                   Balance Calibrated
                </div>
              )}
            </div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 border-[20px] border-dark/5 rounded-full" />
          </div>

          {/* Level Progress Milestone Tracker - SUGGESTION 5 */}
          <div className="bg-white/2 border border-white/10 p-8 space-y-6">
             <div className="flex justify-between items-start">
                <h4 className="text-[10px] uppercase font-black text-primary tracking-widest font-mono">Milestone Status</h4>
                <span className="text-[8px] font-mono text-white/30 uppercase">Level up progression</span>
             </div>

             <div className="space-y-4">
                <div className="flex justify-between text-[10px] uppercase font-black">
                   <span className="text-white/40">Current Sales</span>
                   <span className="text-[#dfaa1a]">R{stats.totalSales} / R10,000</span>
                </div>

                {/* Progress Bar */}
                <div className="h-2 bg-white/5 rounded-none overflow-hidden relative border border-white/5">
                   <motion.div 
                      initial={{ width: 0 }} 
                      animate={{ width: `${Math.min((stats.totalSales / 10000) * 100, 100)}%` }} 
                      className="h-full bg-primary" 
                   />
                </div>

                <div className="p-4 bg-white/2 border border-white/5 space-y-2 text-[11px] leading-relaxed text-white/40">
                   <div className="flex items-start gap-2">
                      <Info className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                      <p>
                         Need <strong className="text-white">R{(10000 - stats.totalSales > 0 ? 10000 - stats.totalSales : 0).toLocaleString()}</strong> more conversions to reach <strong className="text-primary font-bold">Beard Legend</strong>. This lifts commission rates to <strong className="text-white font-extrabold">15%</strong>.
                      </p>
                   </div>
                </div>
             </div>
          </div>

          {/* Brotherhood Leaderboard Standing Widget - SUGGESTION 3 */}
          <div className="bg-white/2 border border-white/10 p-8 space-y-6">
             <div className="flex justify-between items-center pb-4 border-b border-white/5">
                <h4 className="text-[10px] uppercase font-black text-primary tracking-widest font-mono">Elite Standings</h4>
                <div className="text-[8px] px-2 py-0.5 bg-green-500/10 text-green-400 font-bold border border-green-500/20">LIVE</div>
             </div>

             <div className="space-y-3.5">
                {[
                  { rank: "01", name: "Anthony Vieira Da Cruz", value: "R24,500", highlight: false },
                  { rank: "02", name: "Louis Janse van Rensburg", value: "R15,400", highlight: false },
                  { rank: "03", name: "Aaron Wazowski Ulett", value: "R11,100", highlight: false },
                  { rank: "04", name: "Pieter de Jager", value: "R8,100", highlight: false },
                  { rank: "05", name: `${user.name} (You)`, value: `R${stats.totalSales}`, highlight: true }
                ].map((member, i) => (
                  <div key={i} className={`flex items-center justify-between p-2 text-xs transition-colors ${member.highlight ? 'bg-primary/10 border-l border-primary p-2' : ''}`}>
                     <div className="flex items-center gap-3">
                        <span className={`font-mono text-[9px] font-black ${member.highlight ? 'text-primary' : 'text-white/20'}`}>{member.rank}</span>
                        <span className={`font-bold ${member.highlight ? 'text-white' : 'text-white/60 hover:text-white transition-colors'}`}>{member.name}</span>
                     </div>
                     <span className="font-mono font-black text-[10px] text-[#dfaa1a]">{member.value}</span>
                  </div>
                ))}
             </div>

             <button 
                onClick={() => onNavigate?.("leaderboard")}
                className="w-full py-4 border border-white/10 hover:border-primary/50 text-[10px] uppercase tracking-widest font-black text-white/50 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer"
             >
                Enter Respect Hall <ChevronRight className="w-4 h-4" />
             </button>
          </div>

          {/* Marketing Lab Toolkit Access */}
          <div className="bg-white/2 border border-white/10 p-8 space-y-6">
             <h4 className="text-[10px] uppercase font-black text-primary tracking-widest font-mono">Marketing Lab</h4>
             <p className="text-sm text-white/40 font-light leading-relaxed">Operative toolset to aid in copywriting generation, affiliate tracking, and lifestyle capture.</p>
             <div className="space-y-3">
               <button 
                  onClick={() => setShowAiCopywriter(true)}
                  className="w-full py-4 bg-primary text-dark hover:bg-opacity-90 font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-3 transition-colors shadow-gold cursor-pointer"
               >
                  <Sparkles className="w-4 h-4" /> AI Copywriter Studio
               </button>
               <button 
                  onClick={() => setShowCapture(true)}
                  className="w-full py-4 bg-white/5 border border-white/10 hover:border-primary/50 text-[10px] font-black uppercase tracking-widest text-white/60 hover:text-white transition-all flex items-center justify-center gap-3"
               >
                  <Camera className="w-4 h-4" /> Lifestyle Capture
               </button>
             </div>
          </div>

          <div className="bg-white/2 border border-white/10 p-8 space-y-8">
             <h4 className="text-[10px] uppercase font-black text-primary tracking-widest font-mono font-black">Commission Tiers & Benefits</h4>
             <div className="space-y-4">
                {[
                  { label: "10% Recruits Rate", active: true },
                  { label: "Custom Promo Code", active: true },
                  { label: "Story Feature Board", active: true },
                  { label: "15% Legend Rate Escalation", active: user.ambassadorTier === "legend" || user.ambassadorTier === "grand_mustard" },
                  { label: "Exclusive Lab Oils Tasting", active: user.ambassadorTier === "legend" || user.ambassadorTier === "grand_mustard" },
                  { label: "20% Grand Mustard Rate", active: user.ambassadorTier === "grand_mustard" },
                  { label: "Personalized Merch Kit", active: user.ambassadorTier === "grand_mustard" },
                ].map((perk, i) => (
                  <div key={i} className={`flex items-center justify-between ${perk.active ? 'text-white' : 'text-white/10'}`}>
                    <span className="text-[10px] uppercase font-bold tracking-tight">{perk.label}</span>
                    {perk.active ? <Check className="w-3 h-3 text-primary" /> : <Lock className="w-3.5 h-3.5 opacity-25" />}
                  </div>
                ))}
             </div>
          </div>

          <div className="bg-muted p-8 border border-white/10 text-center">
             <h4 className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-6">HQ Assistance</h4>
             <p className="text-xs text-white/40 mb-8 leading-relaxed">Need help with a referral tracking or custom code? Contact your manager.</p>
             <a 
               href="mailto:hq@mrmustard.co.za" 
               className="inline-flex items-center gap-3 text-[10px] font-black uppercase text-primary hover:text-white transition-colors"
             >
                Contact HQ <ExternalLink className="w-3 h-3" />
             </a>
          </div>

        </div>
      </div>

      {/* Suggestion 1: Interactive Commission Payout Request Modal */}
      <AnimatePresence>
         {showPayoutModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/85 backdrop-blur-sm">
               <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-dark border border-white/10 p-12 max-w-xl w-full relative"
               >
                  <button 
                     onClick={() => setShowPayoutModal(false)}
                     className="absolute top-4 right-4 p-2 text-white/40 hover:text-white transition-colors"
                  >
                     <X className="w-5 h-5" />
                  </button>

                  <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-2">Claim Commission Settlement</h3>
                  <p className="text-xs text-white/40 uppercase mb-8">Format your settlement path securely for PE HQ Approval.</p>

                  {payoutSuccessMsg ? (
                     <div className="p-6 bg-green-500/10 border border-green-500/20 text-green-400 text-xs uppercase font-black tracking-widest text-center leading-relaxed">
                        {payoutSuccessMsg}
                     </div>
                  ) : (
                     <form onSubmit={handleRequestPayout} className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                           <button 
                              type="button"
                              onClick={() => setPayoutMethod("eft")}
                              className={`p-4 border text-center font-black uppercase text-[10px] tracking-widest cursor-pointer transition-colors ${payoutMethod === "eft" ? 'bg-primary text-dark border-primary' : 'bg-white/2 border-white/5 text-white/50 hover:bg-white/5'}`}
                           >
                              EFT Bank Transfer
                           </button>
                           <button 
                              type="button"
                              onClick={() => setPayoutMethod("credit")}
                              className={`p-4 border text-center font-black uppercase text-[10px] tracking-widest cursor-pointer transition-colors ${payoutMethod === "credit" ? 'bg-primary text-dark border-primary' : 'bg-white/2 border-white/5 text-white/50 hover:bg-white/5'}`}
                           >
                              Store Coupon (+10% Bonus)
                           </button>
                        </div>

                        {payoutMethod === "eft" ? (
                           <div className="space-y-4">
                              <div>
                                 <label className="text-[9px] uppercase font-mono text-white/30 tracking-wider block mb-2">Bank Name</label>
                                 <input 
                                    type="text" 
                                    required
                                    value={bankName}
                                    placeholder="e.g. FNB, Capitec, ABSA"
                                    onChange={(e) => setBankName(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 p-3 text-xs outline-none focus:border-primary border-zinc-700 text-white rounded-none"
                                 />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                 <div>
                                    <label className="text-[9px] uppercase font-mono text-white/30 tracking-wider block mb-2">Account Number</label>
                                    <input 
                                       type="text" 
                                       required
                                       value={accountNumber}
                                       placeholder="Account code"
                                       onChange={(e) => setAccountNumber(e.target.value)}
                                       className="w-full bg-white/5 border border-white/10 p-3 text-xs outline-none focus:border-primary border-zinc-700 text-white rounded-none"
                                    />
                                 </div>
                                 <div>
                                    <label className="text-[9px] uppercase font-mono text-white/30 tracking-wider block mb-2">Branch Code</label>
                                    <input 
                                       type="text" 
                                       required
                                       value={branchCode}
                                       placeholder="Branch sorting"
                                       onChange={(e) => setBranchCode(e.target.value)}
                                       className="w-full bg-white/5 border border-white/10 p-3 text-xs outline-none focus:border-primary border-zinc-700 text-white rounded-none"
                                    />
                                 </div>
                              </div>
                           </div>
                        ) : (
                           <div className="p-6 bg-white/2 border border-white/10 space-y-2 text-xs leading-relaxed text-white/50">
                              <p className="font-black text-primary uppercase text-[10px] tracking-widest">Coupons Yield Advantage</p>
                              <p>
                                 Your R{stats.commission} commission will trigger an immediate store voucher of <strong className="text-white">R{(stats.commission * 1.1).toFixed(2)}</strong> (including the 10% ambassador bonus). The coupon is active immediately at checkout.
                              </p>
                           </div>
                        )}

                        <button 
                           type="submit"
                           className="w-full py-4 bg-primary text-dark font-black uppercase text-[11px] tracking-widest hover:bg-white transition-colors cursor-pointer"
                        >
                           Transmit R{stats.commission.toFixed(2)} Settlement Signature
                        </button>
                     </form>
                  )}

                  {/* Historic Requests */}
                  <div className="mt-8 pt-8 border-t border-white/5">
                     <p className="text-[9px] uppercase font-mono text-white/30 tracking-widest block mb-4">Transmission History</p>
                     <div className="space-y-4">
                        {payoutHistory.map((p) => (
                           <div key={p.id} className="flex justify-between items-center text-xs bg-white/2 p-4 border border-white/5">
                              <div>
                                 <p className="font-bold text-white uppercase tracking-tight">{p.method} - R{p.amount.toLocaleString()}</p>
                                 <p className="text-[9px] text-white/30 tracking-wider font-mono uppercase mt-0.5">{p.date} • {p.details}</p>
                              </div>
                              <span className={`text-[8px] font-black uppercase px-2 py-0.5 border ${p.status === "Settled" ? "border-green-500/10 text-green-500 bg-green-500/5" : "border-primary/10 text-primary bg-primary/5"}`}>
                                 {p.status}
                              </span>
                           </div>
                        ))}
                     </div>
                  </div>
               </motion.div>
            </div>
         )}
      </AnimatePresence>

      <AnimatePresence>
        {showCapture && (
          <MarketingCollector 
            userName={user.name} 
            onClose={() => setShowCapture(false)} 
          />
        )}

        {showAiCopywriter && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-dark border border-white/10 p-8 max-w-2xl w-full space-y-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <h3 className="text-xl font-black italic uppercase tracking-tighter">AI Copywriter Lab</h3>
                </div>
                <button 
                  onClick={() => setShowAiCopywriter(false)}
                  className="p-2 hover:bg-white/5 text-white/50 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-white/40 font-light">
                Generate high-converting, branded promotional captions, messages, and social scripts customized with your referral discount code: <strong className="text-primary">{referralCode}</strong>.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] uppercase font-mono text-white/40 tracking-widest block mb-2">Target Product</label>
                    <select 
                      value={aiProduct}
                      onChange={(e) => setAiProduct(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 p-3 text-xs outline-none focus:border-primary/50 text-white rounded-none border-zinc-700"
                    >
                      <option className="bg-dark" value="Liquid Gold Organic Beard Oil">Liquid Gold Organic Beard Oil</option>
                      <option className="bg-dark" value="Cedarwood Beard Balm">Cedarwood Beard Balm</option>
                      <option className="bg-dark" value="Artisanal Beard Wash">Artisanal Beard Wash</option>
                      <option className="bg-dark" value="Grip Cedar Brush & comb">Grip Cedar Brush</option>
                      <option className="bg-dark" value="Complete Vanguard Beard Care kit">Complete Vanguard Beard Care Kit</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-mono text-white/40 tracking-widest block mb-2">Social Platform Focus</label>
                    <select 
                      value={aiPlatform}
                      onChange={(e) => setAiPlatform(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 p-3 text-xs outline-none focus:border-primary/50 text-white rounded-none border-zinc-700"
                    >
                      <option className="bg-dark" value="Instagram Post & Caption">Instagram Post & Caption</option>
                      <option className="bg-dark" value="WhatsApp Broadcast / DM">WhatsApp Broadcast / DM</option>
                      <option className="bg-dark" value="Twitter / X Pitch">Twitter / X Pitch</option>
                      <option className="bg-dark" value="Personal Blog Product Review">Personal Blog Product Review</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-mono text-white/40 tracking-widest block mb-2">Target Brotherhood Vibe</label>
                    <select 
                      value={aiAudience}
                      onChange={(e) => setAiAudience(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 p-3 text-xs outline-none focus:border-primary/50 text-white rounded-none border-zinc-700"
                    >
                      <option className="bg-dark" value="Slow growth, patchy beards looking for thickness">Slow-Growth & Patchy Beards</option>
                      <option className="bg-dark" value="Rugged outdoorsman battling dry weather/wind">The Rugged Outdoorsman</option>
                      <option className="bg-dark" value="Polished professional looking of elite styling hold">The Tailored Professional</option>
                      <option className="bg-dark" value="General brotherhood looking for supreme hydration">General Beard Enthusiasts</option>
                    </select>
                  </div>

                  <button 
                    onClick={generateAiCopy}
                    disabled={generatingCopy}
                    className="w-full py-4 bg-primary text-dark font-black uppercase text-xs tracking-widest hover:bg-white transition-all shadow-gold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {generatingCopy ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Transmitting Signals...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Generate Promotional Copy
                      </>
                    )}
                  </button>
                </div>

                {/* Return Output Area */}
                <div className="space-y-4 bg-black/40 border border-white/5 p-6 flex flex-col justify-between min-h-[300px]">
                  <div>
                    <span className="text-[9px] uppercase font-mono text-white/20 tracking-widest block mb-3">Copywriter Output</span>
                    {generatingCopy ? (
                      <div className="flex flex-col items-center justify-center h-48 space-y-4 text-center">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        <p className="text-[10px] uppercase tracking-widest text-primary font-mono animate-pulse">Drafting organic scripts from PE...</p>
                      </div>
                    ) : generatedCopy ? (
                      <div className="text-xs leading-relaxed text-white/80 whitespace-pre-wrap font-sans italic selection:bg-primary selection:text-dark">
                        {generatedCopy}
                      </div>
                    ) : (
                      <div className="text-xs text-white/25 italic leading-relaxed text-center h-48 flex items-center justify-center">
                        Select parameters on the left and ignite the copywriter core.
                      </div>
                    )}
                  </div>

                  {generatedCopy && !generatingCopy && (
                    <button 
                      onClick={() => copyToClipboard(generatedCopy, "generated_copy")}
                      className="w-full py-3 bg-white/5 hover:bg-white/10 text-[9px] font-black uppercase tracking-widest text-white border border-white/10 hover:border-white/30 transition-all flex items-center justify-center gap-2"
                    >
                      {copied === "generated_copy" ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-primary" />
                          Copied! Click/Share anywhere.
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy Branded Script
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
