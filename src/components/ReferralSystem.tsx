import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, 
  Gift, 
  Share2, 
  Copy, 
  Check, 
  Trophy, 
  Zap, 
  ChevronRight,
  ShieldCheck,
  Instagram,
  Twitter,
  Facebook,
  Award
} from "lucide-react";

interface Reward {
  id: string;
  points: number;
  discount: string;
  code: string;
  description: string;
}

const REWARDS: Reward[] = [
  { id: "1", points: 500, discount: "15% OFF", code: "COMMAND15", description: "Standard tactical discount for inventory restock." },
  { id: "2", points: 1200, discount: "30% OFF", code: "COMMAND30", description: "Advanced intelligence discount for long-term loyalty." },
  { id: "3", points: 2500, discount: "FREE OIL", code: "FREEOIL", description: "Redeem for a complimentary Mr Mustard Beard Oil." },
];

export default function ReferralSystem({ userId, user }: { userId: string; user?: any }) {
  const isStockist = user?.role === "stockist";
  const [copied, setCopied] = useState(false);
  const [points, setPoints] = useState(850); // Mock starting points
  const [redeemedCode, setRedeemedCode] = useState<string | null>(null);

  const referralLink = `https://mrmustard.app/join?ref=${userId}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRedeem = (reward: Reward) => {
    if (points >= reward.points) {
      setPoints(prev => prev - reward.points);
      setRedeemedCode(reward.code);
    }
  };

  if (isStockist) {
    return (
      <div className="space-y-8 max-w-4xl mx-auto bg-dark border border-amber-500/20 p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-6">
          <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
            <Gift className="w-8 h-8" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black text-amber-500 tracking-[0.4em] block mb-2">B2B Trade Exclusions Matrix</span>
            <h2 className="text-4xl font-black italic uppercase tracking-tight text-white leading-none mb-4">
              Points and Rewards Are <br/>
              <span className="text-amber-500/60 font-serif font-light">Not Eligible on Stockist Accounts</span>
            </h2>
            <p className="text-white/50 text-sm leading-relaxed max-w-2xl font-light">
              As an authorized wholesale partner, your account operates under high trade discount sheets (averaging over 50% margin) and custom bulk pricing systems. 
              As a result, stockists do not qualify for general B2C point accrual, coupon redemption, or the consumer referral XP loyalty points program. 
            </p>
          </div>

          <div className="border-t border-white/5 pt-6 space-y-4">
            <p className="text-[11px] font-mono text-white/40 uppercase tracking-wider">
              &bull; TRADE BENEFITS ACTIVATED UNDER B2B AGREEMENT:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono text-white/60">
              <li className="flex items-center gap-2">✓ Wholesale Apothecary Trade Pricelist Active</li>
              <li className="flex items-center gap-2">✓ In-Store Promotional QR Flyers Provided</li>
              <li className="flex items-center gap-2">✓ Free Marketing Geofenced Advertising Feed</li>
              <li className="flex items-center gap-2">✓ Density Limitations: Town Exclusivity Active</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-16">
      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 bg-gradient-to-br from-primary/20 to-dark border border-primary/20 p-10 relative overflow-hidden">
           <div className="relative z-10">
              <span className="text-[10px] uppercase font-black text-primary tracking-[0.4em] mb-4 block">Command Presence</span>
              <h2 className="text-5xl font-black italic uppercase tracking-tighter mb-6">Recruit Your <br/> Brotherhood</h2>
              <p className="text-white/60 max-w-md font-light leading-relaxed mb-8">
                The Mr Mustard brand is built on brotherhood. Expand our reach by inviting your inner circle. Every successful enlistment earns you 200 Loyalty Points.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                 <div className="w-full bg-dark/50 border border-white/5 p-4 font-mono text-xs text-white/40 flex justify-between items-center group">
                    <span className="truncate">{referralLink}</span>
                    <button onClick={copyToClipboard} className="text-primary hover:text-white transition-colors">
                       {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                 </div>
                 <button className="w-full sm:w-auto px-8 py-4 bg-primary text-dark font-black uppercase text-[10px] tracking-widest hover:bg-white transition-all shadow-gold whitespace-nowrap">
                    Share Link
                 </button>
              </div>
           </div>
           <Users className="absolute -right-12 -bottom-12 w-64 h-64 text-white/5 pointer-events-none" />
        </div>

        <div className="bg-muted p-10 border border-white/5 flex flex-col justify-center items-center text-center">
           <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20 mb-6 shadow-[0_0_30px_rgba(212,175,55,0.1)]">
              <Trophy className="w-8 h-8 text-primary" />
           </div>
           <p className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-2">Available Credits</p>
           <p className="text-5xl font-black italic text-white mb-2">{points}</p>
           <p className="text-xs text-primary font-bold">Loyalty Points</p>
        </div>
      </div>

      {/* Command Intel Callout */}
      <div className="bg-primary/5 border border-primary/20 p-8 flex flex-col md:flex-row items-center justify-between gap-8">
         <div className="flex items-center gap-6">
            <div className="w-12 h-12 bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
               <Award className="w-6 h-6" />
            </div>
            <div>
               <h4 className="text-lg font-black uppercase italic tracking-tight">The Path to Elite Status</h4>
               <p className="text-xs text-white/40 font-light">Sharing is only the first step. Maintain consistency and growth to unlock the Ambassador tier.</p>
            </div>
         </div>
         <button className="text-[10px] font-black uppercase tracking-widest text-primary border border-primary/30 px-6 py-2 hover:bg-primary hover:text-dark transition-all">
            View Elite Requirements
         </button>
      </div>

      {/* Rewards Catalog */}
      <div className="space-y-8">
         <div className="flex items-center justify-between border-b border-white/5 pb-6">
            <h3 className="text-2xl font-black uppercase italic tracking-tight">Reward Arsenal</h3>
            <div className="flex gap-4">
               <div className="flex items-center gap-2 text-white/30 text-[10px] uppercase font-black tracking-widest">
                  <ShieldCheck className="w-4 h-4" /> Secure Redemption
               </div>
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {REWARDS.map((reward) => (
              <div key={reward.id} className="bg-white/2 border border-white/5 p-8 group hover:border-primary/30 transition-all flex flex-col">
                 <div className="flex justify-between items-start mb-6">
                    <div className="w-12 h-12 bg-white/5 flex items-center justify-center border border-white/10 text-primary">
                       <Gift className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-black text-white/30">{reward.points} PTS</span>
                 </div>
                 <h4 className="text-2xl font-black italic tracking-tighter text-white mb-2 uppercase">{reward.discount}</h4>
                 <p className="text-xs text-white/40 font-light mb-8 flex-grow">{reward.description}</p>
                 
                 <button 
                  disabled={points < reward.points}
                  onClick={() => handleRedeem(reward)}
                  className={`w-full py-4 font-black uppercase text-[10px] tracking-widest transition-all ${
                    points >= reward.points 
                      ? "bg-white/5 border border-white/10 text-white hover:bg-primary hover:text-dark" 
                      : "bg-transparent border border-white/5 text-white/10 cursor-not-allowed"
                  }`}
                 >
                    {points >= reward.points ? "Exfiltrate Reward" : "Insufficent Funds"}
                 </button>
              </div>
            ))}
         </div>
      </div>

      {/* Redemption Code Overlay */}
      <AnimatePresence>
        {redeemedCode && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-dark/95"
          >
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="bg-muted border border-primary/30 p-12 max-w-md w-full text-center relative overflow-hidden"
             >
                <div className="absolute top-0 left-0 w-full h-1 bg-primary" />
                <Zap className="w-16 h-16 text-primary mx-auto mb-8" />
                <h2 className="text-3xl font-black uppercase italic mb-4">Code Redeemed</h2>
                <p className="text-white/40 text-sm mb-8">Your tactical discount code has been generated. Use it at checkout to apply your loyalty credit.</p>
                <div className="p-6 bg-dark border border-white/5 font-mono text-2xl tracking-[0.4em] font-black text-primary mb-8 select-all">
                   {redeemedCode}
                </div>
                <button 
                  onClick={() => setRedeemedCode(null)}
                  className="w-full py-5 bg-primary text-dark font-black uppercase text-xs tracking-[0.2em] shadow-gold hover:bg-white transition-all"
                >
                  Return to Command
                </button>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sharing Socials */}
      <div className="pt-8 border-t border-white/5">
        <p className="text-[10px] uppercase font-black text-white/20 tracking-widest text-center mb-8 italic">Share via Classified Channels</p>
        <div className="flex justify-center gap-12">
           <button className="flex items-center gap-3 text-white/40 hover:text-primary transition-colors group">
              <Instagram className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Instagram</span>
           </button>
           <button className="flex items-center gap-3 text-white/40 hover:text-primary transition-colors group">
              <Twitter className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Twitter / X</span>
           </button>
           <button className="flex items-center gap-3 text-white/40 hover:text-primary transition-colors group">
              <Facebook className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Facebook</span>
           </button>
        </div>
      </div>
    </div>
  );
}
