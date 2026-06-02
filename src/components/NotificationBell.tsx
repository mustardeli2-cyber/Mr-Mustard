import React, { useState, useEffect } from "react";
import { Bell, X, Check, Clock, Info, Shield, Award, Package } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { collection, query, orderBy, onSnapshot, updateDoc, doc, deleteDoc } from "firebase/firestore";
import { db } from "../lib/firebase";

interface NotificationBellProps {
  userId: string;
}

export default function NotificationBell({ userId }: NotificationBellProps) {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!userId) return;
    const q = query(
      collection(db, "users", userId, "notifications"),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setNotifications(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [userId]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = async (id: string) => {
    await updateDoc(doc(db, "users", userId, "notifications", id), { isRead: true });
  };

  const deleteNotif = async (id: string) => {
    await deleteDoc(doc(db, "users", userId, "notifications", id));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "order": return <Package className="w-4 h-4 text-primary" />;
      case "loyalty": return <Award className="w-4 h-4 text-yellow-500" />;
      case "moderation": return <Shield className="w-4 h-4 text-red-500" />;
      default: return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setOpen(!open)}
        className="relative p-2 text-white/50 hover:text-white transition-colors"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-dark text-[8px] font-black flex items-center justify-center rounded-full border border-dark">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[100]" 
            />
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 mt-4 w-80 bg-muted border border-white/10 shadow-2xl z-[101] overflow-hidden"
            >
              <div className="p-4 border-b border-white/5 flex justify-between items-center bg-dark/50">
                <h4 className="text-[10px] uppercase font-black tracking-widest text-white/40">Secure Signals</h4>
                <button onClick={() => setOpen(false)}><X className="w-4 h-4 text-white/10 hover:text-white" /></button>
              </div>

              <div className="max-h-[400px] overflow-y-auto divide-y divide-white/5">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center space-y-2">
                    <p className="text-[10px] uppercase font-bold text-white/20">The Frequency is Silent</p>
                  </div>
                ) : (
                  notifications.map(n => (
                    <div 
                      key={n.id} 
                      className={`p-4 hover:bg-white/2 transition-colors relative group ${!n.isRead ? "bg-primary/5" : ""}`}
                    >
                      <div className="flex gap-3">
                        <div className="mt-1">{getIcon(n.type)}</div>
                        <div className="flex-1 space-y-1">
                          <p className={`text-xs font-bold leading-none ${!n.isRead ? "text-white" : "text-white/60"}`}>{n.title}</p>
                          <p className="text-[10px] text-white/40 leading-relaxed">{n.message}</p>
                          <p className="text-[8px] text-white/20 font-black uppercase tracking-tighter flex items-center gap-1">
                            <Clock className="w-2 h-2" /> 
                            {n.createdAt?.toDate ? n.createdAt.toDate().toLocaleTimeString() : "Just now"}
                          </p>
                        </div>
                      </div>
                      
                      <div className="absolute right-2 top-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {!n.isRead && (
                          <button 
                            onClick={() => markAsRead(n.id)}
                            className="p-1 hover:text-primary"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                        )}
                        <button 
                          onClick={() => deleteNotif(n.id)}
                          className="p-1 hover:text-red-500"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              
              <div className="p-3 bg-dark/50 border-t border-white/5 text-center">
                <p className="text-[8px] uppercase font-black text-white/10 tracking-[0.2em]">End of Transmission</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
