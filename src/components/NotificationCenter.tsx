import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Bell, 
  Package, 
  ShieldCheck, 
  Award, 
  Info, 
  X, 
  Check, 
  Clock,
  Trash2
} from "lucide-react";
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  updateDoc, 
  deleteDoc, 
  doc, 
  Timestamp,
  addDoc,
  serverTimestamp,
  where
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";

interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "order" | "moderation" | "loyalty" | "system";
  isRead: boolean;
  createdAt: Timestamp;
}

export default function NotificationCenter({ userId }: { userId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    if (!userId || userId.startsWith('limited-')) {
      return;
    }

    const collectionPath = `users/${userId}/notifications`;
    const q = query(
      collection(db, collectionPath),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notifs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Notification[];
      setNotifications(notifs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, collectionPath);
    });

    return () => unsubscribe();
  }, [userId]);

  const markAsRead = async (notifId: string) => {
    const docPath = `users/${userId}/notifications/${notifId}`;
    try {
      await updateDoc(doc(db, docPath), {
        isRead: true
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  };

  const deleteNotification = async (notifId: string) => {
    const docPath = `users/${userId}/notifications/${notifId}`;
    try {
      await deleteDoc(doc(db, docPath));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  };

  const getIcon = (type: Notification["type"]) => {
    switch (type) {
      case "order": return <Package className="w-4 h-4 text-primary" />;
      case "moderation": return <ShieldCheck className="w-4 h-4 text-blue-400" />;
      case "loyalty": return <Award className="w-4 h-4 text-yellow-400" />;
      default: return <Info className="w-4 h-4 text-white/40" />;
    }
  };

  // For Demo: Seed a notification if empty
  const seedMockNotif = async () => {
    await addDoc(collection(db, `users/${userId}/notifications`), {
      userId,
      title: "Welcome to Mustard Vision V2",
      message: "Our neural networks have been updated for higher precision scanning.",
      type: "system",
      isRead: false,
      createdAt: serverTimestamp()
    });
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-white/50 hover:text-white transition-colors group"
      >
        <Bell className={`w-5 h-5 ${unreadCount > 0 ? 'animate-bounce' : ''}`} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-primary rounded-full border-2 border-dark shadow-gold" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, x: 20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.95 }}
              className="absolute right-0 mt-4 w-[350px] bg-muted border border-white/10 shadow-2xl z-50 overflow-hidden"
            >
              <div className="p-6 border-b border-white/5 flex justify-between items-center">
                <h3 className="text-[10px] uppercase font-black tracking-[0.2em] text-white/40">Communications</h3>
                {notifications.length > 0 && (
                  <button 
                    onClick={() => notifications.forEach(n => !n.isRead && markAsRead(n.id))}
                    className="text-[8px] uppercase font-black text-primary hover:text-white transition-colors"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-[400px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="text-[9px] uppercase font-black text-white/20 mb-4">Frequency Silent</p>
                    <button 
                      onClick={seedMockNotif}
                      className="text-[8px] uppercase font-black text-primary hover:underline"
                    >
                      Initialize System
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-white/5">
                    {notifications.map((notif) => (
                      <div 
                        key={notif.id}
                        className={`p-6 hover:bg-white/5 transition-colors relative group ${!notif.isRead ? 'bg-primary/5' : ''}`}
                      >
                        <div className="flex gap-4">
                          <div className="mt-1">{getIcon(notif.type)}</div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1">
                              <h4 className={`text-xs font-bold truncate ${!notif.isRead ? 'text-white' : 'text-white/60'}`}>
                                {notif.title}
                              </h4>
                              <span className="text-[8px] text-white/20 font-black uppercase whitespace-nowrap ml-2">
                                {notif.createdAt?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-[10px] text-white/40 leading-relaxed mb-3">
                              {notif.message}
                            </p>
                            <div className="flex gap-3">
                              {!notif.isRead && (
                                <button 
                                  onClick={() => markAsRead(notif.id)}
                                  className="text-[8px] uppercase font-black text-primary hover:text-white flex items-center gap-1"
                                >
                                  <Check className="w-2.5 h-2.5" /> Read
                                </button>
                              )}
                              <button 
                                onClick={() => deleteNotification(notif.id)}
                                className="text-[8px] uppercase font-black text-white/10 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
                              >
                                <Trash2 className="w-2.5 h-2.5" /> Dismiss
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-4 bg-white/2 text-center">
                 <p className="text-[7px] uppercase font-black text-white/10 tracking-widest">Atmospheric Encryption Enabled</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
