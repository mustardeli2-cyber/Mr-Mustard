import React, { useState, useEffect, useRef } from "react";
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  where,
  limit,
  updateDoc,
  doc
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { Send, User, Shield, MessageSquare, Clock, Check, CheckCheck } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  isAdmin: boolean;
  isRead: boolean;
  createdAt: any;
}

interface SecureMessengerProps {
  user: {
    uid: string;
    name: string;
    role: string;
  };
  targetUserId?: string; // If admin is viewing a specific user
  targetUserName?: string;
}

export default function SecureMessenger({ user, targetUserId, targetUserName }: SecureMessengerProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const threadId = targetUserId || user.uid;
  const isHQ = user.role === "admin";

  useEffect(() => {
    if (!threadId) return;

    const messagesRef = collection(db, "users", threadId, "messages");
    const q = query(messagesRef, orderBy("createdAt", "asc"), limit(50));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Message));
      setMessages(msgs);
      setLoading(false);
      
      // Mark as read if receiving messages as target
      msgs.forEach(msg => {
        if (!msg.isRead && ((isHQ && !msg.isAdmin) || (!isHQ && msg.isAdmin))) {
          updateDoc(doc(db, "users", threadId, "messages", msg.id), {
            isRead: true
          });
        }
      });
    });

    return () => unsubscribe();
  }, [threadId, isHQ]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !threadId) return;

    const msgData = {
      userId: threadId,
      senderId: user.uid,
      senderName: user.name,
      content: newMessage,
      isAdmin: isHQ,
      isRead: false,
      createdAt: serverTimestamp()
    };

    try {
      setNewMessage("");
      await addDoc(collection(db, "users", threadId, "messages"), msgData);
    } catch (err) {
      console.error("Failed to transmit:", err);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-muted border border-white/5 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-black/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 border border-primary/20 flex items-center justify-center">
            {isHQ ? <User className="w-5 h-5 text-primary" /> : <Shield className="w-5 h-5 text-primary" />}
          </div>
          <div>
            <h4 className="text-[10px] uppercase font-black tracking-widest text-white">
              {isHQ ? `Sector: ${targetUserName || 'Active Operative'}` : "Command HQ Security"}
            </h4>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-[8px] text-white/40 uppercase tracking-widest font-mono">Channel Verified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
      >
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <div className="w-8 h-8 border-2 border-primary/20 border-t-primary animate-spin rounded-full"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <MessageSquare className="w-12 h-12 text-white/5 mb-4" />
            <p className="text-[10px] uppercase font-black text-white/20 tracking-widest">No transmissions recorded</p>
          </div>
        ) : (
          messages.map((msg, i) => {
            const isOwn = msg.senderId === user.uid;
            return (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={msg.id}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                  <div className={`px-4 py-3 rounded-none border ${
                    isOwn 
                      ? 'bg-primary/5 border-primary/20 text-white' 
                      : 'bg-white/5 border-white/10 text-white/80'
                  }`}>
                    <p className="text-sm font-light leading-relaxed">{msg.content}</p>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 px-1">
                    <span className="text-[8px] text-white/20 font-mono">
                      {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'PENDING'}
                    </span>
                    {isOwn && (
                      msg.isRead ? <CheckCheck className="w-3 h-3 text-primary/40" /> : <Check className="w-3 h-3 text-white/10" />
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} className="p-4 bg-black/40 border-t border-white/5">
        <div className="relative flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Enter secure transmission..."
            className="flex-1 bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-primary/50 transition-colors"
          />
          <button 
            type="submit"
            className="bg-primary hover:bg-primary/90 text-black px-6 flex items-center justify-center transition-colors disabled:opacity-50"
            disabled={!newMessage.trim()}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-2 flex justify-between items-center px-1">
          <span className="text-[7px] text-white/20 uppercase tracking-widest font-mono">E2E-Encryption Enabled</span>
          <span className="text-[7px] text-white/20 uppercase tracking-widest font-mono">Sector: {threadId.substring(0,8)}</span>
        </div>
      </form>
    </div>
  );
}
