import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  CheckCircle2, 
  Circle, 
  Flame, 
  Zap, 
  Wind, 
  Droplets, 
  Sparkles,
  Trophy,
  History
} from "lucide-react";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  setDoc, 
  doc, 
  serverTimestamp,
  getDocs,
  Timestamp
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";

interface RitualTask {
  id: string;
  name: string;
  description: string;
  points: number;
  icon: React.ReactNode;
}

const RITUALS: RitualTask[] = [
  { 
    id: "wash", 
    name: "Frequency Cleanse", 
    description: "Remove atmospheric particles with Mr Mustard Charcoal Wash.", 
    points: 10,
    icon: <Droplets className="w-5 h-5 text-blue-400" />
  },
  { 
    id: "oil", 
    name: "Deep Calibration", 
    description: "Apply Mr Mustard Beard Oil for molecular softness.", 
    points: 20,
    icon: <Sparkles className="w-5 h-5 text-primary" />
  },
  { 
    id: "balm", 
    name: "Architectural Sculpt", 
    description: "Define boundaries with Mr Mustard Styling Balm.", 
    points: 15,
    icon: <Wind className="w-5 h-5 text-yellow-400" />
  },
  { 
    id: "brush", 
    name: "Neural Circulation", 
    description: "Exfoliate and direct growth frequencies.", 
    points: 5,
    icon: <Zap className="w-5 h-5 text-primary" />
  }
];

interface RitualLog {
  id: string;
  taskId: string;
  date: string;
  points: number;
  createdAt: Timestamp;
}

export default function RitualTracker({ userId }: { userId: string }) {
  const [completions, setCompletions] = useState<Record<string, boolean>>({});
  const [history, setHistory] = useState<RitualLog[]>([]);
  const [loading, setLoading] = useState(true);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const collectionPath = `users/${userId}/ritual_logs`;
    const q = query(
      collection(db, collectionPath),
      where("date", "==", today)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const done: Record<string, boolean> = {};
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        done[data.taskId] = true;
      });
      setCompletions(done);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, collectionPath);
      setLoading(false);
    });

    const hQ = query(
      collection(db, collectionPath),
      where("userId", "==", userId)
    );

    const unsubscribeHistory = onSnapshot(hQ, (snapshot) => {
      const logs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as RitualLog[];
      setHistory(logs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, collectionPath);
    });

    return () => {
      unsubscribe();
      unsubscribeHistory();
    };
  }, [userId, today]);

  const toggleRitual = async (ritualId: string, points: number) => {
    if (completions[ritualId]) return;

    const collectionPath = `users/${userId}/ritual_logs`;
    const logId = `${today}_${ritualId}`;
    try {
      await setDoc(doc(db, collectionPath, logId), {
        userId,
        taskId: ritualId,
        date: today,
        points: points,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, collectionPath);
    }
  };

  const completedCount = Object.keys(completions).length;
  const totalDailyPoints = history
    .filter(log => log.date === today)
    .reduce((acc, curr) => acc + curr.points, 0);

  const calculateStreak = () => {
    const dates = Array.from(new Set(history.map(h => h.date))).sort().reverse();
    let streak = 0;
    let checkDate = new Date();
    
    // Check if we have anything for today or yesterday to start the streak
    const hasToday = dates.includes(today);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    const hasYesterday = dates.includes(yesterdayStr);

    if (!hasToday && !hasYesterday) return 0;

    let currentDate = hasToday ? new Date() : yesterday;
    
    while (true) {
        const dateStr = currentDate.toISOString().split('T')[0];
        if (dates.includes(dateStr)) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        } else {
            break;
        }
    }
    return streak;
  };

  const streak = calculateStreak();

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/5 border border-white/10 p-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Flame className="w-8 h-8 text-primary" />
          </div>
          <span className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-2 block">Consistency Streak</span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-white">{streak}</span>
            <span className="text-[10px] font-bold text-primary uppercase">Cycles</span>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 p-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Trophy className="w-8 h-8 text-primary" />
          </div>
          <span className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-2 block">Daily Calibration</span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-white">{totalDailyPoints}</span>
            <span className="text-[10px] font-bold text-primary uppercase">Points</span>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 p-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <CheckCircle2 className="w-8 h-8 text-primary" />
          </div>
          <span className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-2 block">Completion Status</span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-white">{completedCount}/{RITUALS.length}</span>
            <span className="text-[10px] font-bold text-primary uppercase">Rituals</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-xs uppercase font-black tracking-[0.3em] text-white/40 mb-6 flex items-center gap-3">
             Active Daily Frequencies
             <div className="flex-1 h-[1px] bg-white/5" />
          </h3>
          <div className="space-y-4">
            {RITUALS.map((ritual) => {
              const isDone = completions[ritual.id];
              return (
                <motion.button
                  key={ritual.id}
                  whileHover={{ x: 5 }}
                  onClick={() => toggleRitual(ritual.id, ritual.points)}
                  disabled={isDone}
                  className={`w-full flex items-center gap-6 p-6 border transition-all text-left relative overflow-hidden ${
                    isDone 
                      ? "bg-primary/5 border-primary/20 cursor-default" 
                      : "bg-white/2 border-white/5 hover:bg-white/5 cursor-pointer"
                  }`}
                >
                  <div className={`w-12 h-12 flex items-center justify-center border ${isDone ? 'border-primary/40 bg-primary/10' : 'border-white/10 bg-white/5'}`}>
                    {ritual.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className={`text-sm font-bold tracking-tight ${isDone ? 'text-white/40 line-through' : 'text-white'}`}>
                        {ritual.name}
                      </h4>
                      <span className={`text-[10px] font-black uppercase tracking-widest ${isDone ? 'text-primary' : 'text-white/20'}`}>
                        +{ritual.points} PTS
                      </span>
                    </div>
                    <p className="text-[11px] text-white/30 leading-relaxed max-w-sm">
                      {ritual.description}
                    </p>
                  </div>
                  {isDone ? (
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  ) : (
                    <Circle className="w-5 h-5 text-white/10 group-hover:text-white/30" />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="bg-white/2 border border-white/5 p-10 flex flex-col items-center justify-center text-center relative overflow-hidden">
             <div className="absolute inset-0 opacity-5 pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary via-transparent to-transparent" />
             </div>
             
             <div className="w-24 h-24 rounded-full border border-primary/20 flex items-center justify-center mb-8 relative">
                 <div className="absolute inset-2 border border-primary animate-pulse" />
                 <Trophy className="w-10 h-10 text-primary" />
             </div>
             
             <h4 className="text-xl font-bold mb-4 tracking-tight">Ritual Mastery</h4>
             <p className="text-sm text-white/40 font-light leading-relaxed mb-8 max-w-xs">
                Maintain your daily rituals to unlock exclusive "Elite Member" status and early access to Mr Mustard prototype frequencies.
             </p>
             
             <div className="p-4 border border-white/5 bg-white/2 w-full max-w-xs">
                <div className="flex justify-between text-[10px] uppercase font-black tracking-widest text-white/40 mb-2">
                    <span>Loyalty Progress</span>
                    <span className="text-primary">{streak * 5}% Complete</span>
                </div>
                <div className="w-full h-1 bg-white/5">
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(streak * 5, 100)}%` }}
                        className="h-full bg-primary shadow-gold" 
                    />
                </div>
             </div>
        </div>
      </div>
    </div>
  );
}
