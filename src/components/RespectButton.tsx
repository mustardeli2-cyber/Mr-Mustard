import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart, Activity } from "lucide-react";
import { 
  doc, 
  setDoc, 
  deleteDoc, 
  collection, 
  onSnapshot, 
  serverTimestamp,
  addDoc,
  query,
  limit
} from "firebase/firestore";
import { db, auth } from "../lib/firebase";

interface RespectButtonProps {
  photoId: string;
  photoOwnerId: string;
  currentUserId: string;
  currentUserName: string;
}

export default function RespectButton({ 
  photoId, 
  photoOwnerId, 
  currentUserId, 
  currentUserName 
}: RespectButtonProps) {
  const [hasRespected, setHasRespected] = useState(false);
  const [respectCount, setRespectCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Listen for respects count
    const respectsCol = collection(db, `community_gallery/${photoId}/respects`);
    const unsubscribeCount = onSnapshot(respectsCol, (snapshot) => {
      setRespectCount(snapshot.size);
    });

    // 2. Check if current user has respected
    const userRespectDoc = doc(db, `community_gallery/${photoId}/respects`, currentUserId);
    const unsubscribeUser = onSnapshot(userRespectDoc, (doc) => {
      setHasRespected(doc.exists());
      setLoading(false);
    });

    return () => {
      unsubscribeCount();
      unsubscribeUser();
    };
  }, [photoId, currentUserId]);

  const toggleRespect = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (loading) return;

    const respectRef = doc(db, `community_gallery/${photoId}/respects`, currentUserId);

    try {
      if (hasRespected) {
        await deleteDoc(respectRef);
      } else {
        await setDoc(respectRef, {
          userId: currentUserId,
          userName: currentUserName,
          createdAt: serverTimestamp()
        });

        // Notify photo owner (if not the same person)
        if (photoOwnerId !== currentUserId) {
          await addDoc(collection(db, `users/${photoOwnerId}/notifications`), {
            userId: photoOwnerId,
            title: "Community Respect",
            message: `${currentUserName} gave respect to your photo!`,
            type: "loyalty",
            isRead: false,
            createdAt: serverTimestamp()
          });
        }
      }
    } catch (error) {
      console.error("Error toggling respect:", error);
    }
  };

  return (
    <button 
      onClick={toggleRespect}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all border ${
        hasRespected 
          ? "bg-primary/20 border-primary text-primary" 
          : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10 hover:border-white/20"
      }`}
    >
      <Heart className={`w-3.5 h-3.5 ${hasRespected ? "fill-primary" : ""}`} />
      <span className="text-[10px] font-black uppercase tracking-widest leading-none">
        {respectCount} Respects
      </span>
      {hasRespected && (
        <motion.div 
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="absolute -top-1 -right-1"
        >
          <div className="w-2 h-2 bg-primary rounded-full animate-ping" />
        </motion.div>
      )}
    </button>
  );
}
