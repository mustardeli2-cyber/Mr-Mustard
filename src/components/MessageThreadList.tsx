import React, { useState, useEffect } from "react";
import { collectionGroup, query, orderBy, onSnapshot, where, getDocs, collection } from "firebase/firestore";
import { db } from "../lib/firebase";
import { MessageSquare, User, Clock, ChevronRight, Shield } from "lucide-react";
import { motion } from "motion/react";

interface Thread {
  userId: string;
  userName: string;
  lastMessage: string;
  lastTimestamp: any;
  unreadCount: number;
}

interface MessageThreadListProps {
  onSelectThread: (userId: string, userName: string) => void;
}

export default function MessageThreadList({ onSelectThread }: MessageThreadListProps) {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // This is a bit tricky with nested collections in Firestore without specific aggregate docs.
    // For a demo, we can crawl 'users' and check if they have messages or use a collectionGroup query on 'messages'.
    
    const q = query(collectionGroup(db, "messages"), orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const userThreads: Record<string, Thread> = {};
      
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        const userId = data.userId;
        
        if (!userThreads[userId]) {
          userThreads[userId] = {
            userId,
            userName: data.senderName || "Unknown Operative",
            lastMessage: data.content,
            lastTimestamp: data.createdAt,
            unreadCount: 0
          };
        }
        
        if (!data.isRead && !data.isAdmin) {
          userThreads[userId].unreadCount++;
        }
      });
      
      setThreads(Object.values(userThreads));
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) return <div className="p-12 text-center text-white/20">Syncing transmission logs...</div>;

  return (
    <div className="divide-y divide-white/5">
      {threads.length === 0 ? (
        <div className="py-20 text-center space-y-4">
          <MessageSquare className="w-12 h-12 text-white/5 mx-auto" />
          <p className="text-[10px] uppercase font-black text-white/20 tracking-widest">No active communication threads</p>
        </div>
      ) : (
        threads.map((thread) => (
          <button 
            key={thread.userId}
            onClick={() => onSelectThread(thread.userId, thread.userName)}
            className="w-full p-8 hover:bg-white/5 transition-all text-left group relative border-l-2 border-transparent hover:border-primary"
          >
            <div className="flex justify-between items-start">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center">
                  <User className="w-6 h-6 text-white/40" />
                </div>
                <div>
                  <h4 className="text-xl font-black italic uppercase tracking-tighter text-white group-hover:text-primary transition-colors flex items-center gap-2">
                    {thread.userName}
                    {thread.unreadCount > 0 && (
                      <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                    )}
                  </h4>
                  <p className="text-sm text-white/40 font-light line-clamp-1 mt-1 max-w-md">
                    {thread.lastMessage}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2 text-[10px] uppercase font-black text-white/20 tracking-widest">
                  <Clock className="w-3 h-3" />
                  {thread.lastTimestamp?.toDate ? thread.lastTimestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
                </div>
                {thread.unreadCount > 0 && (
                  <span className="mt-2 inline-block px-2 py-0.5 bg-primary text-black text-[9px] font-black uppercase tracking-widest">
                    {thread.unreadCount} New Signals
                  </span>
                )}
              </div>
            </div>
            <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/5 group-hover:text-primary transition-all group-hover:translate-x-1" />
          </button>
        ))
      )}
    </div>
  );
}
