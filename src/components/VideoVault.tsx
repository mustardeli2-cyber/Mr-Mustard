import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, 
  Lock, 
  Clock, 
  Award, 
  Info, 
  ChevronRight, 
  ArrowLeft,
  Search,
  Plus
} from "lucide-react";
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  serverTimestamp,
  doc,
  setDoc
} from "firebase/firestore";
import { db } from "../lib/firebase";

interface Video {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: string;
  category: "tutorial" | "documentary" | "insider";
  createdAt: any;
}

interface VideoVaultProps {
  user: {
    id: number | string;
    name: string;
    role: "member" | "ambassador" | "admin" | "stockist";
    ambassadorTier?: string;
  };
}

export default function VideoVault({ user }: VideoVaultProps) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const isAmbassador = user.role === "ambassador";
  const hasVideoAccess = isAmbassador && (user.ambassadorTier === "legend" || user.ambassadorTier === "grand_mustard");

  useEffect(() => {
    if (!hasVideoAccess) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, "video_vault"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const v = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Video[];
      setVideos(v);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching videos:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isAmbassador]);

  const addDemoVideo = async () => {
    try {
      await addDoc(collection(db, "video_vault"), {
        title: "The Alchemy of Cold-Pressed Oils",
        description: "A deep dive into our extraction process at the Mr Mustard laboratory.",
        videoUrl: "https://example.com/video1.mp4",
        thumbnailUrl: "https://images.unsplash.com/photo-1512411420117-7a56976865d4?auto=format&fit=crop&q=80&w=1200",
        duration: "12:45",
        category: "insider",
        createdAt: serverTimestamp()
      });
      
      // Ensure user profile exists in firestore for rules to work based on get()
      await setDoc(doc(db, "users", user.id.toString()), {
        uid: user.id.toString(),
        name: user.name,
        role: user.role,
        createdAt: serverTimestamp()
      }, { merge: true });

    } catch (err) {
      console.error("Error adding video:", err);
    }
  };

  if (!hasVideoAccess) {
    return (
      <div className="min-h-[600px] flex flex-col items-center justify-center text-center p-12 bg-white/2 border border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 pointer-events-none">
           <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary via-transparent to-transparent opacity-20" />
        </div>
        
        <div className="w-24 h-24 rounded-full border border-primary/20 flex items-center justify-center mb-10 relative">
            <div className="absolute inset-2 border border-primary/20 rounded-full animate-ping" />
            <Lock className="w-10 h-10 text-primary" />
        </div>
        
        <h2 className="text-4xl font-black text-white tracking-tighter mb-4 italic">Higher Frequency Required.</h2>
        <p className="text-white/40 max-w-md leading-relaxed font-light mb-10">
          The Academy Video Vault is exclusive to **Beard Legends** and **Grand Mustard** operatives. {isAmbassador ? "Your current clearance level is Bearded Recruit." : "Increase your loyalty frequency to unlock access."}
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-2xl mb-12">
           <div className="p-6 border border-white/5 bg-white/2 flex flex-col items-center gap-4">
              <Award className="w-6 h-6 text-primary" />
              <span className="text-[10px] uppercase font-black text-white/60 tracking-widest leading-tight">Mastery Tutorials</span>
           </div>
           <div className="p-6 border border-white/5 bg-white/2 flex flex-col items-center gap-4">
              <Play className="w-6 h-6 text-primary" />
              <span className="text-[10px] uppercase font-black text-white/60 tracking-widest leading-tight">Behind the Frequencies</span>
           </div>
           <div className="p-6 border border-white/5 bg-white/2 flex flex-col items-center gap-4">
              <Info className="w-6 h-6 text-primary" />
              <span className="text-[10px] uppercase font-black text-white/60 tracking-widest leading-tight">Exclusive Prototypes</span>
           </div>
        </div>

        <button className="px-10 py-5 bg-primary text-dark font-black uppercase text-xs tracking-widest hover:bg-white transition-colors">
          How to Become an Ambassador
        </button>

        {/* User Role Upgrade Simulation for Demo */}
        <div className="mt-12 pt-8 border-t border-white/5">
           <p className="text-[9px] uppercase font-black text-white/20 mb-4 tracking-widest">Demo Simulation Control</p>
           <button 
            onClick={() => alert("To test as Ambassador, please refresh with an ambassador session or update local state.")}
            className="text-[10px] font-bold text-primary hover:underline transition-all"
           >
              Simulate Ambassador Logic
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 pb-8 border-b border-white/5 uppercase font-black">
        <div>
          <span className="text-[10px] text-primary tracking-[0.4em] mb-4 block">Ambassador Academy</span>
          <h2 className="text-4xl text-white tracking-tighter">Video Vault</h2>
        </div>
        <div className="flex gap-4">
           <button 
            onClick={addDemoVideo}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 text-[9px] uppercase hover:text-primary transition-all"
           >
             <Plus className="w-3 h-3" /> Insert Transmission
           </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeVideo ? (
          <motion.div 
            key="player"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <button 
              onClick={() => setActiveVideo(null)}
              className="flex items-center gap-2 text-[10px] font-black text-white/40 hover:text-white transition-colors uppercase tracking-widest"
            >
              <ArrowLeft className="w-4 h-4" /> Exit Academy
            </button>

            <div className="aspect-video w-full bg-black relative group overflow-hidden border border-white/5">
               <img 
                src={activeVideo.thumbnailUrl} 
                className="w-full h-full object-cover blur-sm opacity-40"
               />
               <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-24 h-24 rounded-full border border-primary flex items-center justify-center bg-primary/10 group-hover:scale-110 transition-transform">
                     <Play className="w-10 h-10 text-primary fill-primary" />
                  </div>
               </div>
               <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-dark/90 to-transparent">
                  <div className="flex justify-between items-end">
                     <div>
                        <span className="text-[10px] text-primary tracking-widest mb-2 block uppercase">{typeof activeVideo.category === 'string' ? activeVideo.category : (activeVideo.category as any)?.name || 'academy'}</span>
                        <h3 className="text-3xl text-white tracking-tighter font-black">{activeVideo.title}</h3>
                     </div>
                     <div className="text-[10px] text-white/40 font-black uppercase tracking-widest flex items-center gap-2">
                        <Clock className="w-4 h-4" /> {activeVideo.duration}
                     </div>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               <div className="md:col-span-2 space-y-6">
                  <h4 className="text-xl font-bold tracking-tight">Transmission Analysis</h4>
                  <p className="text-white/50 leading-relaxed font-light">
                    {activeVideo.description}
                  </p>
                  <p className="text-white/40 text-sm leading-relaxed font-light italic">
                    This content is strictly for Ambassador education. Redistribution of Mr Mustard laboratory frequencies is prohibited under the Brotherhood Charter.
                  </p>
               </div>
               <div className="space-y-6">
                  <h4 className="text-xs font-black uppercase tracking-widest text-primary">Academy Progress</h4>
                  <div className="p-6 bg-white/2 border border-white/5 space-y-4">
                     <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                        <span className="text-white/40">Points to Earn</span>
                        <span className="text-primary">+50 Ritual XP</span>
                     </div>
                     <button className="w-full py-4 bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-[0.2em] hover:bg-primary hover:text-dark transition-all">
                        Complete Session
                     </button>
                  </div>
               </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {videos.length === 0 ? (
              <div className="col-span-full py-32 text-center border border-white/5 bg-white/2">
                 <Lock className="w-12 h-12 text-white/5 mx-auto mb-6" />
                 <p className="text-[10px] uppercase font-black text-white/20 tracking-widest">Initializing Academy Frequencies...</p>
              </div>
            ) : (
              videos.map((v) => (
                <motion.div 
                  key={v.id}
                  whileHover={{ y: -5 }}
                  onClick={() => setActiveVideo(v)}
                  className="group cursor-pointer bg-white/2 border border-white/5 hover:border-primary/20 transition-all flex flex-col"
                >
                  <div className="relative aspect-video overflow-hidden">
                    <img 
                      src={v.thumbnailUrl} 
                      className="w-full h-full object-cover grayscale brightness-50 group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700"
                    />
                    <div className="absolute inset-0 bg-dark/20 group-hover:bg-transparent transition-all" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-12 h-12 rounded-full border border-primary flex items-center justify-center bg-primary/20 shadow-gold">
                        <Play className="w-4 h-4 text-primary fill-primary" />
                      </div>
                    </div>
                    <div className="absolute bottom-2 right-2 px-2 py-1 bg-dark/80 text-[8px] font-black uppercase tracking-widest text-white/60">
                      {v.duration}
                    </div>
                  </div>
                  
                  <div className="p-6 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[8px] font-black uppercase text-primary tracking-[0.2em]">
                        {typeof v.category === 'string' ? v.category : (v.category as any)?.name || 'academy'}
                      </span>
                      <span className="text-[8px] font-black uppercase text-white/20">{v.createdAt?.toDate ? v.createdAt.toDate().toLocaleDateString() : 'New'}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white tracking-tighter group-hover:text-primary transition-colors leading-tight">
                      {v.title}
                    </h3>
                  </div>
                </motion.div>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
