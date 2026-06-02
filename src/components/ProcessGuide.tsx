import React from "react";
import { motion } from "motion/react";
import { 
  Droplets, 
  Sparkles, 
  Wind, 
  Zap, 
  ChevronRight,
  ShieldCheck,
  Clock,
  ArrowRight,
  Award
} from "lucide-react";
import RitualTracker from "./RitualTracker";

export default function ProcessGuide({ userId, onNavigateToStore }: { userId: string, onNavigateToStore?: () => void }) {
  const STEPS = [
    {
      id: "wash",
      name: "Frequency Cleanse",
      description: "Atmospheric debris and urban pollutants accumulate in the neural density of a beard. Our Charcoal Wash uses negative-ion technology to attract and remove these particles without stripping natural oils.",
      tools: ["Charcoal Beard Wash", "Warm Water (38°C)"],
      duration: "2 mins"
    },
    {
      id: "oil",
      name: "Deep Calibration",
      description: "The skin beneath the beard is often neglected. Our oil penetrates through the cortex to hydra-lock the follicles. This step ensures structural integrity and a refined sheen frequency.",
      tools: ["Mr Mustard Beard Oil", "Neural Hand-Press Technique"],
      duration: "3 mins"
    },
    {
      id: "balm",
      name: "Architectural Sculpt",
      description: "For the commander who requires total control. Our Beeswax-based balm provides the medium-hold frequency needed to maintain shape against gravity and external elements all day.",
      tools: ["Styling Balm", "Wooden Grooming Comb"],
      duration: "5 mins"
    },
    {
      id: "brush",
      name: "Neural Circulation",
      description: "Final frequency alignment. Brushing with boar-hair bristles exfoliates the base and directs growth patterns. This optimizes future density vectors and ensures a uniform reflection.",
      tools: ["Boar Bristle Brush"],
      duration: "2 mins"
    }
  ];

  return (
    <div className="space-y-24">
      {/* Introduction Header */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-12 pb-12 border-b border-white/5">
        <div className="max-w-2xl">
          <span className="text-[10px] uppercase font-black text-primary tracking-[0.4em] mb-4 block">Process Blueprint</span>
          <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter mb-6 uppercase italic">The Mr Mustard <br/> Ritual Protocol</h2>
          <p className="text-lg text-white/40 font-light leading-relaxed">
             Our grooming process is engineered for the modern commander. It is a systematic approach to beard health, aesthetics, and mental focus. 
             Follow the frequencies below to maintain your arsenal.
          </p>
        </div>
        <div className="bg-white/5 border border-white/10 p-6 flex items-center gap-6">
           <div className="w-12 h-12 bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Clock className="w-6 h-6 text-primary" />
           </div>
           <div>
              <p className="text-[10px] uppercase font-black text-white/30">Total Duration</p>
              <p className="text-xl font-bold">12 Minutes</p>
           </div>
        </div>
      </div>

      {/* Steps Visualizer */}
      <div className="grid grid-cols-1 gap-12">
        {STEPS.map((step, i) => (
          <motion.div 
            key={step.id}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="group relative"
          >
             <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-1">
                   <span className="text-6xl font-black text-white/5 italic select-none group-hover:text-primary/10 transition-colors">0{i+1}</span>
                </div>
                <div className="lg:col-span-5 space-y-4">
                   <h3 className="text-2xl font-black uppercase tracking-tighter group-hover:text-primary transition-colors">{step.name}</h3>
                   <p className="text-sm text-white/50 leading-relaxed font-light">
                      {step.description}
                   </p>
                </div>
                <div className="lg:col-span-4 bg-white/2 border border-white/5 p-8">
                   <p className="text-[10px] uppercase font-black text-white/30 mb-4 tracking-widest">Required Arsenal</p>
                   <ul className="space-y-3">
                      {step.tools.map(tool => (
                        <li key={tool} className="text-xs flex items-center gap-3">
                           <ChevronRight className="w-3 h-3 text-primary" />
                           {tool}
                        </li>
                      ))}
                   </ul>
                </div>
                <div className="lg:col-span-2 text-right">
                   <span className="text-[10px] uppercase font-black text-primary bg-primary/5 px-3 py-1 border border-primary/10">
                      {step.duration}
                   </span>
                </div>
             </div>
             {i < STEPS.length - 1 && (
               <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-4 h-4 text-white/10">
                  <ArrowRight className="w-full h-full rotate-90" />
               </div>
             )}
          </motion.div>
        ))}
      </div>

      {/* Elite Status Callout */}
      <div className="bg-primary/5 border border-primary/20 p-8 flex items-center gap-6">
         <div className="w-12 h-12 bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
            <Award className="w-6 h-6" />
         </div>
         <div>
            <h4 className="text-sm font-black uppercase italic tracking-tight mb-1">Consistency is Currency</h4>
            <p className="text-xs text-white/40 font-light">Maintaining your daily ritual streak is a core requirement for Ambassador Elite Status. 30 days of discipline unlocks the first gate.</p>
         </div>
      </div>

      {/* Tracker Integration */}
      <div className="pt-24 border-t border-white/5">
        <div className="mb-16">
           <h3 className="text-3xl font-black mb-4 uppercase italic">Live Ritual Synchronization</h3>
           <p className="text-sm text-white/40 font-light">Execute your steps below to log your daily frequency and maintain your brotherhood streak.</p>
        </div>
        
        <RitualTracker userId={userId} />
      </div>

      {/* Call to Action */}
      <div className="bg-primary p-12 md:p-20 text-dark relative overflow-hidden">
         <div className="relative z-10 max-w-2xl">
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-8 leading-none">EQUIP YOUR <br/>LABORATORY.</h2>
            <p className="text-dark/70 text-lg font-bold mb-10">
               Missing a component in your ritual? Visit the Mr Mustard library to restock your high-performance frequencies.
            </p>
            <button 
              onClick={onNavigateToStore}
              className="px-12 py-5 bg-dark text-white font-black uppercase text-xs tracking-widest hover:bg-zinc-800 transition-all shadow-2xl"
            >
               Browse Arsenal Supply
            </button>
         </div>
         <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none">
            <Zap className="w-full h-full text-dark scale-150" />
         </div>
      </div>
    </div>
  );
}
