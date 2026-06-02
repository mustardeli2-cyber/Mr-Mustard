import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, 
  Calendar, 
  Camera, 
  Check, 
  CheckCircle2, 
  ChevronRight, 
  Flame, 
  History, 
  Loader2, 
  Sparkles, 
  Trophy, 
  UploadCloud, 
  User, 
  AlertCircle,
  HelpCircle
} from "lucide-react";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  setDoc, 
  doc, 
  serverTimestamp,
  updateDoc,
  increment,
  Timestamp
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";

interface BeardDiaryEntry {
  id: string;
  userId: string;
  date: string;
  routineCompleted: boolean;
  comment: string;
  imageUrl?: string;
  aiFeedback?: string;
  level: number;
  completedDaysCount: number;
  createdAt: Timestamp;
}

const LEVEL_TIERS = [
  { level: 1, name: "Stubble Recruit", daysNeeded: 0, nextLevelDays: 15, perk: "Standard Access & Basic Calibration" },
  { level: 2, name: "Bristle Apprentice", daysNeeded: 15, nextLevelDays: 30, perk: "Unlock Scent-Tester Vials & 10% Off" },
  { level: 3, name: "Mane Calibrator", daysNeeded: 30, nextLevelDays: 60, perk: "Unlock Premium Grooming Library & VIP Concierge" },
  { level: 4, name: "Craft Commander", daysNeeded: 60, nextLevelDays: 90, perk: "Dual-Chamber Travel Flask & 15% Off" },
  { level: 5, name: "Grand Master of Mustard", daysNeeded: 90, nextLevelDays: 999, perk: "Exclusive Gold Emblem & Custom Blended Oils" }
];

