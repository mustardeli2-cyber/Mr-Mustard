import { motion } from "motion/react";
import { ArrowRight, ShoppingBag, Wind, Droplets, Scissors, Star, ChevronDown, Instagram, Twitter, Facebook, Lock, X } from "lucide-react";
import { useState, useEffect } from "react";
import { signInWithCustomToken, signInAnonymously } from "firebase/auth";
import { auth } from "./lib/firebase";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { db } from "./lib/firebase";

const PRODUCTS = [
  {
    id: "oil-01",
    name: "Mr Mustard Beard Oil",
    price: "$24.00",
    image: "https://images.unsplash.com/photo-1626285861696-9f0bf5a49c6d?auto=format&fit=crop&q=80&w=600",
    description: "Deep hydration with notes of cedarwood and spice.",
  },
  {
    id: "balm-01",
    name: "Signature Sculpt Balm",
    price: "$28.00",
    image: "https://images.unsplash.com/photo-1549439602-43ebcb232811?auto=format&fit=crop&q=80&w=600",
    description: "Control and shape for the most unruly of manes.",
  },
  {
    id: "brush-01",
    name: "Wild Boar Bristle Brush",
    price: "$32.00",
    image: "https://images.unsplash.com/photo-1590159763121-7c9ff334a19b?auto=format&fit=crop&q=80&w=600",
    description: "Even distribution of natural oils for a healthy shine.",
  },
];

const VALUES = [
  { icon: Droplets, title: "Natural Oils", desc: "Hand-pressed, organic ingredients." },
  { icon: Wind, title: "Artisan Scents", desc: "Crafted by master perfumers." },
  { icon: Scissors, title: "Precision Tools", desc: "German-engineered grooming gear." },
];

import AuthModal from "./components/AuthModal";
import Dashboard from "./components/Dashboard";
import Logo from "./components/Logo";
import { Testimonials } from "./components/Testimonials";
import Store from "./components/Store";
import MustardVision from "./components/MustardVision";
import FOMOSection from "./components/FOMOSection";
import GlobalFeed from "./components/GlobalFeed";
import MobileBottomNav from "./components/MobileBottomNav";
import ContactSection from "./components/ContactSection";
import Chatbot from "./components/Chatbot";

interface User {
  id: number | string;
  name: string;
  email: string;
  role: "member" | "ambassador" | "admin" | "stockist";
  ambassadorTier?: "recruit" | "legend" | "grand_mustard";
  commissionRate?: number;
  avatar?: string;
}

interface Product {
  id: number;
  name: string;
  price: string;
  description: string;
  images: { src: string }[];
  short_description: string;
}

