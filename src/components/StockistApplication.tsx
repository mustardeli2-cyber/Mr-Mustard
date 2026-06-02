import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { 
  Store, 
  MapPin, 
  TrendingUp, 
  CheckCircle2, 
  ChevronRight, 
  Package, 
  Truck,
  ShieldCheck,
  Building2,
  Scissors,
  Waves,
  Stethoscope,
  Coins,
  Sparkles,
  Percent,
  Calculator,
  Gift
} from "lucide-react";

export default function StockistApplication() {
  const [submitted, setSubmitted] = useState(false);
  const [estSalesCount, setEstSalesCount] = useState(25); // Estimated weekly unit sales
  const [activeTab, setActiveTab] = useState<"perks" | "calculator" | "starter" | "exclusivity">("perks");

  const [formData, setFormData] = useState({
    storeName: "",
    sector: "Barbershop",
    name: "",
    email: "",
    location: "",
    orderFormat: 'The "Vanguard" Starter Package (Physical flyers & QR + 20 selected items - R2,250)',
    intelligence: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const SECTORS = [
    { name: "Barbershop", icon: Scissors, description: "Professional grooming hubs looking for high-performance retail gear." },
    { name: "Surf Shop", icon: Waves, description: "Lifestyle boutiques serving the coastal and adventurous commander." },
    { name: "Pharmacy / Apothecary", icon: Stethoscope, description: "Health-focused outlets seeking natural, chemist-approved grooming." },
    { name: "Concept Store / Deli", icon: Building2, description: "Curated spaces for artisan South African excellence." }
  ];

  const WHOLESALE_BENEFITS = [
    {
      title: "50% to 55% Guaranteed Margins",
      desc: "Healthy retail architecture. Buy local unrefined goods with spacious trade markup, protected from corporate pricing inflation.",
      icon: Coins
    },
    {
      title: "Zero-Risk 90-Day Buyback",
      desc: "Complete downside protection. If any initial stock doesn't shift within your first 90 days, we'll buy it back at full wholesale price.",
      icon: ShieldCheck
    },
    {
      title: "In-Store Promotional QR Flyers",
      desc: "Receive customized physical flyers to display with your products, explaining the unrefined range with an interactive QR code linking local customers directly to the digital beard diary app.",
      icon: Gift
    },
    {
      title: "Zero Minimum Order Quantities on Restocks",
      desc: "Keep your capital fluid. After your initial starter shipment, order individual units as fast as your shelves clear, with zero penalty.",
      icon: Package
    },
    {
      title: "Free Local Marketing Geofence",
      desc: "We establish a dedicated free digital advertisement fence around your storefront so local users driving or browsing nearby receive targeted banners promoting your stock.",
      icon: MapPin
    },
    {
      title: "Nation-Wide Dispatch Priority",
      desc: "Eastern Cape stockists receive immediate PE delivery, with swift door-to-door courier dispatch for Cape Town, Joburg, and Durban.",
      icon: Truck
    }
  ];

  // Pricing math configuration for the interactive profit calculator
  const AVG_WHOLESALE_PRICE = 135; // R
  const AVG_RETAIL_PRICE = 280;    // R
  const unitProfit = AVG_RETAIL_PRICE - AVG_WHOLESALE_PRICE;
  const monthlyUnits = estSalesCount * 4.3; // Weekly into monthly
  const projectedRevenue = Math.round(monthlyUnits * AVG_RETAIL_PRICE);
  const projectedCost = Math.round(monthlyUnits * AVG_WHOLESALE_PRICE);
  const projectedProfit = Math.round(monthlyUnits * unitProfit);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const contactId = `stockist-${Date.now()}`;
      const messageText = `Store Name: ${formData.storeName}
Business Sector: ${formData.sector}
Physical Location: ${formData.location}
Intended Selection: ${formData.orderFormat}
Command Intel: ${formData.intelligence}`;

      const payload = {
        name: formData.name,
        email: formData.email,
        subject: "Wholesale",
        message: messageText,
        status: "unread",
        createdAt: serverTimestamp()
      };

      await setDoc(doc(db, "contacts", contactId), payload);
      setSubmitted(true);
    } catch (err: any) {
      console.error("Firestore Error: ", err);
      setErrorMsg("Operational failure. Please verify connection credentials or try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-16">
      {/* High-Impact Hero Header */}
      <div className="bg-gradient-to-r from-dark to-primary/10 border border-white/5 p-10 md:p-16 relative overflow-hidden">
        <div className="relative z-10 max-w-4xl">
          <span className="text-[10px] uppercase font-black text-primary tracking-[0.4em] mb-4 block">Authorized Wholesale Engine &bull; Port Elizabeth</span>
          <h2 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter mb-6 leading-none">
            Empower Your Shelves.<br/>
            <span className="text-white/40">Protect Your Customers.</span>
          </h2>
          <p className="text-white/50 text-base font-light leading-relaxed mb-8 max-w-2xl">
            Tired of corporate-diluted grooming lines with razor-thin margins? Partner with Mr. Mustard. 
            We hand-forge authentic, unrefined botanical beard solutions built for harsh climates, packed with exceptional retail demand and ironclad distributor benefits.
          </p>

          <div className="flex flex-wrap gap-4">
            <button 
              onClick={() => {
                const element = document.getElementById("apply-form-section");
                if (element) element.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-primary text-dark font-black uppercase text-[10px] tracking-widest py-3 px-8 hover:bg-white transition-all flex items-center gap-2"
            >
              Start Your Application <ChevronRight className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-white/50 text-[10px] uppercase font-bold tracking-wider px-4">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
              Accepting Partners for Winter 2026/2027
            </div>
          </div>
        </div>
        <Store className="absolute -right-16 -bottom-16 w-80 h-80 text-white/5 pointer-events-none" />
      </div>

      {/* Interactive Hub Navigation Tabs */}
      <div className="border border-white/5 bg-muted/20 p-2 flex flex-col lg:flex-row gap-2">
        <button
          onClick={() => setActiveTab("perks")}
          className={`flex-1 py-4 font-black uppercase text-[10px] tracking-widest transition-all ${
            activeTab === "perks" ? "bg-primary text-dark" : "text-white/50 hover:text-white hover:bg-white/5"
          }`}
        >
          1. Trade Perks
        </button>
        <button
          onClick={() => setActiveTab("calculator")}
          className={`flex-1 py-4 font-black uppercase text-[10px] tracking-widest transition-all flex items-center justify-center gap-2 ${
            activeTab === "calculator" ? "bg-primary text-dark" : "text-white/50 hover:text-white hover:bg-white/5"
          }`}
        >
          <Calculator className="w-4 h-4" /> 2. Profit Estimator
        </button>
        <button
          onClick={() => setActiveTab("starter")}
          className={`flex-1 py-4 font-black uppercase text-[10px] tracking-widest transition-all flex items-center justify-center gap-2 ${
            activeTab === "starter" ? "bg-primary text-dark" : "text-white/50 hover:text-white hover:bg-white/5"
          }`}
        >
          <Package className="w-4 h-4" /> 3. Starter Bundle
        </button>
        <button
          onClick={() => setActiveTab("exclusivity")}
          className={`flex-1 py-4 font-black uppercase text-[10px] tracking-widest transition-all flex items-center justify-center gap-2 ${
            activeTab === "exclusivity" ? "bg-primary text-dark" : "text-white/50 hover:text-white hover:bg-white/5"
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> 4. Exclusivity &amp; Testers
        </button>
      </div>

      {/* Dynamic Tab Panel Container */}
      <AnimatePresence mode="wait">
        {activeTab === "perks" && (
          <motion.div
            key="perks-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-12"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {WHOLESALE_BENEFITS.map((benefit) => (
                <div key={benefit.title} className="bg-muted/30 border border-white/5 p-8 hover:border-primary/20 transition-all duration-300 relative group">
                  <div className="w-12 h-12 bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-6 group-hover:bg-primary group-hover:text-dark transition-all">
                    <benefit.icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-lg font-black uppercase text-white mb-3 tracking-tight">{benefit.title}</h4>
                  <p className="text-xs text-white/40 leading-relaxed font-light">{benefit.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === "calculator" && (
          <motion.div
            key="calculator-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-muted/30 border border-white/5 p-8 md:p-12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-8">
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-black text-primary tracking-widest block">Interactive Intelligence Matrix</span>
                  <h3 className="text-2xl font-black uppercase italic text-white tracking-tight">Project Your Grooming Profitability</h3>
                  <p className="text-xs text-white/40 font-light leading-relaxed max-w-xl">
                    Adjust the live slider below representing expected weekly unit sales (combined Beard Oils, Beard Washes, balms, and combs) matching your store footprint. Let our trade metrics calculate the automated monthly gains.
                  </p>
                </div>

                {/* Live Slider Block */}
                <div className="bg-dark/50 border border-white/5 p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs uppercase font-black text-white/60 tracking-wider">Estimated Weekly Unit Sales</span>
                    <span className="text-3xl font-black text-primary">{estSalesCount} units</span>
                  </div>
                  <input 
                    type="range" 
                    min="5" 
                    max="150" 
                    value={estSalesCount} 
                    onChange={(e) => setEstSalesCount(parseInt(e.target.value))}
                    className="w-full accent-primary h-2 bg-white/10 outline-none rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-white/30 uppercase font-bold tracking-wider">
                    <span>5 (Micro Retail)</span>
                    <span>50 (High Footprint Barbershop)</span>
                    <span>150 (Exclusive Regional Hub)</span>
                  </div>
                </div>

                {/* Assumptions Footnote */}
                <div className="flex items-start gap-3 bg-primary/5 p-4 border-l-2 border-primary">
                  <p className="text-[11px] text-primary/80 font-light leading-relaxed">
                    <strong>Intel Metric:</strong> Calculations assume a standard 52% average trade discount. Based on our average retail unit cost of R280 against R135 wholesale. Zero marketing overhead included.
                  </p>
                </div>
              </div>

              {/* Live Calculations Display Board */}
              <div className="lg:col-span-5 bg-dark border border-white/10 p-8 flex flex-col justify-between space-y-8 relative">
                <div className="absolute top-4 right-4 text-[9px] uppercase font-black text-white/20 tracking-wider flex items-center gap-1.5">
                  <Percent className="w-3 h-3 text-primary animate-pulse" /> Live Analysis
                </div>

                <div className="space-y-6">
                  <div>
                    <span className="text-[9px] uppercase font-black text-white/30 tracking-widest block mb-1">Estimated Monthly Sales Volume</span>
                    <p className="text-2xl font-black text-white tracking-tight">{Math.round(monthlyUnits)} units / month</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-b border-white/5 py-4">
                    <div>
                      <span className="text-[9px] uppercase font-black text-white/30 tracking-widest block mb-1">Your Price (Wholesale)</span>
                      <p className="text-lg font-black text-white">R{projectedCost.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-black text-white/30 tracking-widest block mb-1">Store Revenue (Retail Value)</span>
                      <p className="text-lg font-black text-white">R{projectedRevenue.toLocaleString()}</p>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-black text-primary tracking-[0.2em] block mb-1">Your Projected Monthly Profit</span>
                    <p className="text-4xl md:text-5xl font-black text-white tracking-tight">R{projectedProfit.toLocaleString()}</p>
                    <span className="text-[10px] text-emerald-500 font-bold block mt-1">~51.7% Overall Net Profit Margin</span>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    const el = document.getElementById("apply-form-section");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="w-full bg-primary/10 hover:bg-primary text-primary hover:text-dark border border-primary/20 hover:border-transparent transition-all py-3 px-6 uppercase font-black text-[10px] tracking-widest flex items-center justify-center gap-2"
                >
                  Secure This Margin Area Now <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "starter" && (
          <motion.div
            key="starter-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-muted/30 border border-white/5 p-8 md:p-12 relative overflow-hidden"
          >
            {/* Background Accent Lines */}
            <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-gradient-to-l from-primary/5 to-transparent pointer-events-none" />

            <div className="max-w-3xl space-y-8 relative z-10">
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-black text-primary tracking-widest bg-primary/10 border border-primary/20 px-3 py-1 inline-block mb-3">No-Commitment Entrance Strategy</span>
                <h3 className="text-3xl font-black uppercase italic text-white tracking-tight">The "Vanguard" Starter Package</h3>
                <p className="text-sm text-white/50 font-light leading-relaxed">
                  We verify other spaces can easily stock Mr. Mustard with a total friction-free launch kit. Secure optimal counter real estate with our custom wholesale entry parcel.
                </p>
              </div>

              {/* Starter Package Items List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: "10x Signature Beard Oils (50ml)", highlight: "Our #1 seller for daily hydration & itch control" },
                  { name: "5x Heavy Duty Beard Washes", highlight: "Gentle recovery wash optimized for styling dust" },
                  { name: "5x Solid Colognes (Renegade Black)", highlight: "Intense portable tobacco & cedar wax lock" },
                  { name: "25x Branded In-Store QR Flyers", highlight: "Informs customers about the unrefined range with a QR code linked straight to the app" },
                  { name: "3x Full-Size Tester Units (On Us!)", highlight: "So your clients can smell and test the frequency live" },
                  { name: "10x Heavyweight Tactical Retail Bags", highlight: "Branded unbleached kraft apothecary wraps" }
                ].map((item, index) => (
                  <div key={index} className="flex gap-4 p-4 bg-dark/40 border border-white/5 items-start">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <h5 className="text-xs font-black uppercase text-white mb-0.5">{item.name}</h5>
                      <p className="text-[10px] text-white/40 font-light">{item.highlight}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pricing breakdown */}
              <div className="bg-dark/70 border border-white/10 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                  <span className="text-[9px] uppercase font-black text-white/30 tracking-widest block">Complete Trade Package Worth R4,600</span>
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-black text-white">Only R2,250</span>
                    <span className="text-sm font-bold text-emerald-500 uppercase tracking-wide">Save 51% Off Bundle Value</span>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    const el = document.getElementById("apply-form-section");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="bg-primary text-dark font-black uppercase text-[10px] tracking-widest py-3 px-8 hover:bg-white transition-all flex items-center gap-2 w-full md:w-auto justify-center"
                >
                  Reserve Starter Package <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "exclusivity" && (
          <motion.div
            key="exclusivity-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-12"
          >
            {/* Split row: Tester Kit and Territory Guarantee */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Card 1: Free tester package */}
              <div className="bg-gradient-to-br from-primary/10 via-dark to-dark border border-primary/20 p-8 md:p-10 relative group overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl pointer-events-none" />
                <div className="relative z-10 space-y-6">
                  <div className="w-12 h-12 bg-primary/20 border border-primary/30 flex items-center justify-center text-primary">
                    <Gift className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-primary tracking-widest block mb-1">Zero Cost &bull; Immediate Shipping</span>
                    <h4 className="text-2xl font-black uppercase italic text-white tracking-tight">Free Discovery Tester Pack</h4>
                    <p className="text-xs text-white/50 leading-relaxed font-light mt-2">
                      Not ready to purchase a starter parcel? We'll Courier a customized **Discovery Box (containing 5x 5ml tester vials of our top botanical beard formulas)** directly to your store, free of charge. 
                      Test the scent, feel the absorption, and observe your regular clients' reactions to the unrefined organic cedarwood oils before placing any order.
                    </p>
                  </div>
                  
                  <ul className="space-y-2 border-t border-white/5 pt-4">
                    <li className="text-[10px] text-emerald-500 uppercase font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> samples are gratis (wholesale stockist orders require freight)
                    </li>
                    <li className="text-[10px] text-white/40 uppercase font-mono flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Includes Counter catalog sheets &amp; raw ingredients guide
                    </li>
                  </ul>

                  <button 
                    type="button"
                    onClick={() => {
                      setFormData(prev => ({ ...prev, orderFormat: "Request Product Samples First" }));
                      const el = document.getElementById("apply-form-section");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="bg-primary text-dark font-black uppercase text-[10px] tracking-widest py-3 px-6 hover:bg-white transition-all flex items-center gap-2 cursor-pointer"
                  >
                    Select Samples Option in Form <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Card 2: Territory Exclusivity */}
              <div className="bg-gradient-to-b from-muted/30 to-muted/10 border border-white/5 p-8 md:p-10 relative group overflow-hidden">
                <div className="relative z-10 space-y-6">
                  <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center text-primary">
                    <ShieldCheck className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-white/30 tracking-widest block mb-1">Density Allocation Rules</span>
                    <h4 className="text-2xl font-black uppercase italic text-white tracking-tight">Geographic Exclusivity Protections</h4>
                    <p className="text-xs text-white/50 leading-relaxed font-light mt-2">
                      We protect our retail partners' local markets carefully. In small towns, we provide absolute sole rights (1 stockist max). In larger towns, we cap at 2 stockists max. In major cities, we limit density to 5 to 8 stockists depending on geographical scale. Every onboarding application is evaluated individually on its own merit to secure sustainable local demand.
                    </p>
                  </div>
                  
                  <ul className="space-y-2 border-t border-white/5 pt-4">
                    <li className="text-[10px] text-white/40 uppercase font-mono flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Calibrated density prevents local price dilution or retail clashes
                    </li>
                    <li className="text-[10px] text-white/40 uppercase font-mono flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Active marketing geofence advertises to users near your shop
                    </li>
                  </ul>

                  <div className="text-[10px] text-primary font-black uppercase tracking-wider bg-primary/5 p-3 border border-primary/10">
                    &bull; EVERY APPLICATION EVALUATED INDIVIDUALLY FOR FAIR MARKET DISTRIBUTION
                  </div>
                </div>
              </div>
            </div>

            {/* Wholesale Trade FAQ Block */}
            <div className="border border-white/5 bg-dark/40 p-8 md:p-12 space-y-8">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-primary tracking-widest block">Operational Clarity Matrix</span>
                <h3 className="text-xl font-black uppercase italic text-white tracking-tight">Frequently Asked Wholesale Questions</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  {
                    q: "Are there shipping fees on restocks?",
                    a: "Yes. Due to the high trade discount margins (averaging 51% off retail) and heavy physical volume/weight of bulk stockist packages, shipping costs are on the stockist. As a small business, we cannot carry these heavy logistics costs. Delivery rates range from R150 to R600 depending on size and weight. We strive to select the best couriers with the least damage history, preferring Courier Guy and Pudo for smaller orders where available."
                  },
                  {
                    q: "How fast do shipments arrive?",
                    a: "Eastern Cape packages are delivered standard next business day. Major metropolitan centers (Joburg, Cape Town, Durban) arrive within 48 to 72 hours max."
                  },
                  {
                    q: "What is your refund/damage policy?",
                    a: "Absolute risk immunity. If any glass breaks or seals crack during transit, we replace those items instantly at our cost with zero administrative friction."
                  },
                  {
                    q: "Is there an expiry date on the goods?",
                    a: "Because we formulate using unrefined cold-pressed oils and organic beeswax, our items have an incredible 18-month stable shelf life. All batches are freshly small-batch milled."
                  }
                ].map((faq, index) => (
                  <div key={index} className="space-y-2 bg-white/2 p-5 border border-white/5">
                    <h5 className="text-xs font-black uppercase text-white flex items-center gap-2">
                      <Sparkles className="w-3 h-3 text-primary" /> {faq.q}
                    </h5>
                    <p className="text-[11px] text-white/45 font-light leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div id="apply-form-section" className="grid grid-cols-1 lg:grid-cols-12 gap-16 pt-8 border-t border-white/5">
        {/* Sector Grid */}
        <div className="lg:col-span-4 space-y-8">
          <h3 className="text-2xl font-black uppercase italic tracking-tight">Aligned Retail Sectors</h3>
          <p className="text-xs text-white/40 leading-relaxed font-light">
            We partner exclusively with storefronts that represent clean craftsmanship, style, and uncompromising service excellence.
          </p>

          <div className="space-y-6">
            {SECTORS.map((sector) => (
              <div key={sector.name} className="flex gap-6 items-start p-4 bg-muted/10 border border-white/5">
                <div className="w-10 h-10 bg-white/5 border border-white/10 flex items-center justify-center text-primary shrink-0">
                  <sector.icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase text-white mb-1">{sector.name}</h4>
                  <p className="text-[11px] text-white/30 font-light leading-relaxed">{sector.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-6 border-t border-white/5 space-y-4">
            <div className="flex items-center gap-4 text-primary font-black uppercase text-[10px] tracking-widest">
              <TrendingUp className="w-4 h-4" /> Partnership Milestones
            </div>
            <ul className="space-y-3">
              {[
                "Wholesale Portal Access within 48 Hours",
                "In-store promotional QR flyers ship with first order",
                "Automatic directory launch on map",
                "Dedicated South African partner manager coordinate"
              ].map(benefit => (
                <li key={benefit} className="text-xs text-white/50 flex items-start gap-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" /> 
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Application Form */}
        <div className="lg:col-span-8 bg-white/2 border border-white/10 p-8 md:p-12 relative">
          <div className="mb-8">
            <h3 className="text-2xl font-black uppercase italic tracking-tight text-white">Wholesale Onboarding Request</h3>
            <p className="text-xs text-white/40 font-light mt-1">
              Provide your business credentials. Let's establish our product presence in your zip code area today.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {!submitted ? (
              <motion.form 
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit} 
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-white/40 tracking-widest block font-mono">Business / Store Name</label>
                    <input 
                      required 
                      type="text" 
                      value={formData.storeName}
                      onChange={(e) => setFormData(prev => ({ ...prev, storeName: e.target.value }))}
                      className="w-full bg-dark border border-white/10 p-4 text-sm focus:outline-none focus:border-primary transition-colors text-white font-light" 
                      placeholder="e.g. Cape Town Surf Collective" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-white/40 tracking-widest block font-mono">Business Type</label>
                    <select 
                      value={formData.sector}
                      onChange={(e) => setFormData(prev => ({ ...prev, sector: e.target.value }))}
                      className="w-full bg-dark border border-white/10 p-4 text-sm focus:outline-none focus:border-primary transition-colors text-white font-light"
                    >
                      {SECTORS.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-white/40 tracking-widest block font-mono">Contact Person</label>
                    <input 
                      required 
                      type="text" 
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-dark border border-white/10 p-4 text-sm focus:outline-none focus:border-primary transition-colors text-white font-light" 
                      placeholder="e.g. Jean-Luc"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-white/40 tracking-widest block font-mono">Work Email</label>
                    <input 
                      required 
                      type="email" 
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full bg-dark border border-white/10 p-4 text-sm focus:outline-none focus:border-primary transition-colors text-white font-light" 
                      placeholder="e.g. partner@barbershop.co.za"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-white/40 tracking-widest block font-mono">Location / City &amp; Province</label>
                  <input 
                    required 
                    type="text" 
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    className="w-full bg-dark border border-white/10 p-4 text-sm focus:outline-none focus:border-primary transition-colors text-white font-light" 
                    placeholder="e.g. Gqeberha, Eastern Cape"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-white/40 tracking-widest block font-mono">Intended Initial Order Format</label>
                  <select 
                    value={formData.orderFormat}
                    onChange={(e) => setFormData(prev => ({ ...prev, orderFormat: e.target.value }))}
                    className="w-full bg-dark border border-white/10 p-4 text-sm focus:outline-none focus:border-primary transition-colors text-white font-light"
                  >
                    <option value='The "Vanguard" Starter Package (Physical flyers & QR + 20 selected items - R2,250)'>The "Vanguard" Starter Package (Physical flyers & QR + 20 selected items - R2,250)</option>
                    <option value="Custom Initial Parcel Selection">Custom Initial Parcel Selection</option>
                    <option value="Request Product Samples First">Request Product Samples First</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-white/40 tracking-widest block font-mono">Command Intelligence (Why us?)</label>
                  <textarea 
                    value={formData.intelligence}
                    onChange={(e) => setFormData(prev => ({ ...prev, intelligence: e.target.value }))}
                    className="w-full bg-dark border border-white/10 p-4 text-sm focus:outline-none focus:border-primary transition-colors text-white h-32 font-light" 
                    placeholder="Tell us about your space and clientele..."
                  />
                </div>

                {errorMsg && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 text-[10px] text-red-500 font-bold uppercase tracking-widest text-center font-mono">
                    {errorMsg}
                  </div>
                )}

                <button 
                  disabled={isSubmitting}
                  className="w-full py-5 bg-primary text-dark font-black uppercase text-xs tracking-[0.2em] shadow-gold hover:bg-white disabled:bg-primary/50 transition-all flex items-center justify-center gap-3"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-dark" />
                      Encrypting Request...
                    </>
                  ) : (
                    <>
                      Submit Tactical Request <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <p className="text-[10px] text-white/20 italic text-center font-mono">
                  By submitting, you consent to our team reviewing your business profile for partnership alignment.
                </p>
              </motion.form>
            ) : (
              <motion.div 
                key="success"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center py-16"
              >
                <ShieldCheck className="w-16 h-16 text-primary mx-auto mb-6" />
                <h3 className="text-2xl font-black uppercase italic mb-2 text-white">Intel Received</h3>
                <p className="text-white/40 max-w-sm mx-auto font-light leading-relaxed mb-8 text-xs">
                  Your stockist application has been encrypted and sent to our logistics command. Our team will review your business and reach out within 48 hours.
                </p>
                <button 
                  onClick={() => setSubmitted(false)}
                  className="px-10 py-3.5 border border-white/10 text-white font-black uppercase text-[9px] tracking-widest hover:bg-white/5 transition-all"
                >
                  Apply for another location
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
