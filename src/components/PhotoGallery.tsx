import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Camera, 
  Upload, 
  X, 
  Check, 
  AlertCircle, 
  Loader2, 
  Grid, 
  User, 
  MapPin, 
  Calendar,
  Image as ImageIcon,
  Plus,
  Columns,
  Star,
  Award
} from "lucide-react";
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  Timestamp 
} from "firebase/firestore";
import { db, auth, handleFirestoreError, OperationType } from "../lib/firebase";
import { moderateImage } from "../services/moderationService";
import BeforeAfterSlider from "./BeforeAfterSlider";
import RespectButton from "./RespectButton";

interface UserPhoto {
  id: string;
  userId: string;
  imageUrl: string;
  type: "progress" | "lifestyle";
  dayCount?: number;
  caption?: string;
  moderationStatus: "pending" | "approved" | "rejected";
  moderationReason?: string;
  isPublic: boolean;
  createdAt: any;
}

interface PhotoGalleryProps {
  user: {
    id: number | string;
    name: string;
  };
  firebaseUid: string;
}

export default function PhotoGallery({ user, firebaseUid }: PhotoGalleryProps) {
  const [activeTab, setActiveTab] = useState<"journey" | "community" | "comparison">("journey");
  const [photos, setPhotos] = useState<UserPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState<"select" | "details" | "moderating" | "saving">("select");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadType, setUploadType] = useState<"progress" | "lifestyle">("progress");
  const [dayCount, setDayCount] = useState<number>(1);
  const [caption, setCaption] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Comparison State
  const [compBefore, setCompBefore] = useState<UserPhoto | null>(null);
  const [compAfter, setCompAfter] = useState<UserPhoto | null>(null);

  useEffect(() => {
    let q;
    let collectionPath = "";
    if (activeTab === "journey" || activeTab === "comparison") {
      collectionPath = `users/${firebaseUid}/progress_photos`;
      q = query(
        collection(db, collectionPath),
        orderBy("createdAt", "desc")
      );
    } else {
      collectionPath = "community_gallery";
      q = query(
        collection(db, collectionPath),
        where("moderationStatus", "==", "approved"),
        orderBy("createdAt", "desc")
      );
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as UserPhoto[];
      setPhotos(docs);
      
      // Auto-select comparison photos if available
      if (activeTab === "comparison" && docs.length >= 2 && !compBefore) {
        const sorted = [...docs].sort((a, b) => (a.dayCount || 0) - (b.dayCount || 0));
        setCompBefore(sorted[0]);
        setCompAfter(sorted[sorted.length - 1]);
      }

      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, collectionPath);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [activeTab, firebaseUid]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
        setUploadStep("details");
      };
      reader.readAsDataURL(file);
    }
  };

  const resizeImage = (base64Str: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 800;
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width;
          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.7)); // Compress to 70%
      };
    });
  };

  const handleUpload = async () => {
    if (!previewUrl) return;
    setIsUploading(true);
    setUploadStep("moderating");

    const collectionPath = uploadType === "progress" ? `users/${firebaseUid}/progress_photos` : "community_gallery";
    try {
      // 1. Resize/Compress
      const compressedImage = await resizeImage(previewUrl);

      // 2. AI Moderation
      const moderation = await moderateImage(compressedImage);

      if (moderation.status === "rejected") {
        alert("Image rejected: " + (moderation.reason || "Does not meet brand guidelines."));
        setIsUploading(false);
        setUploadStep("details");
        return;
      }

      setUploadStep("saving");

      // 3. Save to Firestore
      const photoData = {
        userId: firebaseUid,
        userName: user.name,
        imageUrl: compressedImage,
        type: uploadType,
        dayCount: uploadType === "progress" ? dayCount : undefined,
        caption: caption,
        moderationStatus: "approved", // In this demo, if AI okays it, we approve
        isPublic: uploadType === "lifestyle",
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, collectionPath), photoData);

      // Reset
      setIsUploading(false);
      setPreviewUrl(null);
      setUploadStep("select");
      setCaption("");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, collectionPath);
      setIsUploading(false);
      setUploadStep("details");
    }
  };

  return (
    <div className="space-y-8">
      {/* Tabs */}
      <div className="flex border-b border-white/5">
        <button 
          onClick={() => setActiveTab("journey")}
          className={`px-8 py-4 text-[10px] uppercase font-black tracking-widest transition-all ${activeTab === "journey" ? "text-primary border-b-2 border-primary" : "text-white/30 hover:text-white"}`}
        >
          My Grooming Journey
        </button>
        <button 
          onClick={() => setActiveTab("comparison")}
          className={`px-8 py-4 text-[10px] uppercase font-black tracking-widest transition-all ${activeTab === "comparison" ? "text-primary border-b-2 border-primary" : "text-white/30 hover:text-white"}`}
        >
          Compare Evolution
        </button>
        <button 
          onClick={() => setActiveTab("community")}
          className={`px-8 py-4 text-[10px] uppercase font-black tracking-widest transition-all ${activeTab === "community" ? "text-primary border-b-2 border-primary" : "text-white/30 hover:text-white"}`}
        >
          The Brotherhood Gallery
        </button>
      </div>

      {/* Gallery Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-serif italic">
            {activeTab === "journey" ? "Progress Tracking" : activeTab === "comparison" ? "Before & After" : "Community Lifestyle"}
          </h2>
          <p className="text-[10px] uppercase font-bold text-white/30 mt-1">
            {activeTab === "journey" ? "Private archives of your transformation" : activeTab === "comparison" ? "Visualize your commitment to grooming excellence" : "Members sharing the brand across the globe"}
          </p>
        </div>
        
        {(activeTab === "journey" || activeTab === "comparison") && (
          <button 
            onClick={() => {
              setPreviewUrl(null);
              setUploadStep("select");
              setUploadType("progress");
              fileInputRef.current?.click();
            }}
            className="flex items-center gap-2 bg-primary text-dark px-6 py-3 font-black uppercase text-[10px] tracking-widest hover:bg-white transition-all shadow-gold"
          >
            <Plus className="w-4 h-4" />
            Capture Progress
          </button>
        )}
      </div>

      {activeTab === "community" && photos.length > 0 && (
         <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 pb-6"
         >
            <div className="bg-white/2 border border-white/5 p-8 flex flex-col gap-1 relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Star className="w-8 h-8 text-primary" />
               </div>
               <span className="text-[8px] uppercase font-black text-white/20 tracking-[0.2em] relative z-10">Brotherhood artifacts</span>
               <div className="flex items-end gap-2 relative z-10">
                  <span className="text-3xl font-black text-white tracking-tighter">{photos.length}</span>
                  <span className="text-[10px] font-bold text-primary mb-1 uppercase">Exposures</span>
               </div>
            </div>
            <div className="bg-white/2 border border-white/5 p-8 flex flex-col gap-1 relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <User className="w-8 h-8 text-primary" />
               </div>
               <span className="text-[8px] uppercase font-black text-white/20 tracking-[0.2em] relative z-10">Active Frequencies</span>
               <div className="flex items-end gap-2 relative z-10">
                  <span className="text-3xl font-black text-white tracking-tighter">{new Set(photos.map(p => p.userId)).size}</span>
                  <span className="text-[10px] font-bold text-primary mb-1 uppercase">Ambassadors</span>
               </div>
            </div>
            <div className="bg-white/2 border border-white/5 p-8 flex flex-col gap-1 relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Award className="w-8 h-8 text-primary" />
               </div>
               <span className="text-[8px] uppercase font-black text-white/20 tracking-[0.2em] relative z-10">Global Respect</span>
               <div className="flex items-end gap-2 relative z-10">
                  <span className="text-3xl font-black text-white tracking-tighter">1.2K+</span>
                  <span className="text-[10px] font-bold text-primary mb-1 uppercase">Interactions</span>
               </div>
            </div>
         </motion.div>
      )}

      {/* Comparison View */}
      {activeTab === "comparison" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-8">
           <div className="lg:col-span-2">
              {compBefore && compAfter ? (
                <BeforeAfterSlider 
                  beforeImg={compBefore.imageUrl}
                  afterImg={compAfter.imageUrl}
                  beforeLabel={`Day ${compBefore.dayCount || 1}`}
                  afterLabel={`Day ${compAfter.dayCount || 30}`}
                />
              ) : (
                <div className="aspect-video bg-muted border border-dashed border-white/10 flex flex-col items-center justify-center">
                  <Columns className="w-12 h-12 text-white/10 mb-4" />
                  <p className="text-[10px] uppercase font-black tracking-widest text-white/20">Select photos to compare</p>
                </div>
              )}
           </div>

           <div className="lg:col-span-1 space-y-8">
              <div className="bg-white/5 border border-white/5 p-8">
                 <h3 className="text-[10px] uppercase font-black text-primary tracking-widest mb-8 border-b border-white/10 pb-2">Select Your Milestone</h3>
                 
                 <div className="space-y-4">
                    <div>
                       <label className="text-[10px] uppercase font-black text-white/30 block mb-4">Start Point</label>
                       <div className="grid grid-cols-3 gap-2">
                          {photos.slice(0, 6).map(p => (
                            <button 
                              key={p.id}
                              onClick={() => setCompBefore(p)}
                              className={`aspect-square border-2 transition-all overflow-hidden ${compBefore?.id === p.id ? "border-primary opacity-100" : "border-transparent opacity-40 hover:opacity-100"}`}
                            >
                              <img src={p.imageUrl} className="w-full h-full object-cover" />
                            </button>
                          ))}
                       </div>
                    </div>

                    <div className="pt-6">
                       <label className="text-[10px] uppercase font-black text-white/30 block mb-4">Current Point</label>
                       <div className="grid grid-cols-3 gap-2">
                          {photos.slice(0, 6).map(p => (
                            <button 
                              key={p.id}
                              onClick={() => setCompAfter(p)}
                              className={`aspect-square border-2 transition-all overflow-hidden ${compAfter?.id === p.id ? "border-primary opacity-100" : "border-transparent opacity-40 hover:opacity-100"}`}
                            >
                              <img src={p.imageUrl} className="w-full h-full object-cover" />
                            </button>
                          ))}
                       </div>
                    </div>
                 </div>

                 <button className="w-full mt-10 py-5 bg-white text-dark font-black uppercase text-[10px] tracking-widest hover:bg-primary transition-all">
                    Export Comparison
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Upload Modal (Overlay) */}
      <AnimatePresence>
        {previewUrl && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-dark/95 backdrop-blur-xl flex items-center justify-center p-6"
          >
            <div className="bg-muted border border-white/10 w-full max-w-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl">
              <div className="w-full md:w-1/2 aspect-square md:aspect-auto bg-black flex items-center justify-center relative">
                <img src={previewUrl} className="w-full h-full object-cover" />
                <button 
                  onClick={() => setPreviewUrl(null)}
                  className="absolute top-4 right-4 bg-dark/50 p-2 text-white hover:bg-primary hover:text-dark transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="w-full md:w-1/2 p-8 flex flex-col">
                <div className="flex-1">
                   <h3 className="text-[10px] uppercase font-black text-primary tracking-widest mb-6">Dispatch Details</h3>
                   
                   <div className="space-y-6">
                      <div>
                        <label className="text-[10px] uppercase font-bold text-white/30 block mb-2">Category</label>
                        <div className="flex gap-2">
                           <button 
                            onClick={() => setUploadType("progress")}
                            className={`flex-1 py-3 text-[10px] font-black border transition-all ${uploadType === "progress" ? "bg-primary text-dark border-primary" : "border-white/10 text-white/40"}`}
                           >
                            PROGRESS
                           </button>
                           <button 
                            onClick={() => setUploadType("lifestyle")}
                            className={`flex-1 py-3 text-[10px] font-black border transition-all ${uploadType === "lifestyle" ? "bg-primary text-dark border-primary" : "border-white/10 text-white/40"}`}
                           >
                            LIFESTYLE
                           </button>
                        </div>
                      </div>

                      {uploadType === "progress" && (
                        <div>
                          <label className="text-[10px] uppercase font-bold text-white/30 block mb-2">Cycle Day</label>
                          <input 
                            type="number" 
                            value={dayCount}
                            onChange={(e) => setDayCount(parseInt(e.target.value))}
                            className="w-full bg-white/5 border border-white/10 p-4 text-white text-sm focus:border-primary outline-none"
                          />
                        </div>
                      )}

                      <div>
                        <label className="text-[10px] uppercase font-bold text-white/30 block mb-2">Caption / Location</label>
                        <textarea 
                          value={caption}
                          onChange={(e) => setCaption(e.target.value)}
                          placeholder="Where were you? What product is this?..."
                          className="w-full bg-white/5 border border-white/10 p-4 text-white text-sm focus:border-primary outline-none h-24 resize-none"
                        />
                      </div>
                   </div>
                </div>

                <div className="mt-8 space-y-4">
                  <button 
                    onClick={handleUpload}
                    disabled={isUploading}
                    className="w-full py-4 bg-primary text-dark font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 hover:bg-white disabled:opacity-50 transition-all"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {uploadStep === "moderating" ? "AI SCANNING..." : "PRESERVING..."}
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-4 h-4" />
                        COMMITT TO VAULT
                      </>
                    )}
                  </button>
                  <p className="text-[9px] text-center text-white/20 uppercase">Images are AI-moderated for brand safety.</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <input 
        type="file" 
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      {/* Photos Grid */}
      {activeTab !== "comparison" && (
        loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-white/20">
            <Loader2 className="w-12 h-12 animate-spin mb-4" />
            <p className="text-[10px] uppercase font-black tracking-widest">Accessing Visual Logs...</p>
          </div>
        ) : photos.length === 0 ? (
          <div className="bg-white/2 border border-dashed border-white/10 rounded-2xl py-32 flex flex-col items-center justify-center text-center px-6">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6 text-white/20">
               <Camera className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">No items in this sector</h3>
            <p className="text-sm text-white/30 max-w-xs mx-auto">Be the first to document the Mustard lifestyle or track your grooming evolution.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {photos.map((photo, i) => (
              <motion.div 
                key={photo.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="group aspect-[3/4] bg-muted relative overflow-hidden border border-white/5"
              >
                <img 
                  src={photo.imageUrl} 
                  className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                />
                
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-dark/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end gap-3">
                  {activeTab === "community" && (
                    <div className="mb-2">
                       <RespectButton 
                        photoId={photo.id}
                        photoOwnerId={photo.userId}
                        currentUserId={firebaseUid}
                        currentUserName={user.name}
                       />
                    </div>
                  )}
                  {photo.type === "progress" && (
                    <span className="absolute top-4 right-4 bg-primary text-dark text-[8px] font-black px-2 py-1 uppercase">
                      Day {photo.dayCount}
                    </span>
                  )}
                  <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1 truncate">
                    {photo.type === "lifestyle" ? photo.userName : "Personal Log"}
                  </p>
                  {photo.caption && (
                    <p className="text-[9px] text-white/60 line-clamp-2 italic">"{photo.caption}"</p>
                  )}
                </div>

                {/* Status Badge */}
                <div className="absolute top-4 left-4">
                   {photo.moderationStatus === "pending" && (
                     <span className="bg-yellow-500/20 text-yellow-500 text-[8px] font-black px-2 py-1 uppercase backdrop-blur-md">Pending</span>
                   )}
                </div>
              </motion.div>
            ))}
          </div>
        )
      )}

      {/* Progress Chart Decorator */}
      {activeTab === "journey" && photos.length > 0 && (
        <div className="mt-16 p-8 bg-muted border border-white/5 relative overflow-hidden">
           <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
              <div className="bg-primary/10 p-6 rounded-full">
                 <Calendar className="w-10 h-10 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-1">Consistency is Key</h3>
                <p className="text-sm text-white/40">You have logged {photos.length} entries. Keep it up for exclusive "Elite" status.</p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-3xl font-black">{Math.min(photos.length * 10, 100)}%</p>
                <p className="text-[10px] uppercase font-bold text-white/20">Journey Score</p>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
