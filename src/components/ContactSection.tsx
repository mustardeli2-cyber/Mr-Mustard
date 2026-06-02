import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "./ContactForm";

export default function ContactSection() {
  return (
    <section id="contact" className="py-32 bg-dark relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/5 -skew-x-12 translate-x-1/2 select-none pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
          
          {/* Info Side */}
          <div className="space-y-12">
            <div>
              <span className="text-[10px] uppercase font-black text-primary tracking-[0.4em] mb-4 block">Deployment Sync</span>
              <h2 className="text-5xl md:text-7xl font-serif italic mb-8">Establish <br/> Contact.</h2>
              <p className="text-white/40 text-lg font-light leading-relaxed max-w-md">
                Whether you're looking for tactical grooming advice, wholesale opportunities, or just want to join the brotherhood, we're standing by.
              </p>
            </div>

            <div className="space-y-8">
              <div className="flex items-start gap-6 group">
                <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-primary/50 transition-colors">
                  <Mail className="w-5 h-5 text-primary" />
                </div>
                <div>
                   <h4 className="text-[10px] uppercase font-black tracking-widest text-white/60 mb-1">Direct Frequency</h4>
                  <p className="text-lg font-bold">admin@mrmustard.co.za</p>
                </div>
              </div>

              <div className="flex items-start gap-6 group">
                <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-primary/50 transition-colors">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="text-[10px] uppercase font-black tracking-widest text-white/60 mb-1">HQ Location</h4>
                  <p className="text-lg font-bold">Port Elizabeth, South Africa</p>
                  <p className="text-xs text-white/30 uppercase mt-1">Sector 7 &bull; Home Development</p>
                </div>
              </div>

              <div className="flex items-start gap-6 group">
                <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-primary/50 transition-colors">
                  <Phone className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="text-[10px] uppercase font-black tracking-widest text-white/60 mb-1">Emergency Signal</h4>
                  <p className="text-lg font-bold">Anthony: +27 (0) 72 183 9110</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="bg-white/5 border border-white/10 p-8 md:p-12 backdrop-blur-xl relative">
            <div className="absolute top-0 left-0 w-2 h-2 bg-primary" />
            <div className="absolute top-0 right-0 w-2 h-2 bg-primary" />
            <div className="absolute bottom-0 left-0 w-2 h-2 bg-primary" />
            <div className="absolute bottom-0 right-0 w-2 h-2 bg-primary" />

            <AnimatePresence mode="wait">
              <ContactForm />
            </AnimatePresence>
          </div>

        </div>
      </div>
    </section>
  );
}
