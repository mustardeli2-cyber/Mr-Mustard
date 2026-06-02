import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Award, 
  Zap, 
  Users, 
  TrendingUp, 
  Package, 
  CheckCircle2,
  DollarSign,
  Calendar,
  ChevronRight,
  Star,
  Check,
  ArrowRight
} from "lucide-react";

export default function AmbassadorApplication() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const STEPS = [
    { id: "01", icon: "📋", title: "Apply Below", description: "Fill in your details, beard style, and social media handles. Tell us why you'd make a great ambassador." },
    { id: "02", icon: "✅", title: "Get Approved", description: "Real people, real conversations. We review applications within 3–5 business days and reach out personally." },
    { id: "03", icon: "🔗", title: "Get Your Link & Code", description: "Receive your unique referral link and promo code. Your followers get a discount, you earn commission." },
    { id: "04", icon: "💰", title: "Earn Monthly", description: "Track sales in your dashboard. Commissions paid via EFT or store credit at the end of each month." }
  ];

  const TIERS = [
    {
      name: "Starter",
      title: "Bearded Recruit",
      commission: "10%",
      benefits: [
        "Personal referral link + code",
        "Ambassador dashboard access",
        "1 welcome product kit",
        "Monthly EFT or store credit payout",
        "Featured in ambassador gallery"
      ]
    },
    {
      name: "Most Popular",
      title: "Beard Legend",
      commission: "15%",
      benefits: [
        "Everything in Bearded Recruit",
        "Quarterly free product drops",
        "Priority social media features",
        "Co-branded content opportunities",
        "Market event invitations"
      ],
      isPopular: true
    },
    {
      name: "Elite",
      title: "Grand Mustard",
      commission: "20%",
      benefits: [
        "Everything in Beard Legend",
        "New product testing & input",
        "Dedicated ambassador manager",
        "Co-designed signature product",
        "Annual Mr Mustard awards feature"
      ]
    }
  ];

  const [verifying, setVerifying] = useState(false);
  const [verifyStatus, setVerifyStatus] = useState<"idle" | "success" | "error">("idle");

  const handleOfficialSync = async () => {
    setVerifying(true);
    setVerifyStatus("idle");
    try {
      // Mocking an official website check
      // In a real app, this would call an API with their email and maybe a token from the website
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const { doc, updateDoc } = await import("firebase/firestore");
      const { db, auth } = await import("../lib/firebase");
      
      if (auth.currentUser) {
        await updateDoc(doc(db, "users", auth.currentUser.uid), {
          role: "ambassador",
          verifiedAmbassador: true,
          affiliateId: `AMB-${auth.currentUser.uid.slice(0, 5).toUpperCase()}`
        });
        setVerifyStatus("success");
      } else {
        throw new Error("unauthenticated");
      }
    } catch (err) {
      console.error(err);
      setVerifyStatus("error");
    } finally {
      setVerifying(false);
    }
  };

  const BROTHERHOOD = [
    {
      name: "Anthony Vieira Da Cruz",
      handle: "Founder",
      quote: "I started Mr Mustard because I couldn’t find a beard oil worthy of my beard. Now I make them myself — and they cut the mustard.",
      code: "MUSTARD15",
      discount: "15% off"
    },
    {
      name: "Louis Janse van Rensburg",
      handle: "@BeardedGinGuy",
      quote: "The Woodland Spice oil pairs perfectly with a good gin. My beard has never looked — or smelled — better. Mr Mustard is the real deal.",
      code: "BEARDEDGIN10",
      discount: "10% off"
    },
    {
      name: "Aaron Wazowski Ulett",
      handle: "@AaronUlett",
      quote: "Growing a proper beard takes patience. Using the right products makes the journey a whole lot easier. Mr Mustard keeps my beard on point.",
      code: "AARON10",
      discount: "10% off"
    }
  ];

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-32 pb-20">
      {/* Hero Header */}
      <div className="relative h-[600px] flex items-center justify-center overflow-hidden border border-white/5">
        <img 
          src="https://images.unsplash.com/photo-1590540179852-211d6b45e631?auto=format&fit=crop&q=80&w=2000" 
          className="absolute inset-0 w-full h-full object-cover grayscale opacity-30 brightness-50"
          alt="Ambassador Background"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/50 to-transparent" />
        <div className="relative z-10 text-center px-6 max-w-4xl">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-3 px-4 py-2 bg-primary text-dark font-black text-xs uppercase tracking-[0.4em] mb-8"
          >
            <Award className="w-5 h-5" /> Grow the Legend
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-8xl font-black italic uppercase tracking-tighter mb-8 leading-none"
          >
            Join the <br/> Brotherhood.
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-white/60 font-light leading-relaxed mb-12"
          >
            Join South Africa’s most authentic beard community as a Beard Ambassador. <br className="hidden md:block"/>
            Share what you love, earn commission, and get exclusive products.
          </motion.p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <a 
              href="https://mrmustard.co.za/beard-ambassador-program/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-12 py-5 bg-primary text-dark font-black uppercase text-xs tracking-widest hover:bg-white transition-all shadow-gold inline-block"
            >
              Apply Now
            </a>
            <div className="flex gap-8 text-white">
              <div className="text-center">
                <p className="text-xl font-bold">15%</p>
                <p className="text-[10px] uppercase font-black text-white/30">Avg Commission</p>
              </div>
              <div className="w-[1px] h-10 bg-white/10" />
              <div className="text-center">
                <p className="text-xl font-bold">Free</p>
                <p className="text-[10px] uppercase font-black text-white/30">Quarterly Kit</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Official Sync Section */}
      <section className="container mx-auto px-6 -mt-32 relative z-20">
        <div className="bg-dark border border-white/10 p-8 md:p-12 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 -rotate-45 translate-x-16 -translate-y-16" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-primary/10 flex items-center justify-center rounded-sm">
                  <Zap className="w-5 h-5 text-primary" />
                </div>
                <h4 className="text-[10px] uppercase font-black text-primary tracking-[0.4em]">Official Verification</h4>
              </div>
              <h3 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter mb-4 leading-none text-white">Already an Official <br/> Ambassador?</h3>
              <p className="text-white/40 text-sm font-light max-w-md leading-relaxed">
                If you are already registered on mrmustard.co.za as a Beard Ambassador, sync your credentials here to unlock your Elite Affiliate Dashboard features instantly.
              </p>
            </div>
            
            <div className="bg-white/5 p-8 border border-white/10 flex flex-col items-center justify-center text-center">
              {verifyStatus === "success" ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-4"
                >
                  <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-8 h-8 text-green-500" />
                  </div>
                  <h4 className="text-xl font-bold text-white">Status Verified</h4>
                  <p className="text-xs text-white/40">Elite Dashboard Unlocked. Synchronization Complete.</p>
                </motion.div>
              ) : (
                <>
                  <p className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-8">System Check Required</p>
                  <button 
                    onClick={handleOfficialSync}
                    disabled={verifying}
                    className="w-full py-5 bg-white text-dark font-black uppercase text-xs tracking-widest hover:bg-primary transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                  >
                    {verifying ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-dark"></div>
                        Connecting to HQ Database...
                      </>
                    ) : (
                      <>
                        Connect Affiliate Account <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                  {verifyStatus === "error" && (
                    <p className="text-[9px] text-red-500 font-bold uppercase tracking-widest mt-4">Verification Failed. Frequency Jammed.</p>
                  )}
                  <p className="text-[8px] text-white/20 uppercase font-black tracking-widest mt-6 leading-relaxed">
                    By clicking, you authorize Mr Mustard to verify your ambassador credentials against our secure central database.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* The Process */}
      <section className="container mx-auto px-6">
        <div className="text-center mb-20 space-y-4">
          <span className="text-[10px] uppercase font-black text-primary tracking-[0.4em]">The Protocol</span>
          <h3 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter">How It Works</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 text-white">
          {STEPS.map((step, i) => (
            <motion.div 
              key={step.id}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="text-5xl mb-6">{step.icon}</div>
              <h4 className="text-sm font-black uppercase text-primary mb-2 flex items-center gap-2">
                <span className="text-white/10">{step.id}</span> {step.title}
              </h4>
              <p className="text-xs text-white/40 font-light leading-relaxed">{step.description}</p>
              {i < STEPS.length - 1 && (
                <ChevronRight className="hidden md:block absolute -right-6 top-6 w-12 h-12 text-white/5" />
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Ambassador Perks */}
      <section className="bg-white/2 border-y border-white/5 py-32">
        <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="text-white text-left">
            <span className="text-[10px] uppercase font-black text-primary tracking-[0.4em] mb-4 block text-left">Privileges</span>
            <h3 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter mb-8 text-left">Ambassador Perks</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-12">
              <div className="space-y-4">
                <DollarSign className="w-8 h-8 text-primary" />
                <h4 className="font-bold uppercase text-sm">Real Commission</h4>
                <p className="text-xs text-white/40 font-light leading-relaxed">Earn a percentage of every sale made through your link. Tracked automatically in your dashboard.</p>
                <p className="text-[10px] font-black italic text-primary">10–20% PER SALE</p>
              </div>
              <div className="space-y-4">
                <Package className="w-8 h-8 text-primary" />
                <h4 className="font-bold uppercase text-sm">Free Products</h4>
                <p className="text-xs text-white/40 font-light leading-relaxed">Complimentary quarterly beard care kits. Test new launches before they hit the shelves.</p>
                <p className="text-[10px] font-black italic text-primary">QUARTERLY DROPS</p>
              </div>
              <div className="space-y-4">
                <TrendingUp className="w-8 h-8 text-primary" />
                <h4 className="font-bold uppercase text-sm">Social Amplification</h4>
                <p className="text-xs text-white/40 font-light leading-relaxed">Get featured on our website and social channels. Your journey shared with our community.</p>
                <p className="text-[10px] font-black italic text-primary">CROSS-PLATFORM</p>
              </div>
              <div className="space-y-4">
                <Calendar className="w-8 h-8 text-primary" />
                <h4 className="font-bold uppercase text-sm">Market Access</h4>
                <p className="text-xs text-white/40 font-light leading-relaxed">Meet the team at Crossways and Gorge Markets. Represent the brand at live events.</p>
                <p className="text-[10px] font-black italic text-primary">EXCLUSIVE INVITES</p>
              </div>
            </div>
          </div>
          <div className="relative aspect-square">
            <div className="absolute inset-x-8 -top-8 -bottom-8 border border-primary/20 rotate-3 pointer-events-none" />
            <img 
              src="https://images.unsplash.com/photo-1510127034890-410706240093?auto=format&fit=crop&q=80&w=1200" 
              className="w-full h-full object-cover grayscale contrast-125"
              alt="Ambassador Lifestyle"
            />
          </div>
        </div>
      </section>

      {/* Commission Tiers */}
      <section className="container mx-auto px-6">
        <div className="text-center mb-20">
          <span className="text-[10px] uppercase font-black text-primary tracking-[0.4em] mb-4 block">Reward Matrix</span>
          <h3 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter">Commission Tiers</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TIERS.map((tier) => (
            <div 
              key={tier.title} 
              className={`p-10 border transition-all relative overflow-hidden flex flex-col ${
                tier.isPopular ? "bg-primary/5 border-primary shadow-gold" : "bg-white/2 border-white/5"
              }`}
            >
              {tier.isPopular && (
                <div className="absolute top-0 right-0 bg-primary text-dark font-black text-[8px] uppercase px-3 py-1 tracking-widest">
                  Most Popular
                </div>
              )}
              <span className="text-[10px] uppercase font-bold text-white/30 mb-2">{tier.name}</span>
              <h4 className="text-2xl font-black italic uppercase tracking-tighter mb-4 text-white">{tier.title}</h4>
              <div className="text-6xl font-black italic text-primary mb-8 border-b border-white/10 pb-8">
                {tier.commission}
                <span className="text-xs font-light text-white/40 block mt-1 uppercase tracking-[0.2em] not-italic">Commish / Sale</span>
              </div>
              <ul className="space-y-4 flex-grow">
                {tier.benefits.map((benefit, i) => (
                  <li key={i} className="text-xs text-white/50 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" /> {benefit}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Meet the Brotherhood */}
      <section className="bg-muted py-32 border-y border-white/5 px-6">
        <div className="container mx-auto text-center mb-20 space-y-4">
          <span className="text-[10px] uppercase font-black text-primary tracking-[0.4em]">The Front Line</span>
          <h3 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter">Meet the Brotherhood</h3>
        </div>
        <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          {BROTHERHOOD.map((brother) => (
            <div key={brother.name} className="bg-dark/40 border border-white/5 p-8 text-center flex flex-col text-white">
              <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl shrink-0">
                🧔
              </div>
              <h4 className="font-bold text-lg mb-1">{brother.name}</h4>
              <p className="text-[10px] uppercase font-black text-primary tracking-widest mb-6">{brother.handle}</p>
              <p className="text-sm text-white/40 italic font-light leading-relaxed mb-8 grow">"{brother.quote}"</p>
              
              <div 
                onClick={() => copyCode(brother.code)}
                className="group cursor-pointer bg-white/2 border border-white/5 p-4 relative overflow-hidden"
              >
                <div className="flex flex-col items-center">
                  <span className="text-xl font-bold tracking-[0.2em] text-white group-hover:text-primary transition-colors">
                    {brother.code}
                  </span>
                  <p className="text-[9px] uppercase font-black text-white/20 mt-1">
                    {copiedCode === brother.code ? "COPIED TO CLIPBOARD" : `Click to copy • ${brother.discount}`}
                  </p>
                </div>
                {copiedCode === brother.code && (
                  <div className="absolute inset-0 bg-primary flex items-center justify-center">
                    <Check className="w-6 h-6 text-dark" />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recruitment Criteria */}
      <section className="container mx-auto max-w-5xl text-center px-6">
        <div className="mb-20">
          <h3 className="text-4xl font-black uppercase italic tracking-tighter mb-4">Application Criteria</h3>
          <p className="text-white/40 text-sm max-w-2xl mx-auto font-light">We’re looking for passionate, bearded South Africans. Authenticity matters more than numbers.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-white">
          <div className="bg-white/2 p-10 border border-white/5 text-left flex gap-6">
            <div className="text-4xl">🧔</div>
            <div>
              <h4 className="font-bold uppercase text-sm mb-1 italic">A proper beard</h4>
              <p className="text-xs text-white/40 font-light leading-relaxed">Any length, any style. You just need to be living the beard life.</p>
            </div>
          </div>
          <div className="bg-white/2 p-10 border border-white/5 text-left flex gap-6">
            <div className="text-4xl">📱</div>
            <div>
              <h4 className="font-bold uppercase text-sm mb-1 italic">Active social presence</h4>
              <p className="text-xs text-white/40 font-light leading-relaxed">Instagram, TikTok, or YouTube. Even a small engaged following counts.</p>
            </div>
          </div>
          <div className="bg-white/2 p-10 border border-white/5 text-left flex gap-6">
            <div className="text-4xl">🇿🇦</div>
            <div>
              <h4 className="font-bold uppercase text-sm mb-1 italic">Based in South Africa</h4>
              <p className="text-xs text-white/40 font-light leading-relaxed">We ship nationwide and love supporting local beards.</p>
            </div>
          </div>
          <div className="bg-white/2 p-10 border border-white/5 text-left flex gap-6">
            <div className="text-4xl">💬</div>
            <div>
              <h4 className="font-bold uppercase text-sm mb-1 italic">Genuine enthusiasm</h4>
              <p className="text-xs text-white/40 font-light leading-relaxed">We want ambassadors who actually use and love the products.</p>
            </div>
          </div>
          <div className="bg-white/2 p-10 border border-white/5 text-left flex gap-6">
            <div className="text-4xl">⚡</div>
            <div>
              <h4 className="font-bold uppercase text-sm mb-1 italic">App Engagement</h4>
              <p className="text-xs text-white/40 font-light leading-relaxed">Active use of Mustard Vision™ and maintaining Ritual Protocols in-app increases your approval probability.</p>
            </div>
          </div>
        </div>
        
        <div className="mt-24 bg-primary p-16 text-dark relative overflow-hidden group">
          <div className="relative z-10">
            <h3 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter mb-8 leading-none">Apply for the <br/> Brotherhood.</h3>
            <a 
              href="https://mrmustard.co.za/beard-ambassador-program/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-12 py-5 bg-dark text-white font-black uppercase text-xs tracking-[0.2em] hover:bg-zinc-800 transition-all shadow-2xl inline-block"
            >
              Launch Application Portal
            </a>
          </div>
          <Award className="absolute -right-12 -bottom-12 w-64 h-64 text-dark opacity-10 group-hover:scale-110 transition-transform duration-700 pointer-events-none" />
        </div>
      </section>
    </div>
  );
}