export default function BeardDiary({ userId }: { userId: string }) {
  const [diaryLogs, setDiaryLogs] = useState<BeardDiaryEntry[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [comment, setComment] = useState("");
  const [routineCompleted, setRoutineCompleted] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // Checking states
  const [submitting, setSubmitting] = useState(false);
  const [scanStatus, setScanStatus] = useState("");
  const [errorText, setErrorText] = useState<string | null>(null);
  
  const today = new Date().toISOString().split("T")[0];

  // Load user's journal and calculate total completed days
  useEffect(() => {
    const parentPath = `users/${userId}/beard_diary`;
    const q = query(collection(db, parentPath));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const logs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as BeardDiaryEntry[];
      
      // Sort entries by date descending (newest first)
      const sorted = logs.sort((a, b) => b.date.localeCompare(a.date));
      setDiaryLogs(sorted);
      setLoadingLogs(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, parentPath);
      setLoadingLogs(false);
    });

    return () => unsubscribe();
  }, [userId]);

  // Calculations for Gamified Progress Systems
  const completedDaysCount = diaryLogs.filter(log => log.routineCompleted).length;
  
  // Decide current level based on total completed days count
  const getCurrentLevelInfo = (days: number) => {
    let current = LEVEL_TIERS[0];
    for (const tier of LEVEL_TIERS) {
      if (days >= tier.daysNeeded) {
        current = tier;
      }
    }
    return current;
  };

  const currentLevelInfo = getCurrentLevelInfo(completedDaysCount);
  const nextLevelTier = LEVEL_TIERS.find(t => t.level === currentLevelInfo.level + 1) || null;

  // Calculate percentage towards next level
  const getProgressToNextLevel = () => {
    if (!nextLevelTier) return 100;
    const currentTierDays = currentLevelInfo.daysNeeded;
    const targetDays = nextLevelTier.daysNeeded;
    const earnedInTier = daysCountInCurrentTier();
    const neededInTier = targetDays - currentTierDays;
    return Math.min(100, Math.max(0, (earnedInTier / neededInTier) * 100));
  };

  const daysCountInCurrentTier = () => {
    if (!nextLevelTier) return completedDaysCount;
    return completedDaysCount - currentLevelInfo.daysNeeded;
  };

  const daysNeededForNextTier = () => {
    if (!nextLevelTier) return 0;
    return nextLevelTier.daysNeeded - completedDaysCount;
  };

  const isTodayCompleted = diaryLogs.some(log => log.date === today);
  const photoDaysLeft = 5 - (completedDaysCount % 5);
  const isPhotoRequiredToday = completedDaysCount % 5 === 0 && !diaryLogs.some(log => log.date === today && log.imageUrl);

  // Compress & convert file to Base64
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      
      // Standard local preview
      const reader = new FileReader();
      reader.onloadend = () => {
        // We will down-sample to keep Firestore document size small (<200KB)
        const img = new Image();
        img.src = reader.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 400;
          const MAX_HEIGHT = 400;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);
          
          // Get tight compressed jpeg data
          const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
          setImagePreview(dataUrl);
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const submitDiaryEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isTodayCompleted) {
      setErrorText("Today's protocol already calibrated. Return tomorrow to scan again.");
      return;
    }

    setSubmitting(true);
    setErrorText(null);
    setScanStatus("ESTABLISHING SECURE CONNECTION TO HQ...");

    const logId = `${today}_beard_diary`;
    const targetLevel = currentLevelInfo.level;
    const targetDays = completedDaysCount + (routineCompleted ? 1 : 0);

    try {
      // 1. Let's do scanning animations for a cinematic look
      setTimeout(() => {
        setScanStatus("ANALYZING BIO-FOLLICLE DATA...");
      }, 1000);

      setTimeout(() => {
        setScanStatus("COGNITIVE COMMENT SYNCHRONIZATION...");
      }, 2000);

      // Trigger AI consultation backend query with user comment
      let feedback = "No tactical diagnostic required. Standard routine consistency mapped.";
      if (comment.trim()) {
        try {
          const res = await fetch("/api/beard_diary/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              comment,
              level: targetLevel,
              completedDaysCount: targetDays
            })
          });
          const resData = await res.json();
          feedback = resData.feedback || feedback;
        } catch (apiErr) {
          console.warn("[BeardDiary UI] API diagnostic lookup warning:", apiErr);
        }
      }

      setScanStatus("COMMITTING TO COLD STORAGE RETRIEVERS...");

      const parentPath = `users/${userId}/beard_diary`;
      await setDoc(doc(db, parentPath, logId), {
        id: logId,
        userId,
        date: today,
        routineCompleted,
        comment: comment.trim(),
        imageUrl: imagePreview || "",
        aiFeedback: feedback,
        level: targetLevel,
        completedDaysCount: targetDays,
        createdAt: serverTimestamp()
      });

      // Update XP for gamification: 50 XP for completing beard diaring, and 20 XP for uploading photo
      const totalPointsEarned = 50 + (imagePreview ? 25 : 0);
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, {
        experiencePoints: increment(totalPointsEarned)
      });

      // Reset fields
      setComment("");
      setImageFile(null);
      setImagePreview(null);
      setScanStatus("");
      setSubmitting(false);

    } catch (err: any) {
      console.error(err);
      setErrorText("Failed to submit diary scanning payload.");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* Intro Header */}
      <div className="pb-8 border-b border-white/5 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <span className="text-[10px] uppercase font-mono text-primary tracking-[0.4em] mb-3 block">Tactical Log System</span>
          <h2 className="text-4xl md:text-5xl font-black text-white uppercase italic tracking-tighter">The Beard Diary</h2>
          <p className="text-sm text-white/40 font-light mt-2 max-w-xl">
            Calibrate your daily grooming habit patterns, submit structural progress scans, and trigger direct AI Consultation insights straight from the laboratories at HQ.
          </p>
        </div>

        {/* Level Emblem Badge */}
        <div className="bg-white/5 border border-white/10 p-4 md:p-6 text-right shrink-0 flex items-center gap-4 hover:border-primary/50 transition-colors">
          <Trophy className="w-10 h-10 text-primary" />
          <div className="text-left font-mono">
            <p className="text-[9px] uppercase font-black text-primary tracking-widest leading-none">Status Rank</p>
            <p className="text-lg font-black text-white leading-normal uppercase">{currentLevelInfo.name}</p>
            <p className="text-[10px] text-white/30 lowercase">level {currentLevelInfo.level} / 5</p>
          </div>
        </div>
      </div>

      {/* Gamification Level Box */}
      <div className="bg-muted border border-white/5 p-8 relative overflow-hidden">
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-primary" />
              <span className="text-sm font-bold uppercase tracking-widest text-white">Daily Streak Integrity</span>
            </div>
            <p className="text-4xl font-mono font-black text-primary">
              {completedDaysCount} <span className="text-xs uppercase font-sans font-black tracking-widest text-white/40">Logged Days</span>
            </p>
            <p className="text-[10px] text-white/40 uppercase tracking-tight">Active daily grooming cycles verified.</p>
          </div>

          <div className="space-y-3 font-mono">
            <div className="flex justify-between items-end text-[10px] text-white/40 uppercase">
              <span>Tier Calibration Progress</span>
              <span className="text-primary">{getProgressToNextLevel().toFixed(0)}%</span>
            </div>
            
            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${getProgressToNextLevel()}%` }}
                className="h-full bg-primary shadow-gold"
              />
            </div>
            
            <div className="flex justify-between text-[10px] text-white/30">
              <span className="lowercase">level {currentLevelInfo.level}</span>
              {nextLevelTier ? (
                <span>{daysNeededForNextTier()} days to Level {nextLevelTier.level} ({nextLevelTier.name})</span>
              ) : (
                <span>Max level reached!</span>
              )}
            </div>
          </div>

          <div className="bg-white/5 p-4 border border-white/10 uppercase tracking-tight text-left">
            <p className="text-[9px] font-black tracking-widest text-primary mb-1">Current Tier Benefit</p>
            <p className="text-xs font-bold text-white">{currentLevelInfo.perk}</p>
          </div>
        </div>

        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 text-white/2 text-[12vw] font-black italic pointer-events-none select-none">
          DIARY
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left/Middle Column - Logging & Form */}
        <div className="lg:col-span-2 space-y-8">
          
          {isTodayCompleted ? (
            <div className="bg-primary/5 border border-primary/20 p-8 flex flex-col items-center justify-center text-center space-y-4">
              <CheckCircle2 className="w-16 h-16 text-primary" />
              <h3 className="text-xl font-bold uppercase tracking-tight text-white">DAILY CALIBRATION ACTIVE</h3>
              <p className="text-sm text-white/50 max-w-md font-light leading-relaxed">
                You have successfully completed and signed off today's tactical grooming diary protocol. Your diagnostic intelligence is listed in the timeline logs. Your next cycle is scheduled to open in 24 hours.
              </p>
            </div>
          ) : (
            <form onSubmit={submitDiaryEntry} className="bg-white/2 border border-white/5 p-8 md:p-10 space-y-8 relative">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-lg font-black uppercase tracking-tight text-white">Log Today's Ritual Calibration</h3>
                <p className="text-xs text-white/40 font-light mt-1">Select completed habits, take/upload your progress photo, and describe what your beard is experiencing.</p>
              </div>

              {errorText && (
                <div className="bg-red-500/10 border border-red-500/30 p-4 flex items-center gap-3 text-red-400 text-xs">
                  <AlertCircle className="w-4 h-4" />
                  <span>{errorText}</span>
                </div>
              )}

              {/* Habit Toggle Checkbox */}
              <div className="bg-white/5 p-6 border border-white/10 hover:border-primary/20 transition-all">
                <label className="flex items-start gap-4 cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={routineCompleted}
                    onChange={(e) => setRoutineCompleted(e.target.checked)}
                    className="sr-only"
                  />
                  <div className={`w-6 h-6 border ${routineCompleted ? "bg-primary border-primary text-dark" : "border-white/20 text-transparent"} flex items-center justify-center shrink-0 transition-all`}>
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                  <div>
                    <span className="text-sm font-bold uppercase tracking-tight block text-white">Daily Routine Completed Today</span>
                    <span className="text-xs text-white/40 block mt-1 font-light">Includes wash, botanical calibration, styling, and neural circulation brush patterns.</span>
                  </div>
                </label>
              </div>

              {/* Photo Upload Section */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-xs uppercase font-black text-white/60 tracking-widest flex items-center gap-2">
                    <Camera className="w-4 h-4 text-primary" />
                    Progress Photo Scan
                  </label>
                  
                  {isPhotoRequiredToday ? (
                    <span className="text-[10px] px-2 py-0.5 bg-primary text-dark font-black tracking-widest uppercase animate-pulse">Required Today</span>
                  ) : (
                    <span className="text-[10px] text-white/30 font-mono">Recommended every 5 days (photo scan active in {photoDaysLeft} days)</span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  {/* Local preview card */}
                  {imagePreview ? (
                    <div className="relative aspect-square md:aspect-video bg-black border border-white/10 overflow-hidden group">
                      <img 
                        src={imagePreview} 
                        alt="Progress Preview" 
                        className="w-full h-full object-cover grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
                        referrerPolicy="no-referrer"
                      />
                      <button 
                        type="button"
                        onClick={() => { setImageFile(null); setImagePreview(null); }}
                        className="absolute right-4 top-4 bg-black/80 px-3 py-1 text-[10px] uppercase font-black tracking-widest hover:text-red-400 border border-white/10 transition-colors"
                      >
                        Reset Scan
                      </button>
                    </div>
                  ) : (
                    <div className="border border-dashed border-white/20 aspect-square md:aspect-video bg-white/2 hover:bg-white/5 hover:border-primary/30 transition-all flex flex-col items-center justify-center text-center p-8 cursor-pointer relative">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleImageChange}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <UploadCloud className="w-8 h-8 text-white/20 mb-3" />
                      <p className="text-xs font-bold uppercase text-white mb-1">Click / Drag Progress Image</p>
                      <p className="text-[10px] text-white/30 font-light">Supports JPEG, PNG up to 10MB (automatically downscaled & encrypted)</p>
                    </div>
                  )}

                  <div className="space-y-3 font-light text-xs text-white/40 leading-relaxed md:pl-4">
                    <p className="font-bold text-white/70 uppercase">Progress Scanning Guidelines:</p>
                    <ul className="list-disc pl-4 space-y-1">
                      <li>Capture under natural, direct overhead light if possible.</li>
                      <li>Maintain same angle (front or side profile) for accurate tracking comparisons.</li>
                      <li>Helps physical diagnosis algorithms determine hydration points on your follicle strands.</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Custom Experience Comment */}
              <div className="space-y-3">
                <label className="text-xs uppercase font-black text-white/60 tracking-widest block">
                  Experience Log & Comments
                </label>
                <textarea 
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Note whatever you are currently experiencing using the products (e.g. skin irritation, growth rate, thickness changes, patchiness, or feedback on liquid gold aromas)..."
                  className="w-full bg-white/5 border border-white/10 focus:border-primary/40 focus:bg-white/8 transition-all p-4 text-sm tracking-tight outline-none italic placeholder:text-white/25 rounded-none"
                />
              </div>

              {/* Submit / Scan Button */}
              <div className="pt-4 border-t border-white/5">
                {submitting ? (
                  <button 
                    disabled
                    type="button" 
                    className="w-full py-5 bg-primary/20 text-primary border border-primary/30 font-black uppercase text-xs tracking-[0.2em] flex items-center justify-center gap-3"
                  >
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {scanStatus}
                  </button>
                ) : (
                  <button 
                    type="submit" 
                    className="w-full py-5 bg-primary text-dark hover:bg-opacity-90 font-black uppercase text-xs tracking-[0.2em] transition-all shadow-gold cursor-pointer"
                  >
                    Calibrate Daily Diagnostic (+50 XP)
                  </button>
                )}
              </div>
            </form>
          )}

          {/* Timeline History Section */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-3">
              <History className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-black uppercase tracking-tight text-white">Your Logged Transmission Cycles</h3>
            </div>

            {loadingLogs ? (
              <div className="flex justify-center p-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : diaryLogs.length === 0 ? (
              <div className="bg-white/2 border border-white/5 p-12 text-center rounded-none">
                <BookOpen className="w-12 h-12 text-white/10 mx-auto mb-4" />
                <h4 className="text-sm font-bold uppercase text-white mb-2">INTELLIGENCE DIARY EMPTY</h4>
                <p className="text-xs text-white/30 max-w-sm mx-auto font-light leading-relaxed">
                  Start logging your daily rituals and uploading photos to monitor your progress, unlock tiered perks, and receive direct expert AI reports!
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {diaryLogs.map((log) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={log.id} 
                    className="bg-white/2 border border-white/5 hover:border-white/10 transition-colors p-6 md:p-8"
                  >
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4 mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-none flex items-center justify-center text-primary">
                          <Calendar className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-black text-white tracking-widest">{log.date}</p>
                          <p className="text-[10px] text-white/30 uppercase mt-0.5">Logged cycle</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 font-mono">
                        <span className="text-[9px] px-2.5 py-1 bg-white/5 text-white/60 uppercase tracking-widest font-black">
                          Level {log.level}
                        </span>
                        <span className={`text-[9px] px-2.5 py-1 uppercase tracking-widest font-black ${log.routineCompleted ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
                          {log.routineCompleted ? "Routine Verified" : "Routine Skipped"}
                        </span>
                        {log.imageUrl && (
                          <span className="text-[9px] px-2.5 py-1 bg-primary/10 text-primary uppercase tracking-widest font-black">
                            Photo Attached
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      {/* Left: Comment */}
                      <div className={log.imageUrl ? "md:col-span-2 space-y-4" : "md:col-span-3 space-y-4"}>
                        <div className="space-y-2">
                          <span className="text-[9px] uppercase font-black text-white/30 tracking-widest block">Operative Raw Comment</span>
                          <p className="text-sm font-light italic leading-relaxed text-white/80">
                            {log.comment ? `"${log.comment}"` : "No experience comments recorded for this frequency."}
                          </p>
                        </div>

                        {/* AI Response Card */}
                        {log.aiFeedback && (
                          <div className="bg-primary/5 border-l-2 border-primary p-5 mt-6 relative overflow-hidden">
                            <div className="flex items-center gap-2 mb-3">
                              <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                              <span className="text-[9px] uppercase font-mono font-black text-primary tracking-widest">Diagnostics Officer Report</span>
                            </div>
                            <p className="text-xs font-light leading-relaxed text-white/75 relative z-10 whitespace-pre-line">
                              {log.aiFeedback}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Right: Attached Image */}
                      {log.imageUrl && (
                        <div className="col-span-1 border border-white/10 bg-black overflow-hidden relative group aspect-square select-none">
                          <img 
                            src={log.imageUrl} 
                            alt={`Progress image ${log.date}`} 
                            className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                          <div className="absolute bottom-3 left-3 flex items-center gap-2 text-[9px] tracking-wide text-white/50 uppercase font-mono bg-dark/60 backdrop-blur-md px-2 py-0.5">
                            <Camera className="w-3.5 h-3.5 text-primary" /> Focus Frame
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Column - Information & Diagnostics */}
        <div className="space-y-8">
          
          {/* Level Guide and Blueprint */}
          <div className="bg-white/5 border border-white/5 p-8 space-y-6">
            <h3 className="text-[10px] uppercase font-mono font-black text-primary tracking-widest border-b border-white/5 pb-2">The Level Progression Vault</h3>
            <p className="text-xs text-white/40 leading-relaxed font-light">
              By maintaining routine continuity, you accumulate logged days towards leveling up. Track the required phases below to unlock elite outfitting perks:
            </p>

            <div className="space-y-6">
              {LEVEL_TIERS.map((tier) => {
                const isActive = completedDaysCount >= tier.daysNeeded && (tier.level === 5 || completedDaysCount < LEVEL_TIERS[tier.level].daysNeeded);
                const isCompleted = completedDaysCount >= tier.daysNeeded;
                
                return (
                  <div key={tier.level} className={`p-4 border ${isActive ? "bg-primary/5 border-primary" : isCompleted ? "bg-white/2 border-white/5 opacity-40" : "bg-black/20 border-white/5 opacity-30"} transition-all`}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold uppercase text-white truncate">{tier.name}</span>
                      <span className="text-[10px] font-mono font-bold text-primary">Lvl {tier.level}</span>
                    </div>

                    <p className="text-[10px] text-white/50 mb-3 leading-normal">{tier.perk}</p>
                    
                    <div className="flex justify-between items-center text-[9px] uppercase font-bold text-white/30 font-mono">
                      <span>Requires: {tier.daysNeeded} Days</span>
                      {isActive && <span className="text-primary tracking-widest animate-pulse font-bold">▲ Active Calibrator</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Expert Diagnostic QA */}
          <div className="bg-muted p-8 border border-white/5 space-y-4">
            <h3 className="text-[10px] uppercase font-mono font-black text-primary tracking-widest">Protocol FAQ</h3>
            
            <div className="space-y-4 text-xs font-light leading-relaxed text-white/50">
              <div>
                <p className="font-bold text-white/80 uppercase text-[10px] tracking-wider mb-1">How often must I capture photos?</p>
                <p>Every 5 days of your routine cycle. Progress scanning is critical to calibrating formulation densities and noting aesthetic length variations.</p>
              </div>

              <div>
                <p className="font-bold text-white/80 uppercase text-[10px] tracking-wider mb-1">Are comments mandatory?</p>
                <p>No, but they are highly functional. Typing comments about your beard's state feeds directly into Mr Mustard's real-time AI Consultation algorithms, updating customized recipe directives.</p>
              </div>

              <div>
                <p className="font-bold text-white/80 uppercase text-[10px] tracking-wider mb-1">What happens when I level up?</p>
                <p>As your level increments, discounts of up to 15% and exclusive, unreleased sample boxes are added to your physical checkout deliveries automatically.</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