export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeDashboardView, setActiveDashboardView] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    
    // Initial check if logged in on load
    const checkAuth = async (retries = 3) => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const data = await response.json();
          if (data.user) {
            setUser(data.user);
          }
          setLoading(false);
          return;
        } else if (response.status === 401) {
          // Normal not-logged-in case
          setLoading(false);
          return;
        } else if (retries > 0) {
          setTimeout(() => checkAuth(retries - 1), 1000);
          return;
        }
      } catch (err) {
        if (retries > 0) {
          console.warn(`[App] Auth check failed, retrying (${retries} left)...`);
          setTimeout(() => checkAuth(retries - 1), 1000);
          return;
        }
        console.error("[App] Initial auth check failed:", err);
      }
      
      if (retries === 0) {
        setLoading(false);
      }
    };
    
    checkAuth();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const fetchProducts = async (retryCount = 0) => {
      try {
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error(`API error ${response.status}`);
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        } else {
          useFallbackProducts();
        }
      } catch (err: any) {
        if (retryCount < 3 && err.name !== 'AbortError') {
          setTimeout(() => fetchProducts(retryCount + 1), 3000);
        } else {
          useFallbackProducts();
        }
      }
    };

    const useFallbackProducts = () => {
      const fallback = PRODUCTS.map((p, idx) => ({
        id: "fallback-" + (idx + 999),
        name: p.name.startsWith("Mr Mustard") ? p.name : `Mr Mustard ${p.name}`,
        price: String(p.price).replace("$", "").replace(".00", ""),
        description: p.description,
        short_description: p.description,
        images: [{ src: p.image }]
      })) as any[];
      setProducts(fallback);
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    let unsubscribeFirestore: (() => void) | null = null;

    const unsubscribeAuth = auth.onAuthStateChanged(async (fbUser) => {
      console.log("[App] Firebase Auth state changed:", fbUser ? `Signed in as ${fbUser.uid}` : "Signed out");
      
      if (unsubscribeFirestore) {
        unsubscribeFirestore();
        unsubscribeFirestore = null;
      }

      if (fbUser) {
        // Real-time profile sync
        unsubscribeFirestore = onSnapshot(doc(db, "users", fbUser.uid), (docSnap) => {
          if (docSnap.exists()) {
            const fbData = docSnap.data();
            const isAdminEmail = fbData.email === "mustardeli2@gmail.com" || fbUser.email === "mustardeli2@gmail.com";
            
            setUser(prev => {
              if (!prev) return {
                id: fbUser.uid,
                name: fbData.name || fbUser.displayName || "New Operative",
                email: fbData.email || fbUser.email || "",
                role: isAdminEmail ? "admin" : (fbData.role || "member"),
                ambassadorTier: fbData.ambassadorTier || "recruit",
                commissionRate: fbData.commissionRate || 10,
                avatar: fbData.avatar || fbUser.photoURL || ""
              };
              return {
                ...prev,
                name: fbData.name || prev.name,
                avatar: fbData.avatar || prev.avatar,
                role: isAdminEmail ? "admin" : (fbData.role || prev.role),
                ambassadorTier: fbData.ambassadorTier || prev.ambassadorTier,
                commissionRate: fbData.commissionRate || prev.commissionRate
              };
            });
          } else if (user) {
            // If they are logged in via bridge but no firestore doc yet, 
            // the bridge sync logic below will create it.
          }
        });

        // Profile sync logic - only if we haven't successfully synced yet
        if (user && (!firebaseReady || firebaseError)) {
          try {
            const syncRes = await fetch('/api/auth/sync', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ firebaseUid: fbUser.uid })
            });
            
            if (syncRes.ok) {
              setFirebaseReady(true);
              setFirebaseError(null);
            } else {
              setFirebaseReady(true);
            }
          } catch (e) {
            setFirebaseReady(true);
          }
        }
      } else {
        if (user && !firebaseReady && !firebaseError) {
          try {
            await signInAnonymously(auth);
          } catch (e: any) {
            if (e.code === 'auth/admin-restricted-operation') {
              setFirebaseError("restricted");
            }
            setFirebaseReady(true);
          }
        } else if (!user) {
          setFirebaseReady(true);
        }
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeFirestore) unsubscribeFirestore();
    };
  }, [user]); // user dependency is needed for initial sync logic

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    await auth.signOut();
    setUser(null);
    setFirebaseReady(false);
  };



  if (loading) {
    return (
      <div className="min-h-screen bg-dark flex flex-col items-center justify-center grayscale">
         <Logo className="w-20 h-20 mb-8 animate-pulse text-primary" />
         <div className="flex flex-col items-center gap-3 max-w-sm px-6 text-center">
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
              <p className="text-[10px] uppercase font-black tracking-widest text-white/40">Broadcasting Frequency...</p>
            </div>
         </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark overflow-x-hidden">
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onLoginSuccess={(userData) => setUser(userData)}
      />
      
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled || user ? "bg-dark/90 backdrop-blur-xl py-4 border-b border-white/5" : "bg-transparent py-8"}`}>
        <nav className="container mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => (window.location.href = "/")}>
            <Logo className="w-12 h-12" />
            <div className="text-2xl font-black tracking-tighter flex items-center gap-2">
              MR <span className="text-primary italic">MUSTARD</span>
              {!user && <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2" />}
            </div>
          </div>
          
          <ul className="hidden md:flex gap-10 text-[10px] uppercase tracking-widest font-bold">
            <li><a href="#collection" className="hover:text-primary transition-colors">The Collection</a></li>
            <li><a href="#ethos" className="hover:text-primary transition-colors">Our Ethos</a></li>
            <li><a href="#intel" className="hover:text-primary transition-colors">Intel</a></li>
          </ul>

          <div className="flex items-center gap-6">
            {!user ? (
              <button 
                onClick={() => setIsAuthModalOpen(true)}
                className="text-[10px] uppercase font-black tracking-widest hover:text-primary transition-colors"
              >
                Sign In
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-3 border-r border-white/10 pr-4 mr-2">
                  <div className="text-right hidden sm:block">
                    <p className="text-[9px] uppercase font-black text-white/40 tracking-widest leading-none mb-1">Active Operative</p>
                    <p className="text-[10px] font-bold text-primary italic uppercase leading-none">{user.name}</p>
                  </div>
                  {user.avatar ? (
                    <img src={user.avatar} className="w-8 h-8 rounded-full border border-primary/20" alt={user.name} />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                      <Lock className="w-3 h-3 text-primary" />
                    </div>
                  )}
                </div>
                <button 
                  onClick={handleLogout} 
                  className="text-[10px] uppercase font-black text-white/30 hover:text-red-400 transition-colors"
                >
                  Sign Out
                </button>
              </div>
            )}
            {!user && (
              <button className="relative">
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute -top-2 -right-2 bg-primary text-dark text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center">{products.length > 0 ? products.length : 0}</span>
              </button>
            )}
          </div>
        </nav>
      </header>

      {user ? (
        <div className="relative">
          {/* Syncing Status Indicator (Non-blocking) */}
          {!firebaseReady && !firebaseError && (
            <div className="fixed bottom-6 right-6 z-[60] bg-dark/80 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full flex items-center gap-2 pointer-events-none">
              <div className="animate-spin rounded-full h-2 w-2 border-b border-primary"></div>
              <span className="text-[8px] uppercase font-black tracking-widest text-white/40">Syncing Protocol...</span>
            </div>
          )}

          {firebaseError === "restricted" && (
            <div className="fixed bottom-6 right-6 z-[60] bg-zinc-900 border border-white/10 px-6 py-4 rounded-xl max-w-sm shadow-2xl backdrop-blur-xl">
              <div className="flex items-center gap-3 mb-3 pb-3 border-b border-white/5">
                <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center">
                  <Star className="w-4 h-4 text-amber-500" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-black tracking-widest text-white/80 block leading-none mb-1">Local Identity Mode</span>
                  <p className="text-[8px] text-white/40 uppercase font-black leading-none">Safe Mode Active &bull; No Auth Required</p>
                </div>
                <button 
                  onClick={() => setFirebaseError(null)}
                  className="ml-auto text-white/20 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[10px] text-white/60 leading-relaxed mb-4 font-light">
                To enable global cross-device synchronization, please activate <span className="text-white font-bold italic">"Anonymous" sign-in</span> in your Firebase Console authentication settings.
              </p>
              <div className="flex gap-4">
                <a 
                  href={`https://console.firebase.google.com/project/${auth.app.options.projectId}/authentication/providers`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-center text-[9px] font-black uppercase tracking-widest transition-all rounded-md"
                >
                  Configure Firebase
                </a>
                <button 
                   onClick={() => setFirebaseError(null)}
                   className="px-4 text-[9px] font-black uppercase text-white/30 hover:text-white"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          <Dashboard 
            user={user} 
            firebaseUid={auth.currentUser?.uid || `limited-${user.id}`} 
            onLogout={handleLogout}
            products={products}
            initialView={activeDashboardView || "overview"}
            onViewChange={(v) => setActiveDashboardView(v)}
          />
        </div>
      ) : (
        <>
          {/* Hero Section */}
          <section className="relative h-screen flex flex-col justify-center items-center px-6 overflow-hidden">
            {/* Background Image with Parallax-like effect */}
            <div className="absolute inset-0 z-0">
              <div className="absolute inset-0 bg-gradient-to-b from-dark/60 via-dark/40 to-dark z-10" />
              <motion.div 
                initial={{ scale: 1.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.6 }}
                transition={{ duration: 2, ease: "easeOut" }}
                className="w-full h-full bg-[url('https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center grayscale"
              />
            </div>

            <div className="relative z-20 text-center max-w-4xl mx-auto mt-20">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-block px-4 py-1 border border-primary/30 rounded-full mb-8"
              >
                <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-primary">Est. 2018 &bull; Port Elizabeth</span>
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-6xl md:text-9xl font-serif italic leading-none mb-8"
              >
                Tame the <br/>
                <span className="not-italic font-sans font-black text-white text-shadow-glow">Territory.</span>
              </motion.h1>

              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-lg md:text-xl text-white/70 font-light max-w-2xl mx-auto mb-12 leading-relaxed"
              >
                Premium grooming essentials for the discerning man. We don't just groom beards; we cultivate character.
              </motion.p>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="flex flex-col md:flex-row items-center justify-center gap-6"
              >
                <button 
                  onClick={() => setIsAuthModalOpen(true)}
                  className="group relative px-10 py-5 bg-primary text-dark font-black uppercase text-xs tracking-widest overflow-hidden hover:pr-14 transition-all"
                >
                  Sign In to HQ
                  <ArrowRight className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all w-5 h-5" />
                </button>
                <a href="#collection" className="px-10 py-5 bg-white/5 hover:bg-white/10 text-white font-bold uppercase text-[10px] tracking-widest transition-colors backdrop-blur-sm text-center">
                  Shop Collection
                </a>
              </motion.div>
            </div>

            <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 text-primary/40"
            >
              <ChevronDown className="w-8 h-8" />
            </motion.div>
          </section>

          <Store userId={auth.currentUser?.uid || "guest"} products={products} />
          
          {/* About Us / Story Section - NEW */}
          <section id="ethos" className="py-32 bg-dark">
            <div className="container mx-auto px-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-24 items-center">
                <div className="relative group">
                  <div className="aspect-[4/5] overflow-hidden border border-white/5 relative">
                    <img 
                      src="https://images.unsplash.com/photo-1590540179927-4a06708687f1?auto=format&fit=crop&q=80&w=1000" 
                      alt="Artisan Story" 
                      className="w-full h-full object-cover grayscale opacity-60 group-hover:scale-105 transition-transform duration-1000"
                    />
                    <div className="absolute inset-0 bg-primary/10 mix-blend-overlay" />
                  </div>
                  <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-primary/10 backdrop-blur-3xl rounded-full -z-10 animate-pulse" />
                </div>
                
                <div className="space-y-10">
                  <div>
                    <span className="text-[10px] uppercase font-black text-primary tracking-[0.4em] mb-6 block">The Manifesto</span>
                    <h2 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter leading-none mb-8">
                      Born in the <br/> <span className="text-white/40">Renegade Alley.</span>
                    </h2>
                    <p className="text-lg text-white/50 leading-relaxed font-light">
                      Mr. Mustard didn't begin in a corporate lab. It was born in Port Elizabeth, Eastern Cape, inside the kitchen of Anthony Vieira Da Cruz. By day, Anthony crafts the award-winning artisanal creations of Mustard Deli, enduring the constant, drying heat of the prep stoves. To combat the severe dryness, itchiness, and beard-druff that followed, his wife Stephanie—who brings over 20 years of experience working with essential oils—began formulating a premium recovery blend. Anthony was the ultimate product "guinea pig", testing the unrefined formulations first-hand. What started as a personal home remedy has evolved into a high-quality, professional-grade line that works flawlessly across the board.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <div className="w-10 h-10 bg-white/5 flex items-center justify-center text-primary border border-white/10">
                        <Droplets className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold uppercase text-sm">Targeted Nutrition</h4>
                      <p className="text-xs text-white/40 leading-relaxed font-light">High quality Jojoba, Hemp, and Argan oils blended with 5 Certified Organic essential oils.</p>
                    </div>
                    <div className="space-y-4">
                      <div className="w-10 h-10 bg-white/5 flex items-center justify-center text-primary border border-white/10">
                        <Scissors className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold uppercase text-sm">PE Developed</h4>
                      <p className="text-xs text-white/40 leading-relaxed font-light">Hand-crafted in Port Elizabeth based on over 20 years of oil-craft expertise. Ethics matter.</p>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => setIsAuthModalOpen(true)}
                    className="inline-flex items-center gap-4 text-[10px] uppercase font-black tracking-[0.2em] text-primary group"
                  >
                    Read The Full Protocol <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          <FOMOSection />
          <MustardVision onNavigateToStore={() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })} />
          
          <section id="intel" className="py-32 bg-muted border-y border-white/5">
            <div className="container mx-auto px-6">
              <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
                <div>
                  <span className="text-[10px] uppercase font-black text-primary tracking-[0.4em] mb-4 block">Command Intel</span>
                  <h2 className="text-5xl font-black italic tracking-tighter uppercase">Global <span className="text-white/40">Frequency</span></h2>
                </div>
                <p className="text-white/40 text-sm max-w-xs font-medium">Real-time updates from Mr Mustard outposts and the global brotherhood.</p>
              </div>
              <GlobalFeed user={user} />
            </div>
          </section>
        </>
      )}

      {/* Feature Split */}
      <section className="bg-muted grid grid-cols-1 md:grid-cols-2">
        <div className="relative min-h-[500px] bg-zinc-900">
          <img 
            src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=1200" 
            alt="Process"
            className="absolute inset-0 w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-dark/20 to-transparent" />
        </div>
        <div className="p-12 md:p-24 flex flex-col justify-center bg-dark border-y border-white/5">
          <span className="text-[10px] uppercase font-black text-primary tracking-[0.4em] mb-6 block">The Ritual</span>
          <h2 className="text-4xl md:text-7xl font-serif italic mb-10 leading-tight">Apply. <br/> Sculpt. <br/> Command.</h2>
          <p className="text-white/60 mb-12 max-w-md leading-relaxed font-light">
            Grooming is more than a routine; it's a statement of intent. Our triple-filtered formulas ensure your beard looks as sharp as your mind.
          </p>
          <div className="flex items-center gap-4 group cursor-pointer">
            <div className="w-12 h-[1px] bg-primary group-hover:w-20 transition-all" />
            <span className="text-[10px] uppercase font-bold tracking-widest group-hover:text-primary transition-colors">Our Full Process</span>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <Testimonials />

      {/* Contact Section */}
      <ContactSection />

      {/* Membership CTA */}
      <section className="py-32 relative overflow-hidden">
        <div className="container mx-auto px-6 text-center relative z-10">
          <Star className="w-12 h-12 text-primary mx-auto mb-8 opacity-40" />
          <h2 className="text-5xl md:text-8xl font-black tracking-tighter mb-8 italic">Join The Circle.</h2>
          <p className="text-white/50 max-w-xl mx-auto mb-12 text-lg">
            Get early access to limited edition drops and grooming tips from the best in the business.
          </p>
          
          <form className="max-w-lg mx-auto flex flex-col md:flex-row gap-4">
            <input 
              type="email" 
              placeholder="Your email address" 
              className="flex-1 bg-white/5 border border-white/10 px-6 py-5 focus:outline-none focus:border-primary transition-colors text-sm"
            />
            <button className="px-10 py-5 bg-primary text-dark font-black uppercase text-xs tracking-widest hover:bg-white transition-colors">
              Enlist
            </button>
          </form>
        </div>
        
        {/* Decorative BG text */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 text-[20vw] font-black text-white/5 select-none pointer-events-none whitespace-nowrap -translate-x-1/4 italic">
          MR MUSTARD MR MUSTARD
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark border-t border-white/5 pt-24 pb-12">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-24">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-4 mb-8">
                <Logo className="w-14 h-14" />
                <div className="text-3xl font-black tracking-tighter flex items-center gap-2">
                  MR <span className="text-primary italic">MUSTARD</span>
                </div>
              </div>
              <p className="text-white/40 max-w-sm mb-8 leading-relaxed font-light">
                Elevating masculine grooming through artisan excellence and natural chemistry. Established 2018, Port Elizabeth, South Africa.
              </p>
              <div className="flex gap-6">
                <Instagram className="w-5 h-5 opacity-40 hover:opacity-100 cursor-pointer transition-opacity" />
                <Twitter className="w-5 h-5 opacity-40 hover:opacity-100 cursor-pointer transition-opacity" />
                <Facebook className="w-5 h-5 opacity-40 hover:opacity-100 cursor-pointer transition-opacity" />
              </div>
            </div>
            
            <div>
              <h4 className="text-[10px] uppercase font-black text-primary tracking-widest mb-8">Shop</h4>
              <ul className="space-y-4 text-sm text-white/50 font-light">
                <li className="hover:text-white transition-colors cursor-pointer">Beard Oils</li>
                <li className="hover:text-white transition-colors cursor-pointer">Balms & Waxes</li>
                <li className="hover:text-white transition-colors cursor-pointer">Gift Sets</li>
                <li className="hover:text-white transition-colors cursor-pointer">Grooming Gear</li>
                <li className="hover:text-white transition-colors cursor-pointer">Stockists</li>
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] uppercase font-black text-primary tracking-widest mb-8">Support & Info</h4>
              <ul className="space-y-4 text-sm text-white/50 font-light">
                <li 
                  onClick={() => {
                    if (user) setActiveDashboardView("about");
                    else document.getElementById('ethos')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Our Manifesto
                </li>
                <li className="hover:text-white transition-colors cursor-pointer">Shipping Policy</li>
                <li className="hover:text-white transition-colors cursor-pointer">Refunds & Returns</li>
                <li className="hover:text-white transition-colors cursor-pointer">Track Order</li>
                <li className="hover:text-white transition-colors cursor-pointer">Contact Us</li>
                <li className="hover:text-white transition-colors cursor-pointer">FAQ</li>
              </ul>
            </div>
          </div>
          
          <div className="flex flex-col md:row justify-between items-center text-[10px] uppercase tracking-[0.4em] text-white/20 border-t border-white/5 pt-12 gap-6">
            <div>&copy; {new Date().getFullYear()} Mr Mustard Grooming Co.</div>
            <div className="flex gap-8">
              <span>Privacy</span>
              <span>Terms</span>
              <span>Credits</span>
            </div>
          </div>
        </div>
      </footer>
      {/* Mobile Bottom Navigation */}
      <MobileBottomNav 
        activeView={user ? (activeDashboardView || "overview") : null}
        isLoggedIn={!!user}
        onNavigate={(v) => {
          if (v === "auth_trigger") {
            setIsAuthModalOpen(true);
          } else {
            setActiveDashboardView(v);
            if (!v) {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }
        }}
      />
      
      {/* Universal Tactical Intel Chatbot */}
      <Chatbot user={user} />
    </div>
  );
}

