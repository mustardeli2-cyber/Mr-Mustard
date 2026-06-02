import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShoppingBag, 
  Sparkles, 
  Check, 
  ChevronRight, 
  Info, 
  ArrowRight,
  ShieldCheck,
  Truck,
  Droplets,
  Wind,
  Zap,
  CreditCard,
  Search,
  X,
  Flame,
  Tag,
  Gift,
  Building2,
  MapPin
} from "lucide-react";
import Logo from "./Logo";
import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  doc, 
  setDoc,
  Timestamp
} from "firebase/firestore";
import { db } from "../lib/firebase";

interface Product {
  id: any;
  name: string;
  description: string;
  short_description?: string;
  price: any;
  category?: string;
  icon?: React.ReactNode;
  tags?: string[];
  images?: { src: string }[];
}

const PRODUCTS: any[] = [
  {
    id: "mm-wash-01",
    name: "Mr Mustard Wash",
    description: "Our signature beard shampoo. Deep-cleaning formula that resets your beard's texture without stripping essential oils.",
    price: 180,
    category: "wash",
    icon: <Droplets className="w-6 h-6 text-blue-400" />,
    tags: ["Best Seller", "Deep Clean"]
  },
  {
    id: "mm-beard-oil-01",
    name: "Mr Mustard Beard Oil",
    description: "The cornerstone of the ritual. Cold-pressed oils for maximum hydration and a commanding artisan scent.",
    price: 240,
    category: "oil",
    icon: <Sparkles className="w-6 h-6 text-primary" />,
    tags: ["Growth", "Hydration"]
  },
  {
    id: "mm-balm-01",
    name: "Mr Mustard Balm",
    description: "Precision-engineered sculpting balm for structural control and a natural, sharp finish.",
    price: 210,
    category: "balm",
    icon: <Wind className="w-6 h-6 text-yellow-400" />,
    tags: ["Max Hold", "Sculpt"]
  },
  {
    id: "mm-shaving-oil-01",
    name: "Mr Mustard Shaving Oil",
    description: "Artisan shaving oil for the boardroom-ready professional. Eliminates razor burn through superior lubrication.",
    price: 195,
    category: "shave",
    icon: <ShieldCheck className="w-6 h-6 text-green-400" />,
    tags: ["Smooth", "Sensitive"]
  },
  {
    id: "mm-wax-01",
    name: "Mr Mustard Moustache Wax",
    description: "High-integrity wax for detailed moustache architecture and all-day structural support.",
    price: 150,
    category: "wax",
    icon: <Zap className="w-6 h-6 text-orange-400" />,
    tags: ["Detail", "Hold"]
  },
  {
    id: "mm-comb-01",
    name: "Wooden Combs",
    description: "Hand-finished wooden combs designed to stimulate the scalp and distribute oils without static.",
    price: 120,
    category: "accessory",
    icon: <ArrowRight className="w-6 h-6 text-primary" />,
    tags: ["Essential", "Anti-Static"]
  },
  {
    id: "mm-bundle-01",
    name: "Apothecary Starter Pack",
    description: "The ultimate dual-frequency transition bundle. Combines full-size MR Wash and Signature Beard Oil inside a branded apothecary cedar container for ultimate freshness.",
    price: 330,
    category: "bundle",
    icon: <Gift className="w-6 h-6 text-emerald-400" />,
    tags: ["On Sale", "Promo Bundle", "20% Off"]
  },
  {
    id: "mm-cologne-01",
    name: "Solid Cologne (Renegade Blend)",
    description: "Unrefined solid wax formulation engineered with wild organic cedarwood, dark tobacco leaf, and amber. Provides deep, long-lasting tactical scent locking.",
    price: 285,
    category: "cologne",
    icon: <Sparkles className="w-6 h-6 text-purple-400" />,
    tags: ["New Arrival", "Premium"]
  }
];

