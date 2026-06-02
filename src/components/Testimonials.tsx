import React from 'react';
import { motion } from 'motion/react';
import { Quote, Star, CheckCircle2, TrendingUp, Users } from 'lucide-react';

const testimonials = [
  {
    id: 1,
    name: "Marco van Zyl",
    role: "Endurance Athlete",
    content: "The Mr Mustard Beard Oil is my post-trail ritual. It's the only thing that tames my beard after a 50km mountain run in the Western Cape wind while keeping the skin underneath irritation-free and hydrated.",
    avatar: "https://images.unsplash.com/photo-1563237023-b1e970526dcb?auto=format&fit=crop&q=80&w=150&h=150",
    rating: 5,
    location: "Cape Town",
    verified: true
  },
  {
    id: 2,
    name: "David Nkosi",
    role: "Corporate Executive",
    content: "I prefer the clean-shaven look for the boardroom, but my skin is incredibly reactive. The Mr Mustard Shaving Oil is a revelation—no more razor burn or redness, just a perfectly smooth finish that lasts all day.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150",
    rating: 5,
    location: "Johannesburg",
    verified: true
  },
  {
    id: 3,
    name: "Kobus Botha",
    role: "Artisan Woodworker",
    content: "Working in a dusty shop is hell on a beard. The Mr Mustard Wash clears out the grit without stripping the natural oils, and the Mr Mustard Balm keeps everything in place and looking sharp while I'm at the lathe.",
    avatar: "https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&q=80&w=150&h=150",
    rating: 5,
    location: "Knysna",
    verified: true
  },
  {
    id: 4,
    name: "Johan Steyn",
    role: "Adventure Photographer",
    content: "Rugged beard meets refined care. Their Wooden combs are the only ones that don't snag or create static when I'm out in the field. The subscription model is brilliant—never run out of the essentials.",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150&h=150",
    rating: 5,
    location: "Port Elizabeth",
    verified: true
  },
  {
    id: 5,
    name: "Sizwe Dlamini",
    role: "Barista & Stylist",
    content: "The Mr Mustard Balm is the gold standard for high-volume texture. It gives me that tactical hold without looking greasy. My clients in Braamfontein are constantly asking what scent I'm wearing.",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150&h=150",
    rating: 5,
    location: "Soweto",
    verified: true
  },
  {
    id: 6,
    name: "Andre de Klerk",
    role: "Winemaker",
    content: "When you spend your days in the cellar and the vineyards of Stellenbosch, you need products that withstand the elements. Mr Mustard keeps my beard soft and professional even after a 12-hour harvest day.",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150&h=150",
    rating: 5,
    location: "Stellenbosch",
    verified: true
  }
];

const socialStats = [
  { label: "Active Members", value: "12.4k", icon: Users },
  { label: "Rituals Logged", value: "85k+", icon: CheckCircle2 },
  { label: "Success Rate", value: "98%", icon: TrendingUp },
];

export const Testimonials: React.FC = () => {
  return (
    <section id="testimonials" className="py-32 bg-dark border-y border-white/5 relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/5 blur-[120px] -z-10" />
      
      <div className="container mx-auto px-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-24 gap-12">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex items-center gap-3 mb-6"
            >
              <div className="w-12 h-[1px] bg-primary" />
              <span className="text-[10px] uppercase font-black tracking-[0.4em] text-primary">Social Proof</span>
            </motion.div>
            
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-7xl font-serif italic text-white leading-tight mb-8"
            >
              Letters from the <br/>
              <span className="not-italic font-sans font-black text-white/90">Mustard Territory.</span>
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 w-full lg:w-auto">
            {socialStats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="bg-white/5 border border-white/10 p-6 rounded-xl flex flex-col items-center lg:items-start"
              >
                <stat.icon className="w-5 h-5 text-primary mb-4" />
                <span className="text-2xl font-black text-white mb-1">{stat.value}</span>
                <span className="text-[9px] uppercase font-bold tracking-widest text-white/30">{stat.label}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((t, index) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group relative bg-[#0C0C0C] border border-white/5 p-8 flex flex-col hover:border-primary/30 transition-all duration-500"
            >
              <Quote className="absolute top-6 right-8 w-10 h-10 text-white/5 group-hover:text-primary/10 transition-colors" />
              
              <div className="flex gap-1 mb-8">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-primary text-primary" />
                ))}
              </div>

              <blockquote className="text-white/80 font-light leading-relaxed mb-auto italic text-sm">
                "{t.content}"
              </blockquote>

              <div className="mt-12 pt-8 border-t border-white/5 flex items-center gap-4">
                <div className="relative">
                  <img 
                    src={t.avatar} 
                    alt={t.name} 
                    className="w-12 h-12 rounded-full grayscale group-hover:grayscale-0 transition-all duration-700 object-cover border border-white/10"
                  />
                  {t.verified && (
                    <div className="absolute -bottom-1 -right-1 bg-primary text-dark rounded-full p-0.5" title="Verified Member">
                      <CheckCircle2 className="w-3 h-3" />
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="text-white font-black uppercase tracking-tight text-[11px] mb-1">{t.name}</h4>
                  <div className="flex items-center gap-2">
                    <span className="text-white/30 text-[9px] uppercase font-bold tracking-widest">{t.role}</span>
                    <span className="w-1 h-1 bg-white/10 rounded-full" />
                    <span className="text-white/30 text-[9px] uppercase font-bold tracking-widest">{t.location}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-24 border-t border-white/5 pt-16 flex flex-col md:flex-row items-center justify-between gap-8"
        >
          <div className="flex items-center gap-4">
            <div className="flex -space-x-3">
              {[1, 2, 3, 4, 5].map(i => (
                <img 
                  key={i} 
                  src={`https://i.pravatar.cc/100?u=${i + 10}`} 
                  alt="Reviewer" 
                  className="w-10 h-10 rounded-full border-4 border-dark grayscale brightness-75 hover:grayscale-0 hover:brightness-100 transition-all cursor-pointer"
                />
              ))}
            </div>
            <p className="text-[10px] uppercase font-black tracking-widest text-white/40">
              Join <span className="text-white">12,000+</span> others in the ritual
            </p>
          </div>

          <a 
            href="#community" 
            className="group flex items-center gap-4"
          >
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white group-hover:text-primary transition-colors">Read all stories</span>
            <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:border-primary group-hover:bg-primary/5 transition-all">
              <TrendingUp className="w-4 h-4 text-white group-hover:text-primary transition-colors" />
            </div>
          </a>
        </motion.div>
      </div>
    </section>
  );
};

