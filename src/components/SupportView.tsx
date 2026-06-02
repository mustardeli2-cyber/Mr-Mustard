import React from "react";
import { motion } from "motion/react";
import { 
  HelpCircle, 
  MessageSquare, 
  Truck, 
  RotateCcw, 
  ShieldCheck,
  Mail,
  Instagram,
  Twitter,
  ChevronRight,
  Info,
  Store
} from "lucide-react";
import ContactForm from "./ContactForm";

export default function SupportView({ user, onNavigateToStockist }: { user?: any, onNavigateToStockist?: () => void }) {
  const FAQS = [
    { 
      q: "How often should I use the Mr Mustard Beard Oil?", 
      a: "For optimal neural density and health, we recommend once daily, ideally after a morning ritual shower while the skin is still damp." 
    },
    { 
      q: "Can I cancel my Auto-Restock subscription?", 
      a: "Absolutely. You have full command of your supply chain. Cancellation can be executed anytime via the Auto-Restock settings with no frequency penalty." 
    },
    { 
      q: "What is the typical shipping frequency to South Africa?", 
      a: "Standard HQ shipping within SA takes 2-4 business days. Regional hubs may vary based on local logistics pulse." 
    },
    { 
      q: "Are your ingredients 100% organic?", 
      a: "Every drop in the Mr Mustard vault is engineered using 100% organic, hand-pressed essential oils and natural chemistry." 
    }
  ];

  return (
    <div className="space-y-16">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 pb-8 border-b border-white/5">
        <div>
          <h2 className="text-4xl font-black text-white tracking-tighter mb-2 uppercase italic">HQ Support Center</h2>
          <p className="text-sm text-white/40 font-light max-w-xl">
             Direct frequency to our laboratory and logistics teams. We are here to ensure your ritual remains uninterrupted.
          </p>
        </div>
        <div className="flex items-center gap-4 text-[10px] uppercase font-black text-white/20 tracking-widest italic">
           <ShieldCheck className="w-4 h-4" /> Authenticated Channel
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
         {/* FAQ Section */}
         <div className="lg:col-span-2 space-y-12">
            <div>
               <h3 className="text-[10px] uppercase font-black text-primary tracking-[0.3em] mb-8 flex items-center gap-3">
                  <HelpCircle className="w-4 h-4" /> Common Neural Inquiries
               </h3>
               <div className="space-y-8">
                  {FAQS.map((faq, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="group"
                    >
                       <h4 className="text-lg font-bold text-white mb-3 group-hover:text-primary transition-colors cursor-pointer flex justify-between items-start">
                          {faq.q}
                       </h4>
                       <p className="text-sm text-white/50 leading-relaxed font-light border-l border-white/10 pl-6">
                          {faq.a}
                       </p>
                    </motion.div>
                  ))}
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-white/5">
               <div className="bg-white/2 p-10 border border-white/5 hover:bg-white/5 transition-all group">
                  <Truck className="w-10 h-10 text-primary mb-6" />
                  <h4 className="text-xl font-bold mb-2 uppercase">Shipping Pulse</h4>
                  <p className="text-xs text-white/40 font-light mb-8">Detailed information regarding our global logistics and local delivery frequencies.</p>
                  <button className="text-[10px] font-black uppercase text-primary flex items-center gap-2 group-hover:text-white transition-colors">
                     View Delivery Roadmap <ChevronRight className="w-4 h-4" />
                  </button>
               </div>
               <div className="bg-white/2 p-10 border border-white/5 hover:bg-white/5 transition-all group">
                   <RotateCcw className="w-10 h-10 text-primary mb-6" />
                   <h4 className="text-xl font-bold mb-2 uppercase">Order Reversal</h4>
                   <p className="text-xs text-white/40 font-light mb-8">Need to return an unused arsenal piece? Review our 30-day satisfaction protocols.</p>
                   <button className="text-[10px] font-black uppercase text-primary flex items-center gap-2 group-hover:text-white transition-colors">
                      Protocol Documentation <ChevronRight className="w-4 h-4" />
                   </button>
               </div>
            </div>
         </div>

         {/* Sidebar Multi-Channel Support */}
         <div className="lg:col-span-3 mt-16 pt-16 border-t border-white/5">
            <div className="mb-10">
               <h3 className="text-3xl font-black italic uppercase tracking-tighter text-white mb-2">Initialize Support Transmission</h3>
               <p className="text-sm text-white/40 font-light max-w-xl">Need human intelligence? Secure your frequency and log a direct request to our artisans.</p>
            </div>
            <ContactForm initialName={user?.name} initialEmail={user?.email} />
         </div>

         <div className="space-y-8">
            <div className="bg-primary/5 border border-primary/10 p-10">
               <MessageSquare className="w-12 h-12 text-primary mb-8" />
               <h3 className="text-2xl font-black mb-4 italic">Direct Frequency</h3>
               <p className="text-sm text-white/60 mb-10 font-light">
                  Our artisans and support scouts are available Monday - Friday, 09:00 - 17:00 (GMT+2).
               </p>
               
               <div className="space-y-6 mb-12">
                  <a href="mailto:admin@mrmustard.co.za" className="flex items-center gap-4 group">
                     <div className="w-10 h-10 bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-primary group-hover:text-dark transition-all">
                        <Mail className="w-5 h-5" />
                     </div>
                     <div>
                        <p className="text-[10px] uppercase font-black text-white/30">Email HQ</p>
                        <p className="text-sm font-bold truncate">admin@mrmustard.co.za</p>
                     </div>
                  </a>
                  <div className="flex items-center gap-4 group">
                     <div className="w-10 h-10 bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-primary group-hover:text-dark transition-all">
                        <Instagram className="w-5 h-5" />
                     </div>
                     <div>
                        <p className="text-[10px] uppercase font-black text-white/30">IG Transmission</p>
                        <p className="text-sm font-bold">@mr.mustard_grooming</p>
                     </div>
                  </div>
               </div>

               <button className="w-full py-5 bg-primary text-dark font-black uppercase text-xs tracking-[0.2em] shadow-gold hover:bg-white transition-all">
                  Initialize Live Chat
               </button>
            </div>

            <div className="bg-white/2 border border-white/5 p-8">
               <h4 className="text-[10px] font-black uppercase text-white/40 tracking-[0.3em] mb-6 flex items-center gap-2">
                  <Info className="w-3 h-3" /> Digital Safety
               </h4>
               <p className="text-[11px] text-white/30 leading-relaxed font-light italic">
                  Your data is fortified using enterprise-grade encryption. We never share your ritual metrics with third-party frequencies.
               </p>
               <div className="mt-6 flex justify-between">
                  <span className="text-[9px] font-black uppercase text-white/40 hover:text-primary transition-colors cursor-pointer">Privacy Protocol</span>
                  <span className="text-[9px] font-black uppercase text-white/40 hover:text-primary transition-colors cursor-pointer">Terms of Service</span>
               </div>
            </div>

            <div className="bg-gradient-to-br from-primary/20 to-dark border border-primary/20 p-8 group cursor-pointer" onClick={onNavigateToStockist}>
               <Store className="w-8 h-8 text-primary mb-4" />
               <h4 className="text-lg font-black uppercase italic tracking-tight mb-2">Wholesale Partnership</h4>
               <p className="text-xs text-white/40 font-light mb-6">Own a barbershop, pharmacy, or surf store? Apply to become an official Mr Mustard stockist.</p>
               <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                  Partner Portal <ChevronRight className="w-3 h-3 group-hover:translate-x-2 transition-transform" />
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