export default function Store({ 
  user,
  userId, 
  onNavigateToReferral,
  products = [] 
}: { 
  user?: any;
  userId: string, 
  onNavigateToReferral?: () => void,
  products?: Product[]
}) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [checkoutStatus, setCheckoutStatus] = useState<"idle" | "processing" | "success">("idle");
  const [searchQuery, setSearchQuery] = useState("");
  const [fulfillmentMode, setFulfillmentMode] = useState<"delivery" | "pickup">("delivery");

  const isStockist = user?.role === "stockist";

  const PROMOTIONS = [
    {
      id: "mm-bundle-01",
      label: "On Sale",
      badge: "Save R90 // Special Invite",
      title: "Apothecary Starter Pack",
      price: 330,
      originalPrice: 420,
      tagline: "The absolute dual-frequency recovery kit. Heavy-duty Wash + cold-pressed Beard Oil.",
      ctaText: "View Deal",
      bgImage: "https://images.unsplash.com/photo-1549439602-43ebcb232811?auto=format&fit=crop&q=80&w=600",
      theme: "border-primary/20 hover:border-primary/50"
    },
    {
      id: "mm-cologne-01",
      label: "New Arrival",
      badge: "Scent Lock // New Arrival",
      title: "Solid Cologne (Renegade)",
      price: 285,
      tagline: "Unrefined solid wax formulation with cedarwood, tobacco leaf, and wild amber.",
      ctaText: "Shop Now",
      bgImage: "https://images.unsplash.com/photo-1590159763121-7c9ff334a19b?auto=format&fit=crop&q=80&w=600",
      theme: "border-purple-500/10 hover:border-purple-500/30"
    },
    {
      id: "mm-beard-oil-01",
      label: "Best Seller",
      badge: "Brotherhood Choice // Classic",
      title: "Mr Mustard Beard Oil",
      price: 240,
      tagline: "High-integrity cold-pressed oil. Hydrates, nourishes, and tames your facial domain.",
      ctaText: "Shop Now",
      bgImage: "https://images.unsplash.com/photo-1626285861696-9f0bf5a49c6d?auto=format&fit=crop&q=80&w=600",
      theme: "border-blue-500/10 hover:border-blue-500/30"
    }
  ];

  const handlePromoClick = (promoId: string) => {
    // 1. Check in displayProducts
    let found = displayProducts.find(p => p.id === promoId);
    
    // 2. Fallback to general static PRODUCTS array
    if (!found) {
      const staticItem = PRODUCTS.find(p => p.id === promoId);
      if (staticItem) {
        found = {
          id: staticItem.id,
          name: staticItem.name,
          description: staticItem.description,
          short_description: staticItem.description,
          price: staticItem.price.toString(),
          category: staticItem.category,
          icon: staticItem.icon,
          tags: staticItem.tags,
          images: [{ src: "https://images.unsplash.com/photo-1626285861696-9f0bf5a49c6d?auto=format&fit=crop&q=80&w=600" }]
        };
      }
    }

    // 3. Absolute fallback dynamically construct
    if (!found) {
      const promoObj = PROMOTIONS.find(pr => pr.id === promoId);
      if (promoObj) {
        found = {
          id: promoObj.id,
          name: promoObj.title,
          description: promoObj.tagline,
          short_description: promoObj.tagline,
          price: promoObj.price.toString(),
          category: "promo",
          tags: [promoObj.label],
          images: [{ src: promoObj.bgImage }]
        };
      }
    }

    if (found) {
      setSelectedProduct(found);
      setFulfillmentMode("delivery");
    }
  };

  const displayProducts: Product[] = (products.length > 0 ? products : PRODUCTS.map(p => ({
    id: p.id,
    name: p.name,
    description: p.description,
    short_description: p.description,
    price: p.price.toString(),
    category: p.category,
    icon: p.icon,
    tags: p.tags,
    images: [{ src: "https://images.unsplash.com/photo-1626285861696-9f0bf5a49c6d?auto=format&fit=crop&q=80&w=600" }]
  }))).filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.tags?.some(tag => (typeof tag === 'string' ? tag : tag.name).toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handlePurchase = async (product: Product) => {
    setCheckoutStatus("processing");
    
    // General user gets free delivery over R500, stockists never do.
    const productPrice = Number(product.price);
    const deservesFreeShipping = !isStockist && productPrice >= 500;
    const shippingFee = fulfillmentMode === "delivery" ? (deservesFreeShipping ? 0 : 60) : 0;
    const finalPrice = productPrice + shippingFee;
    
    try {
      // 1. Create Order
      await addDoc(collection(db, `users/${userId}/orders`), {
        userId,
        productId: product.id,
        productName: product.name,
        amount: finalPrice,
        shippingFee,
        fulfillmentType: fulfillmentMode,
        status: fulfillmentMode === "pickup" ? "ready_for_pickup" : "pending",
        createdAt: serverTimestamp()
      });

      // 2. Create Notification
      const notificationTitle = fulfillmentMode === "pickup" ? "HQ Pickup Confirmed" : "Order Confirmed";
      const notificationMessage = fulfillmentMode === "pickup"
        ? `Order for ${product.name} (R${finalPrice}) is confirmed for local collection! Skip delivery costs and head to 26 Brister Crescent, Mount Croix.`
        : `Your ${product.name} (R${finalPrice}) is being prepared for standard road-freight. Delivery tracking active.`;

      await addDoc(collection(db, `users/${userId}/notifications`), {
        userId,
        title: notificationTitle,
        message: notificationMessage,
        type: "order",
        isRead: false,
        createdAt: serverTimestamp()
      });

      setCheckoutStatus("success");
      setTimeout(() => {
        setCheckoutStatus("idle");
        setSelectedProduct(null);
      }, 2000);
    } catch (error) {
      console.error("Purchase failed:", error);
      setCheckoutStatus("idle");
    }
  };

  const handleRestockSubscription = async (product: Product) => {
    try {
       const subId = `sub_${Date.now()}`;
       const nextMonth = new Date();
       nextMonth.setMonth(nextMonth.getMonth() + 1);

       await setDoc(doc(db, `users/${userId}/subscriptions`, subId), {
         userId,
         productId: product.id,
         productName: product.name,
         frequency: "monthly",
         status: "active",
         nextDeliveryDate: nextMonth,
         price: product.price * 0.85, // 15% discount for sub
         createdAt: serverTimestamp()
       });

       await addDoc(collection(db, `users/${userId}/notifications`), {
        userId,
        title: "Restock Activated",
        message: `You've locked in the 15% loyalty rate for ${product.name}.`,
        type: "loyalty",
        isRead: false,
        createdAt: serverTimestamp()
      });

      setSelectedProduct(null);
      alert("Auto-Restock activated with 15% discount!");
    } catch (error) {
      console.error("Subscription failed:", error);
    }
  };

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 pb-8 border-b border-white/5">
        <div className="flex items-center gap-6">
          <Logo className="w-16 h-16 shrink-0" />
          <div>
            <h2 className="text-4xl font-black text-white tracking-tighter mb-2">Curated Supply</h2>
            <div className="relative group max-w-sm mt-4">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find Your Tool..."
                className="w-full bg-white/5 border border-white/10 py-3 pl-12 pr-4 text-xs font-black uppercase tracking-widest focus:border-primary/50 focus:bg-white/10 outline-none transition-all"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4 text-[10px] uppercase font-black text-white/20 tracking-widest">
           <Truck className="w-4 h-4" /> Global Frequency Shipping enabled
        </div>
      </div>

      {!searchQuery && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 bg-primary animate-pulse" />
              <h3 className="text-xs uppercase font-black tracking-[0.3em] text-primary">Featured Supplies // Live Promotions</h3>
            </div>
            <div className="text-[9px] uppercase font-black text-white/30 tracking-widest hidden sm:block">
              Priority Intel Sequence Active
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PROMOTIONS.map((promo) => (
              <div 
                key={promo.id}
                onClick={() => handlePromoClick(promo.id)}
                className={`relative group overflow-hidden border bg-muted/30 hover:bg-muted/50 p-6 flex flex-col justify-between h-[340px] cursor-pointer transition-all duration-300 ${promo.theme}`}
              >
                {/* Image Background with Darkening Overlays */}
                <div className="absolute inset-0 z-0">
                  <img 
                    src={promo.bgImage} 
                    alt={promo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-15 group-hover:scale-105 group-hover:opacity-25 transition-all duration-700 grayscale"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/70 to-transparent" />
                </div>

                <div className="relative z-10 space-y-4">
                  {/* Badge */}
                  <div className="flex justify-between items-start">
                    <span className="text-[8px] uppercase font-black bg-primary/10 text-primary border border-primary/20 px-2.5 py-1 tracking-widest">
                      {promo.badge}
                    </span>
                    <span className="text-[9px] uppercase font-bold text-white/40 tracking-wider">
                      {promo.label}
                    </span>
                  </div>

                  {/* Title & Tagline */}
                  <div>
                    <h4 className="text-2xl font-black text-white tracking-tight uppercase group-hover:text-primary transition-colors leading-none mb-2">
                      {promo.title}
                    </h4>
                    <p className="text-xs text-white/50 font-light leading-relaxed max-w-xs group-hover:text-white/70 transition-colors">
                      {promo.tagline}
                    </p>
                  </div>
                </div>

                {/* Price and CTA */}
                <div className="relative z-10 flex items-end justify-between border-t border-white/5 pt-4">
                  <div>
                    {promo.originalPrice && (
                      <span className="text-[10px] text-white/30 line-through tracking-wider block mb-0.5 uppercase">
                        Was R{promo.originalPrice}
                      </span>
                    )}
                    <span className="text-2xl font-black text-white leading-none tracking-tight">
                      R{promo.price}
                    </span>
                  </div>

                  <button className="flex items-center gap-2 bg-primary/10 hover:bg-primary text-primary hover:text-dark border border-primary/20 py-2.5 px-4 font-black uppercase text-[10px] tracking-widest transition-all">
                    {promo.ctaText}
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 pt-6 pb-2">
            <div className="h-[1px] flex-1 bg-white/5" />
            <span className="text-[9px] uppercase font-bold tracking-[0.3em] text-white/20">The Entire Collection</span>
            <div className="h-[1px] flex-1 bg-white/5" />
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {displayProducts.map((product, i) => {
          const productId = (typeof product.id === 'string' || typeof product.id === 'number') 
            ? product.id 
            : (product.id?.id || `product-${i}`);
            
          return (
            <motion.div 
              key={productId}
              layoutId={`product-${productId}`}
              onClick={() => { setSelectedProduct(product); setFulfillmentMode("delivery"); }}
              className="bg-white/2 border border-white/5 hover:border-primary/30 transition-all group cursor-pointer relative flex flex-col p-8"
            >
             <div className="absolute top-4 right-4">
                <div className="flex gap-1">
                  {((product as any).tags || ["In Stock"]).map((tag: any, idx: number) => {
                    const tagText = typeof tag === 'string' ? tag : (tag?.name || "Premium");
                    return (
                      <span key={`${product.id}-tag-${idx}`} className="text-[7px] font-black uppercase bg-primary/10 text-primary px-1.5 py-0.5 tracking-widest leading-none">
                        {tagText}
                      </span>
                    );
                  })}
                </div>
             </div>

            <div className="w-16 h-16 border border-white/10 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform bg-white/5 overflow-hidden">
               {((product as any).icon) ? (product as any).icon : (
                 <img src={product.images?.[0]?.src} className="w-full h-full object-cover" />
               )}
            </div>

            <div className="flex-1">
              <h3 className="text-lg font-bold text-white mb-2 tracking-tight group-hover:text-primary transition-colors">
                {typeof product.name === 'string' ? product.name : (product.name as any)?.name || 'Utility Item'}
              </h3>
              <div className="text-[11px] text-white/30 leading-relaxed mb-6 font-light line-clamp-2" dangerouslySetInnerHTML={{ __html: (typeof product.short_description === 'string' ? product.short_description : product.description) || '' }}>
              </div>
            </div>

            <div className="flex justify-between items-center pt-6 border-t border-white/5">
               <span className="text-xl font-black text-white tracking-tight">R{product.price}</span>
               <div className="p-2 border border-white/10 group-hover:bg-primary group-hover:text-dark transition-all">
                  <ShoppingBag className="w-4 h-4" />
               </div>
            </div>
          </motion.div>
        );
      })}
      {displayProducts.length === 0 && (
        <div className="col-span-full py-24 text-center border border-white/5 bg-white/2">
          <Search className="w-12 h-12 text-white/10 mx-auto mb-6" />
          <h3 className="text-xl font-black uppercase italic tracking-tighter text-white/40">No Signals Found</h3>
          <p className="text-xs text-white/20 uppercase tracking-widest mt-2">Adjust your frequency and check the vault again.</p>
          <button 
            onClick={() => setSearchQuery("")}
            className="mt-8 px-6 py-3 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest hover:bg-primary hover:text-dark transition-all"
          >
            Reset Frequency
          </button>
        </div>
      )}
    </div>

      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="absolute inset-0 bg-dark/95 backdrop-blur-xl"
            />
            
            <motion.div 
              layoutId={`product-${selectedProduct.id}`}
              className="relative w-full max-w-4xl bg-muted border border-white/10 overflow-hidden grid grid-cols-1 md:grid-cols-2"
            >
              <div className="p-12 flex flex-col items-center justify-center bg-white/2 border-r border-white/5 relative overflow-hidden">
                 <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary blur-[120px] rounded-full" />
                 </div>
                 <div className="w-48 h-48 border border-white/10 flex items-center justify-center mb-8 relative bg-white/5 overflow-hidden">
                    <div className="absolute inset-4 border border-primary/20" />
                    {((selectedProduct as any).icon) ? React.cloneElement((selectedProduct as any).icon as React.ReactElement, { className: "w-20 h-20 text-primary" }) : (
                      <img src={selectedProduct.images?.[0]?.src} className="w-full h-full object-cover" />
                    )}
                  </div>
                 <div className="text-center">
                    <h4 className="text-[10px] uppercase font-black text-primary tracking-[0.3em] mb-2">Vault Item {selectedProduct.id}</h4>
                    <h3 className="text-3xl font-black text-white tracking-tighter truncate max-w-xs">{selectedProduct.name}</h3>
                 </div>
              </div>

              <div className="p-12 flex flex-col justify-between">
                 <div>
                    <div className="flex justify-between items-start mb-8">
                       <div className="flex flex-col">
                          <span className="text-4xl font-black text-white tracking-tighter">
                            R{Number(selectedProduct.price) + (fulfillmentMode === "delivery" ? (!isStockist && Number(selectedProduct.price) >= 500 ? 0 : 60) : 0)}
                          </span>
                          {fulfillmentMode === "delivery" ? (
                            <span className="text-[10px] text-white/40 uppercase tracking-widest mt-1">{!isStockist && Number(selectedProduct.price) >= 500 ? "✓ Free Delivery (Over R500)" : isStockist ? "Includes R60 Delivery (Stockists Excluded)" : "Includes R60 Delivery"}</span>
                          ) : (
                            <span className="text-[10px] text-primary uppercase font-bold tracking-widest mt-0.5">HQ Local Pickup // Save R60</span>
                          )}
                       </div>
                       <button onClick={() => setSelectedProduct(null)} className="p-2 hover:bg-white/5 transition-colors">
                          <X className="w-6 h-6 text-white/20 hover:text-white" />
                       </button>
                    </div>

                    <div className="space-y-6 mb-8">
                       <p className="text-sm text-white/40 leading-relaxed font-light">
                          Our {selectedProduct.name} is a cornerstone of the Mr Mustard daily ritual. 
                          Engineered for maximum effectiveness and minimal interference.
                       </p>
                       <div className="grid grid-cols-2 gap-4">
                          <div className="p-4 border border-white/5 bg-white/2">
                             <ShieldCheck className="w-4 h-4 text-primary mb-2" />
                             <span className="text-[9px] uppercase font-black text-white/60 tracking-widest block">Quality Assured</span>
                             <span className="text-[10px] text-white/20">Hand-Batch Production</span>
                          </div>
                          <div className="p-4 border border-white/5 bg-white/2">
                             <Truck className="w-4 h-4 text-primary mb-2" />
                             <span className="text-[9px] uppercase font-black text-white/60 tracking-widest block">Neural Delivery</span>
                             <span className="text-[10px] text-white/20">48h Calibration Window</span>
                          </div>
                       </div>
                       
                       {/* Fulfillment Selector */}
                       <div className="border-t border-white/5 pt-6 space-y-4">
                         <span className="text-[9px] uppercase font-black text-primary tracking-[0.2em] block">Select Fulfillment Channel</span>
                         <div className="grid grid-cols-2 gap-4 col-span-2">
                           <button 
                             type="button"
                             onClick={() => setFulfillmentMode("delivery")}
                             className={`p-4 border text-left rounded-sm transition-all flex flex-col justify-between h-28 cursor-pointer ${fulfillmentMode === "delivery" ? "border-primary bg-primary/5" : "border-white/5 bg-white/2 hover:border-white/10"}`}
                           >
                             <div className="flex justify-between items-start w-full">
                               <Truck className={`w-4 h-4 ${fulfillmentMode === "delivery" ? "text-primary" : "text-white/40"}`} />
                               <span className="text-[10px] font-mono font-bold text-white/60">R60.00</span>
                             </div>
                             <div>
                               <span className="text-[9px] uppercase font-black text-white tracking-widest block">Road Freight Delivery</span>
                               <span className="text-[8px] text-white/40 leading-none">48h-72h direct shipping.</span>
                             </div>
                           </button>
                           
                           <button 
                             type="button"
                             onClick={() => setFulfillmentMode("pickup")}
                             className={`p-4 border text-left rounded-sm transition-all flex flex-col justify-between h-28 cursor-pointer ${fulfillmentMode === "pickup" ? "border-primary bg-primary/5 shadow-gold" : "border-white/5 bg-white/2 hover:border-white/10"}`}
                           >
                             <div className="flex justify-between items-start w-full">
                               <Building2 className={`w-4 h-4 ${fulfillmentMode === "pickup" ? "text-primary" : "text-white/40"}`} />
                               <span className="text-[9.5px] font-mono font-black text-primary bg-primary/10 border border-primary/20 px-1.5 py-0.5">FREE</span>
                             </div>
                             <div>
                               <span className="text-[9px] uppercase font-black text-white tracking-widest block">HQ Local Collection</span>
                               <span className="text-[8.5px] text-primary font-bold leading-none">Save delivery costs!</span>
                             </div>
                           </button>
                         </div>

                         {fulfillmentMode === "pickup" && (
                           <motion.div 
                             initial={{ opacity: 0, y: 5 }}
                             animate={{ opacity: 1, y: 0 }}
                             className="p-4 border border-primary/20 bg-primary/5 flex gap-3 items-start"
                           >
                             <MapPin className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                             <div className="space-y-1 bg-transparent">
                               <h5 className="text-[9px] font-black uppercase text-primary tracking-wider">Pickup Site Verified</h5>
                               <p className="text-[10px] text-white/70 font-light leading-relaxed">
                                 Collect at <span className="font-bold text-white">Mr Mustard HQ</span>:<br/> 
                                 <span className="font-semibold text-primary">26 Brister Crescent, Mount Croix, Port Elizabeth</span>.<br />
                                 Ready in 2-4 hours (Mon-Fri 08:00 - 17:00).
                               </p>
                             </div>
                           </motion.div>
                         )}
                       </div>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <button 
                      onClick={() => handlePurchase(selectedProduct)}
                      disabled={checkoutStatus !== "idle"}
                      className="w-full h-16 bg-primary text-dark font-black uppercase text-[12px] tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-white transition-colors"
                    >
                      {checkoutStatus === "processing" ? "Syncing Transaction..." : 
                       checkoutStatus === "success" ? "Order Visualized" : 
                       <>Immediate Acquisition <ArrowRight className="w-4 h-4" /></>}
                    </button>
                    
                    <button 
                      onClick={() => handleRestockSubscription(selectedProduct)}
                      className="w-full h-16 border border-white/10 text-white font-black uppercase text-[12px] tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-white/5 transition-colors group"
                    >
                      Establish Auto-Restock 
                      <span className="text-primary hidden group-hover:inline ml-2 text-[10px]">-15%</span>
                    </button>
                 </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {!isStockist ? (
        <div className="bg-primary/5 border border-primary/20 p-10 flex flex-col md:flex-row items-center gap-8 justify-between">
           <div className="flex items-center gap-8">
              <div className="w-16 h-16 rounded-full border border-primary flex items-center justify-center bg-primary/10">
                 <Zap className="w-8 h-8 text-primary" />
              </div>
              <div>
                 <h4 className="text-xl font-bold mb-1 tracking-tight">Recruit & Earn</h4>
                 <p className="text-sm text-white/40 font-light">
                    Enlist your brothers to earn 200 XP per referral. Redeem XP for instant store credit.
                 </p>
              </div>
           </div>
           <button 
            onClick={onNavigateToReferral}
            className="px-8 py-4 bg-white text-dark font-black uppercase text-[10px] tracking-widest hover:bg-primary transition-colors"
           >
              Recruit Your Circle
           </button>
        </div>
      ) : (
        <div className="bg-amber-500/5 border border-amber-500/20 p-10 flex flex-col md:flex-row items-center gap-8 justify-between">
           <div className="flex items-center gap-8">
              <div className="w-16 h-16 rounded-full border border-amber-500 flex items-center justify-center bg-amber-500/10">
                 <Info className="w-8 h-8 text-amber-500" />
              </div>
              <div>
                 <h4 className="text-xl font-bold text-white mb-1 tracking-tight">Stockist Loyalty Exclusions</h4>
                 <p className="text-xs text-white/40 font-light">
                    Your profile is authenticated as an official Mr Mustard Stockist. Under massive B2B wholesale trade discount schedules, stockist accounts do not qualify for referral XP/point accumulation or coupon campaigns.
                 </p>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
