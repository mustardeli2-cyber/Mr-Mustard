import React from "react";
import { motion } from "motion/react";
import { 
  BookOpen, 
  Download, 
  FileText, 
  ShieldCheck, 
  ChevronRight,
  ArrowDownToLine,
  Zap
} from "lucide-react";

export default function DigitalLibrary() {
  const EBOOKS = [
    {
      id: "dry-beard",
      title: "The Hydra-Cortex Protocol",
      subtitle: "Defeating the Desert: Solutions for Dry Beards",
      description: "A comprehensive guide to deep cellular hydration. Learn how to eliminate beard-ruff and maintain neural moisture levels in extreme climates.",
      pages: 42,
      format: "PDF • 8.4MB",
      image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: "patchy-beard",
      title: "The Density Blueprint",
      subtitle: "Strategic Management for Patchy Growth",
      description: "Strategic stimulation techniques and density-shifting grooming hacks. Engineered for commanders looking to optimize their beard vectors.",
      pages: 38,
      format: "PDF • 7.1MB",
      image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: "ritual-recipes",
      title: "Mustard Lab Recipes",
      subtitle: "Chemistry for Skin & Follicle Alchemy",
      description: "Advanced natural chemistry recipes using household organic elements to enhance skin elasticity and accelerate beard maturation.",
      pages: 56,
      format: "PDF • 12.2MB",
      image: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&q=80&w=800"
    }
  ];

  return (
    <div className="space-y-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 pb-8 border-b border-white/5">
        <div>
           <div className="flex items-center gap-3 mb-4">
              <span className="bg-primary/10 text-primary text-[10px] px-2 py-1 font-black uppercase tracking-widest border border-primary/20">
                Command Intel
              </span>
           </div>
          <h2 className="text-4xl font-black text-white tracking-tighter mb-2 uppercase italic">Digital Arsenal</h2>
          <p className="text-sm text-white/40 font-light max-w-xl">
             Unlock restricted knowledge. Our library provides the high-performance protocols needed to master your grooming frequency.
          </p>
        </div>
        <div className="flex items-center gap-4 text-[10px] uppercase font-black text-white/20 tracking-widest italic">
           <BookOpen className="w-4 h-4" /> 3 Documents Encrypted
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {EBOOKS.map((ebook, i) => (
          <motion.div 
            key={ebook.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="group relative flex flex-col bg-white/2 border border-white/5 hover:border-primary/30 transition-all overflow-hidden"
          >
             {/* Book Image Cover */}
             <div className="relative h-64 overflow-hidden">
                <img 
                  src={ebook.image} 
                  alt={ebook.title} 
                  className="w-full h-full object-cover grayscale brightness-50 group-hover:scale-110 group-hover:grayscale-0 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark to-transparent opacity-80" />
                <div className="absolute bottom-6 left-6 right-6">
                   <p className="text-[10px] uppercase font-black text-primary tracking-widest mb-2 italic">Free Intel</p>
                   <h3 className="text-2xl font-black leading-tight tracking-tighter text-white uppercase italic">{ebook.title}</h3>
                </div>
             </div>

             {/* Content */}
             <div className="p-8 flex-grow flex flex-col">
                <p className="text-xs font-bold text-white/60 mb-4 italic">{ebook.subtitle}</p>
                <p className="text-sm text-white/30 font-light leading-relaxed mb-8 flex-grow">
                   {ebook.description}
                </p>

                <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/5">
                   <div className="flex items-center gap-4 text-[10px] uppercase font-black text-white/40">
                      <FileText className="w-3 h-3" /> {ebook.pages} Pages
                   </div>
                   <div className="text-[10px] uppercase font-black text-white/40">
                      {ebook.format}
                   </div>
                </div>

                <button className="w-full py-4 bg-white/5 border border-white/10 text-white font-black uppercase text-[10px] tracking-widest hover:bg-primary hover:text-dark hover:shadow-gold transition-all flex items-center justify-center gap-3">
                   <ArrowDownToLine className="w-4 h-4" /> Download Command Intelligence
                </button>
             </div>
          </motion.div>
        ))}
      </div>

      {/* Featured Insight Box */}
      <div className="bg-muted p-12 border border-white/5 relative overflow-hidden">
         <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
            <div className="md:col-span-8">
               <h3 className="text-3xl font-black mb-4 italic tracking-tighter uppercase">Looking for custom formulas?</h3>
               <p className="text-white/50 font-light max-w-lg mb-8 italic">
                  Our lab produces limited-run research documents every month. Join the Ambassador tier to receive printed physical copies of our secret grooming journals.
               </p>
               <div className="flex gap-6">
                 <button className="text-[10px] font-black uppercase text-primary border-b border-primary pb-1 hover:text-white hover:border-white transition-all">
                    Upgrade to Ambassador
                 </button>
                 <button className="text-[10px] font-black uppercase text-white/40 hover:text-white transition-all">
                    View Archive Roadmap
                 </button>
               </div>
            </div>
            <div className="md:col-span-4 flex justify-end">
               <Zap className="w-32 h-32 text-white/5 -rotate-12" />
            </div>
         </div>
      </div>
    </div>
  );
}
