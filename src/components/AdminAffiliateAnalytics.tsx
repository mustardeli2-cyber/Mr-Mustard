import React, { useState, useEffect } from "react";
import { collection, query, onSnapshot, orderBy, updateDoc, doc, getDocs, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Users, TrendingUp, DollarSign, MousePointer2, UserCheck, ShieldCheck, Edit2, MoreHorizontal, Check, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AffiliateStat {
  id: string;
  userId: string;
  clicks: number;
  conversions: number;
  revenue: number;
  referralCode: string;
  sliceWpUrl?: string;
  lastUpdated: any;
  // Extra fields we might fetch
  tier?: string;
  userName?: string;
}

export default function AdminAffiliateAnalytics() {
  const [stats, setStats] = useState<AffiliateStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTier, setEditingTier] = useState<{ userId: string, currentTier: string } | null>(null);

  useEffect(() => {
    // We need to join user data with stats. For demo efficiency, we'll fetch all users with 'ambassador' role.
    const fetchData = async () => {
      const usersSnap = await getDocs(query(collection(db, "users"), where("role", "==", "ambassador")));
      const usersData = usersSnap.docs.reduce((acc, doc) => {
        acc[doc.id] = doc.data();
        return acc;
      }, {} as Record<string, any>);

      const q = query(collection(db, "affiliate_analytics"));
      const unsub = onSnapshot(q, (snap) => {
        const enrichedStats = snap.docs.map(d => {
          const data = d.data();
          return {
            id: d.id,
            ...data,
            tier: usersData[data.userId]?.ambassadorTier || "recruit",
            userName: usersData[data.userId]?.name || `Operative ${data.userId.substring(0,4)}`
          } as AffiliateStat;
        });
        setStats(enrichedStats);
        setLoading(false);
      });
      return unsub;
    };

    const unsubPromise = fetchData();
    return () => { unsubPromise.then(unsub => unsub?.()); };
  }, []);

  const handleUpdateTier = async (userId: string, newTier: string) => {
    const commissionRates: Record<string, number> = {
      recruit: 10,
      legend: 15,
      grand_mustard: 20
    };

    try {
      await updateDoc(doc(db, "users", userId), {
        ambassadorTier: newTier,
        commissionRate: commissionRates[newTier]
      });
      setEditingTier(null);
    } catch (err) {
      console.error("Failed to reassign sector tier:", err);
    }
  };

  const getTierLabel = (tier?: string) => {
    switch(tier) {
      case "grand_mustard": return "Grand Mustard";
      case "legend": return "Beard Legend";
      default: return "Bearded Recruit";
    }
  };

  const totalRevenue = stats.reduce((acc, curr) => acc + curr.revenue, 0);
  const totalClicks = stats.reduce((acc, curr) => acc + curr.clicks, 0);
  const totalConversions = stats.reduce((acc, curr) => acc + curr.conversions, 0);

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-[10px] uppercase font-black text-primary tracking-widest flex items-center gap-2 mb-2">
          <ShieldCheck className="w-3 h-3" /> HQ Intelligence
        </h3>
        <h4 className="text-3xl font-black italic uppercase tracking-tighter text-white">Global Ambassador Network</h4>
      </div>

      {/* Aggregate Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "Network Revenue", value: `R ${totalRevenue.toLocaleString()}`, icon: DollarSign, color: "text-green-400" },
          { label: "Total Intercepts (Clicks)", value: totalClicks, icon: MousePointer2, color: "text-blue-400" },
          { label: "Sector Conversions", value: totalConversions, icon: TrendingUp, color: "text-primary" }
        ].map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={stat.label}
            className="bg-muted border border-white/5 p-8 relative overflow-hidden group"
          >
            <stat.icon className={`w-8 h-8 ${stat.color} opacity-20 absolute -right-2 -top-2 scale-150 group-hover:scale-110 transition-transform`} />
            <p className="text-[10px] uppercase font-black text-white/20 tracking-widest mb-1">{stat.label}</p>
            <p className={`text-4xl font-black italic uppercase tracking-tighter ${stat.color}`}>{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Ambassador List */}
      <div className="bg-muted border border-white/5 overflow-hidden">
        <div className="p-6 border-b border-white/5 bg-white/5">
          <h5 className="text-[10px] uppercase font-black tracking-widest text-white/60">Active Operatives</h5>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] uppercase font-black tracking-widest text-white/20 border-b border-white/5">
                <th className="p-6">Operative</th>
                <th className="p-6">Ambassador Level</th>
                <th className="p-6">Referral Code</th>
                <th className="p-6">Intercepts</th>
                <th className="p-6">Revenue Yield</th>
                <th className="p-6"></th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {stats.map((stat) => (
                <tr key={stat.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 border border-primary/20 flex items-center justify-center">
                        <Users className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-bold text-white uppercase group-hover:text-primary transition-colors">{stat.userName}</p>
                        <p className="text-[10px] text-white/20 font-mono">UID: {stat.userId.substring(0,8)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-black uppercase tracking-tighter px-2 py-0.5 border ${
                        stat.tier === 'grand_mustard' ? 'border-amber-500 text-amber-500' : 
                        stat.tier === 'legend' ? 'border-primary text-primary' : 'border-blue-400 text-blue-400'
                      }`}>
                        {getTierLabel(stat.tier)}
                      </span>
                      <button 
                        onClick={() => setEditingTier({ userId: stat.userId, currentTier: stat.tier || "recruit" })}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-white text-white/20"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="p-6 font-mono text-white/40">{stat.referralCode}</td>
                  <td className="p-6 font-mono text-white">{stat.clicks} <span className="text-[8px] text-white/20">Clicks</span></td>
                  <td className="p-6 font-mono text-primary">R {stat.revenue.toLocaleString()}</td>
                  <td className="p-6 text-right">
                    <button className="text-white/10 hover:text-white transition-colors">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {stats.length === 0 && !loading && (
                <tr>
                  <td colSpan={5} className="p-12 text-center">
                    <p className="text-[10px] uppercase font-black text-white/10 tracking-widest">No active affiliate transmissions found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {editingTier && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-muted border border-white/10 p-12 max-w-lg w-full relative"
            >
              <button 
                onClick={() => setEditingTier(null)}
                className="absolute top-4 right-4 p-2 text-white/20 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h4 className="text-2xl font-black italic uppercase tracking-tighter mb-2">Reassign Sector Tier</h4>
              <p className="text-sm text-white/40 font-light mb-8">Elevate or demote operative status. This will automatically adjust their commission parameters.</p>

              <div className="space-y-4">
                {[
                  { id: "recruit", label: "Bearded Recruit", rate: 10, color: "text-blue-400" },
                  { id: "legend", label: "Beard Legend", rate: 15, color: "text-primary" },
                  { id: "grand_mustard", label: "Grand Mustard", rate: 20, color: "text-amber-500" }
                ].map((t) => (
                  <button 
                    key={t.id}
                    onClick={() => handleUpdateTier(editingTier.userId, t.id)}
                    className={`w-full p-6 border text-left flex justify-between items-center transition-all ${
                      editingTier.currentTier === t.id 
                        ? 'bg-white/5 border-primary' 
                        : 'bg-white/2 border-white/5 hover:border-white/20'
                    }`}
                  >
                    <div>
                      <p className={`font-black uppercase italic tracking-widest ${t.color}`}>{t.label}</p>
                      <p className="text-[10px] text-white/20 font-black uppercase mt-1">{t.rate}% Base Commission</p>
                    </div>
                    {editingTier.currentTier === t.id && <Check className="w-5 h-5 text-primary" />}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
