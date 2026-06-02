import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  History, 
  Target, 
  ShieldCheck, 
  Flame, 
  Globe, 
  Users, 
  Award, 
  Zap, 
  Check, 
  X, 
  MapPin, 
  Sparkles, 
  HeartHandshake
} from "lucide-react";
import Logo from "./Logo";

export default function AboutUs() {
  const [activeYear, setActiveYear] = useState<number>(2018);
  const [activeFormulationTab, setActiveFormulationTab] = useState<"carrier" | "essential" | "ethics">("carrier");

  const milestones = [
    {
      year: 2018,
      title: "The Kitchen Ignition",
      subtitle: "Port Elizabeth, Eastern Cape",
      desc: "Anthony creates award-winning artisanal mustards in the intense, skin-drying heat of his prep kitchen at Mustard Deli. Desperate for a genuine remedy to soothe chemical-free itchiness, dry flaking, and skin irritation, his wife Stephanie begins experimenting with pure wellness formulations in their home kitchen.",
      tag: "The Seed"
    },
    {
      year: 2020,
      title: "The Botanical Standard",
      subtitle: "20+ Years of Oil-Craft",
      desc: "Stephanie leverages over two decades of expert clinical familiarity with essential oils and plant chemistry to establish our core ratios. We eliminate typical grocery store filler oils, chemical synthetic scents, and generic silicone, perfecting a high-absorption, unrefined organic botanical blend.",
      tag: "The Formula"
    },
    {
      year: 2023,
      title: "The Brotherhood Call",
      subtitle: "Expanding From the Metro",
      desc: "Recognizing that fellow gentlemen are craving genuine grooming authenticity, Mr. Mustard scales out of the Eastern Cape. Highly regarded local barbers, premium stockist boutiques, and active lifestyle ambassadors join the grid to distribute professional-grade skin and beard care.",
      tag: "The Scale"
    },
    {
      year: 2026,
      title: "The Vanguard Protocol",
      subtitle: "South Africa's Premium Choice",
      desc: "Now established as a benchmark of uncompromised South African craftsmanship, Mr. Mustard pairs premium physical botanical legacy with modern community systems, digital ritual trackers, and local fair-trade sourcing consistency.",
      tag: "The Future"
    }
  ];

  const comparisonData = {
    carrier: {
      title: "The Battle of Carrier Bases",
      subtitle: "Carrier oils constitute 90%+ of any beard grooming product. Our organic unrefined standard is unapologetically premium.",
      mustard: {
        title: "Mr. Mustard Standard",
        list: [
          "Pure, raw unrefined Jojoba oil (perfectly mirrors the skin's natural protective sebum)",
          "Premium cold-pressed Hempseed oil (loaded with critical Omega 3, 6, and 9 cellular lipids)",
          "Genuine Moroccan Argan oil (restores elasticity, prevents split ends, and softens follicles)",
          "Lightweight Grapeseed oil carrier (ensures rapid clean absorption with zero heavy greasy buildup)"
        ]
      },
      commercial: {
        title: "Generic Retail Competitors",
        list: [
          "Industrial liquid paraffin and mineral oil base (extremely cheap petroleum byproduct)",
          "Aggressive synthetic silicone coating (creates a superficial plastic shine while starving skin)",
          "Refined, chemically bleached cheap vegetable oils (easily spoils and clogs facial pores)",
          "Heavy, non-permeating film that traps bacteria and triggers annoying ingrown hairs"
        ]
      }
    },
    essential: {
      title: "True Botanical Aromatherapy vs. Artificial Colon-Scents",
      subtitle: "We believe in honest herbal performance. Your facial hair is not a dumping ground for chemical sprays.",
      mustard: {
        title: "Mr. Mustard Standard",
        list: [
          "100% pure, unadulterated therapeutic essential plant extracts",
          "Formulated with Stephanie's 20+ years of professional botanical expertise",
          "Raw, complex, subtle, under-toned wood and earth aromas that elevate the senses",
          "Active organic anti-bacterial and anti-inflammatory support directly for the dry skin beneath"
        ]
      },
      commercial: {
        title: "Generic Retail Competitors",
        list: [
          "Cheap synthetic aroma chemicals and perfumes (simply disguised as generic 'Parfum')",
          "Harsh chemical phthalates added solely as scent-binding fixatives to cut costs",
          "Intoxicating, artificial cologne-like scents that dry out natural hair cuticles",
          "Zero physiological or therapeutic value; likely to trigger allergic contact dermatitis"
        ]
      }
    },
    ethics: {
      title: "South African Heritage vs. Mass Imported Bulk",
      subtitle: "Mr. Mustard supports real people, premium direct wages, and conscious community manufacturing.",
      mustard: {
        title: "Mr. Mustard Standard",
        list: [
          "Proudly developed and hand-bottled in small, climate-controlled batches in Port Elizabeth",
          "Ethically sourced raw ingredients with fair-trade agricultural certification",
          "100% honest transparency (every single ingredient is explicitly, clearly detailed)",
          "Direct investment into the South African community and local courier ecosystems"
        ]
      },
      commercial: {
        title: "Generic Retail Competitors",
        list: [
          "Mass-blended in remote automated offshore factories with zero personal touch",
          "Unverified bulk commodity trading without fair-trade supply chain safeguards",
          "Exorbitant retail markups used to fund corporate executive placement and TV campaigns",
          "Foreign corporate imports that remove economic capital from local South African soil"
        ]
      }
    }
  };

  const selectedComp = comparisonData[activeFormulationTab];

  return (
    <div className="space-y-24 pb-24 text-white">
      {/* Hero Section */}
      <section className="relative h-[550px] flex items-center justify-center overflow-hidden border border-white/5 bg-black">
        <div className="absolute inset-0 opacity-30">
          <img 
            src="https://images.unsplash.com/photo-1521446704128-db32af2124b1?auto=format&fit=crop&q=80&w=2000" 
            alt="The Forge" 
            className="w-full h-full object-cover grayscale"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/80 to-transparent" />
        
        <div className="relative z-10 text-center px-6 max-w-4xl space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-primary text-[10px] uppercase font-black tracking-[0.5em] mb-4 block">The Official Creed</span>
            <h1 className="text-4xl md:text-7xl font-serif italic text-white leading-none mb-6 tracking-tighter">
              Not Just Grooming. <br/> <span className="not-italic font-sans font-black text-primary">Artisanal Integrity.</span>
            </h1>
            <p className="text-white/60 text-base md:text-lg font-light leading-relaxed max-w-2xl mx-auto">
              Sourced globally, hand-formulated locally, and tested personally. Born out of Port Elizabeth's culinary fires to protect South Africa's most dedicated gentlemen.
            </p>
          </motion.div>
        </div>

        {/* Floating Core Stats */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-8 md:gap-16 opacity-50 bg-black/40 px-6 py-3 border border-white/5 backdrop-blur-sm rounded-sm">
           <div className="text-center">
              <p className="text-xl md:text-2xl font-black text-primary">2018</p>
              <p className="text-[8px] text-white/40 uppercase font-black tracking-widest">Est. Sector</p>
           </div>
           <div className="text-center border-l border-white/10 pl-8">
              <p className="text-xl md:text-2xl font-black text-primary">100%</p>
              <p className="text-[8px] text-white/40 uppercase font-black tracking-widest">Pure Botanical</p>
           </div>
           <div className="text-center border-l border-white/10 pl-8">
              <p className="text-xl md:text-2xl font-black text-primary">ZA</p>
              <p className="text-[8px] text-white/40 uppercase font-black tracking-widest">Proudly Local</p>
           </div>
        </div>
      </section>

      {/* History and Origin Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        <div className="space-y-8">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-primary/10 border border-primary/20 flex items-center justify-center">
                <History className="w-5 h-5 text-primary" />
             </div>
             <div>
                <span className="text-[9px] uppercase font-bold tracking-widest text-primary block">Our Timeline</span>
                <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white">The Origin Story</h2>
             </div>
          </div>
          <div className="space-y-6 text-white/60 font-light leading-relaxed">
            <p>
              Mr. Mustard didn't begin in a sterile, faceless corporate laboratory—it was born right inside our family kitchen in <strong>Port Elizabeth, South Africa</strong>, spearheaded by Anthony Vieira Da Cruz and Stephanie.
            </p>
            <p>
              By day, Anthony spent hours preparing premium, award-winning specialty condiments for his highly regarded <strong>Mustard Deli</strong> project, constantly surviving the extreme heat, grease, and moisture-sucking atmosphere of the prep kitchen.
            </p>
            <p>
              To combat the intense skin peeling, dynamic irritation, and constant itchiness that followed, Stephanie—bringing over <strong>20 years of active scientific expertise in natural essential oils and botany</strong>—began cooking up specialized, ultra-nourishing chemical-free recipes. Anthony proudly served as the ultimate test model and guinea pig.
            </p>
            <p>
              What started as a hand-poured kitchen recovery blend has evolved into South Africa's most uncompromising, professional-grade line of oils and balms. Crafted with premium, unrefined, organic, and fair-trade carrier bases, it is strategically configured to deliver visible, heavy-duty results for your beard skin and hair.
            </p>
          </div>
        </div>
        
        {/* Visual Showcase Side */}
        <div className="space-y-6 bg-white/2 border border-white/5 p-8 rounded-sm">
           <div className="aspect-[4/3] bg-muted border border-white/10 relative overflow-hidden rounded-sm group">
              <img 
               src="https://images.unsplash.com/photo-1590540179927-4a06708687f1?auto=format&fit=crop&q=80&w=1000" 
               alt="Artisan Process in Port Elizabeth" 
               className="w-full h-full object-cover grayscale opacity-40 group-hover:scale-105 group-hover:opacity-70 transition-all duration-700"
             />
             <div className="absolute inset-0 bg-primary/5 mix-blend-overlay" />
             <div className="absolute bottom-4 left-4 right-4 bg-dark/90 backdrop-blur-md p-4 border border-white/5">
                <p className="text-[9px] uppercase font-black text-primary tracking-widest mb-1">Authentic Heritage</p>
                <p className="text-xs text-white/70 font-light">Anthony Vieira Da Cruz of Port Elizabeth, pioneering tactical botanical remedies for real men.</p>
             </div>
           </div>
           
           <div className="flex gap-4 items-center bg-white/5 p-4 border border-white/5">
              <MapPin className="w-5 h-5 text-primary flex-shrink-0" />
              <p className="text-xs text-white/60 font-light">
                Developed in PE. Hand-poured in the Eastern Cape. Shipping to barbers and lookouts nationwide.
              </p>
           </div>
        </div>
      </section>

      {/* Interactive Milestones - Historical Timeline */}
      <section className="bg-white/2 border border-white/5 p-8 md:p-12 space-y-12">
        <div className="text-center space-y-2">
          <span className="text-primary text-[9px] uppercase font-black tracking-widest">Chamber Milestones</span>
          <h3 className="text-2xl font-black italic uppercase tracking-tight text-white">The Growth Coordinates</h3>
          <p className="text-xs text-white/40 max-w-md mx-auto font-light">Click on a historical epoch to explore Mr. Mustard’s evolutionary timeline.</p>
        </div>

        {/* Milestone Buttons Grid */}
        <div className="grid grid-cols-4 gap-4 max-w-xl mx-auto">
          {milestones.map((m) => (
            <button
              key={m.year}
              onClick={() => setActiveYear(m.year)}
              className={`py-3 text-center transition-all cursor-pointer border ${
                activeYear === m.year 
                  ? "bg-primary border-primary text-dark font-black" 
                  : "bg-white/5 border-white/5 text-white/40 hover:text-white"
              }`}
            >
              <p className="text-xs font-black tracking-widest">{m.year}</p>
              <p className="text-[7px] uppercase tracking-wider opacity-60">Epoch</p>
            </button>
          ))}
        </div>

        {/* Selected Milestone Card with transition */}
        <div className="max-w-2xl mx-auto bg-dark border border-white/5 p-8 space-y-4">
          {milestones.map((m) => {
            if (m.year !== activeYear) return null;
            return (
              <motion.div
                key={m.year}
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-3"
              >
                <div className="flex justify-between items-start border-b border-white/5 pb-3">
                  <div>
                    <span className="text-[9px] bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 uppercase font-black tracking-widest rounded-sm">
                      {m.tag}
                    </span>
                    <h4 className="text-md font-black uppercase text-white mt-2">{m.title}</h4>
                    <p className="text-[10px] text-white/40 italic font-mono">{m.subtitle}</p>
                  </div>
                  <p className="text-3xl font-serif text-primary/30 italic font-black">#{m.year}</p>
                </div>
                <p className="text-xs text-white/60 leading-relaxed font-light">
                  {m.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Unique Market Proposition - Interactive Formulation battle */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
           <ShieldCheck className="w-12 h-12 text-primary mx-auto" />
           <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white">Why Mr. Mustard is Unique</h2>
           <p className="text-white/40 max-w-xl mx-auto font-light text-sm">
             Commercial grooming is dominated by synthetic fillers and high margins. We stand alone on pure, unrefined botanical value and honest South African craft.
           </p>
        </div>

        {/* Segmented formulation tab selector */}
        <div className="flex border-b border-white/5 max-w-lg mx-auto bg-white/2 p-1 rounded-sm gap-1">
          <button 
            onClick={() => setActiveFormulationTab("carrier")}
            className={`flex-1 py-3 text-[9px] uppercase font-black tracking-wider text-center cursor-pointer transition-all ${activeFormulationTab === "carrier" ? "bg-primary text-dark font-black" : "text-white/40 hover:text-white bg-transparent font-medium"}`}
          >
            🌱 Carrier Oils
          </button>
          <button 
            onClick={() => setActiveFormulationTab("essential")}
            className={`flex-1 py-3 text-[9px] uppercase font-black tracking-wider text-center cursor-pointer transition-all ${activeFormulationTab === "essential" ? "bg-primary text-dark font-black" : "text-white/40 hover:text-white bg-transparent font-medium"}`}
          >
            🧪 Pure Scents
          </button>
          <button 
            onClick={() => setActiveFormulationTab("ethics")}
            className={`flex-1 py-3 text-[9px] uppercase font-black tracking-wider text-center cursor-pointer transition-all ${activeFormulationTab === "ethics" ? "bg-primary text-dark font-black" : "text-white/40 hover:text-white bg-transparent font-medium"}`}
          >
            🤝 Local Ethics
          </button>
        </div>

        {/* The Dynamic Comparison Deck */}
        <div className="max-w-4xl mx-auto border border-white/10 bg-white/2 grid grid-cols-1 md:grid-cols-2 overflow-hidden rounded-sm">
          {/* Mr Mustard Side (Primary) */}
          <div className="p-8 border-b md:border-b-0 md:border-r border-white/10 space-y-6 relative">
             <div className="absolute top-4 right-4 text-[8px] tracking-[0.3em] font-black uppercase text-primary bg-primary/10 border border-primary/20 px-2.5 py-1">
               Command Standard
             </div>
             <div className="space-y-1">
               <span className="text-[10px] text-primary font-black uppercase tracking-widest">{selectedComp.title}</span>
               <h4 className="text-xl font-serif text-white italic">{selectedComp.mustard.title}</h4>
             </div>
             
             <ul className="space-y-3">
               {selectedComp.mustard.list.map((item, i) => (
                 <li key={i} className="flex gap-3 items-start text-xs text-white/80 font-light leading-relaxed">
                   <div className="w-4 h-4 bg-primary/15 border border-primary/25 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                     <Check className="w-2.5 h-2.5 text-primary" />
                   </div>
                   <span>{item}</span>
                 </li>
               ))}
             </ul>
          </div>

          {/* Grocery store filler side (Faded) */}
          <div className="p-8 bg-black/40 space-y-6">
             <div className="space-y-1">
               <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest">Industry Warning</span>
               <h4 className="text-xl font-sans font-black text-white/50 uppercase tracking-tight">{selectedComp.commercial.title}</h4>
             </div>
             
             <ul className="space-y-3">
               {selectedComp.commercial.list.map((item, i) => (
                 <li key={i} className="flex gap-3 items-start text-xs text-white/40 font-light leading-relaxed">
                   <div className="w-4 h-4 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                     <X className="w-2.5 h-2.5 text-red-400" />
                   </div>
                   <span>{item}</span>
                 </li>
               ))}
             </ul>
          </div>
        </div>
        
        {/* Comparative Note */}
        <p className="text-center font-mono text-[9px] text-white/30 uppercase tracking-widest">
          {selectedComp.subtitle}
        </p>
      </section>

      {/* Mission Section */}
      <section className="bg-muted border border-white/5 p-8 md:p-16 relative overflow-hidden">
        <div className="relative z-10 text-center max-w-xl mx-auto space-y-4 mb-12">
          <Target className="w-8 h-8 text-primary mx-auto" />
          <h3 className="text-2xl font-black uppercase tracking-tight text-white mb-2">Our Absolute Mission</h3>
          <p className="text-xs text-white/50 font-light leading-relaxed">
            We exist to banish dry itchiness completely, trigger maximum absorption at the follicle core, and benefit the skin beneath your signature growth. Whatever standard style you choose, the nutrients to thrive are contained here.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-left border-y border-white/5 py-12">
          <div className="space-y-4">
             <div className="flex items-center gap-3">
               <Flame className="w-5 h-5 text-primary" />
               <h4 className="text-sm font-black uppercase tracking-wide text-white">Small-Batch Purity</h4>
             </div>
             <p className="text-xs text-white/45 font-light leading-relaxed">
                We reject industrial mass production. We pour, mix, label, and deploy in small, hand-monitored volumes inside the Eastern Cape to ensure zero formula dilution or chemical instability.
             </p>
          </div>
          <div className="space-y-4">
             <div className="flex items-center gap-3">
               <Globe className="w-5 h-5 text-primary" />
               <h4 className="text-sm font-black uppercase tracking-wide text-white">Organic Sourcing</h4>
             </div>
             <p className="text-xs text-white/45 font-light leading-relaxed">
                By sourcing fair-trade Jojoba, cold-pressed Hemp, and unrefined Argan bases, we support ethical agriculturalists globally while keeping our active investments tied back to local suppliers.
             </p>
          </div>
          <div className="space-y-4">
             <div className="flex items-center gap-3">
               <HeartHandshake className="w-5 h-5 text-primary" />
               <h4 className="text-sm font-black uppercase tracking-wide text-white">Honest Fair Pricing</h4>
             </div>
             <p className="text-xs text-white/45 font-light leading-relaxed">
                By bypassing third-party wholesalers, import brokers, and luxury department overheads, we route premium botanicals straight to your doorstep at a highly reasonable, accessible price.
              </p>
          </div>
        </div>
        
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
           <Logo className="w-64 h-64" />
        </div>
      </section>

      {/* HQ Communications info card */}
      <section className="bg-muted border border-white/5 p-8 md:p-12">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left">
           <div className="space-y-2">
              <h3 className="text-xl font-black italic uppercase tracking-tighter text-white">HQ Communications</h3>
              <p className="text-xs text-white/40 font-light">Direct communication channels for partnership, stockist, and general inquiries.</p>
           </div>
           <div className="flex flex-col sm:flex-row gap-6 md:gap-12">
              <div className="flex items-center gap-4 justify-center md:justify-start">
                 <div className="w-10 h-10 bg-white/5 border border-white/10 flex items-center justify-center text-primary">
                    <Users className="w-4 h-4" />
                 </div>
                 <div>
                    <p className="text-[8px] uppercase font-black text-white/20 tracking-widest">General Manager (Anthony)</p>
                    <p className="text-white text-xs font-mono">072 183 9110</p>
                 </div>
              </div>
              <div className="flex items-center gap-4 justify-center md:justify-start">
                 <div className="w-10 h-10 bg-white/5 border border-white/10 flex items-center justify-center text-primary">
                    <Globe className="w-4 h-4" />
                 </div>
                 <div>
                    <p className="text-[8px] uppercase font-black text-white/20 tracking-widest">Email Intelligence</p>
                    <p className="text-white text-xs font-mono">admin@mrmustard.co.za</p>
                 </div>
              </div>
           </div>
        </div>
      </section>
    </div>
  );
}
