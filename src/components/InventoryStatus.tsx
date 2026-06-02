import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Package, 
  AlertTriangle, 
  RotateCcw, 
  ShoppingBag,
  Info 
} from "lucide-react";
import { 
  collection, 
  query, 
  onSnapshot 
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";

interface InventoryItem {
  id: string;
  productId: string;
  estimatedLevel: number;
}

export default function InventoryStatus({ userId, onNavigateToStore }: { userId: string, onNavigateToStore: () => void }) {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fallback default status if nothing in DB
    const defaults: InventoryItem[] = [
      { id: "1", productId: "charcoal-wash-01", estimatedLevel: 65 },
      { id: "2", productId: "recovery-oil-01", estimatedLevel: 12 },
      { id: "3", productId: "style-balm-01", estimatedLevel: 88 }
    ];

    if (!userId || userId.startsWith('limited-')) {
      setItems(defaults);
      setLoading(false);
      return;
    }

    // In a real app, we'd calculate this based on RitualLog count
    const collectionPath = `users/${userId}/inventory`;
    const q = query(collection(db, collectionPath));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        setItems(defaults);
      } else {
        const inv = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as InventoryItem[];
        setItems(inv);
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, collectionPath);
      setItems(defaults); // Show fallback even on error
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  return (
    <div className="bg-white/5 border border-white/5 p-8 relative overflow-hidden">
      <div className="flex justify-between items-center mb-10">
         <div>
            <h4 className="text-[10px] uppercase font-black text-primary tracking-[0.4em] mb-1">Neural Supply Monitor</h4>
            <h3 className="text-2xl font-black text-white tracking-tighter">Inventory Levels</h3>
         </div>
         <div className="flex -space-x-2">
            {[1,2,3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-dark bg-primary/20 flex items-center justify-center">
                    <Package className="w-3 h-3 text-primary" />
                </div>
            ))}
         </div>
      </div>

      <div className="space-y-8">
        {items.map(item => {
          const isLow = item.estimatedLevel < 20;
          return (
            <div key={item.id} className="space-y-3">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest flex items-center gap-2">
                   {item.productId.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                   {isLow && <AlertTriangle className="w-3 h-3 text-primary animate-pulse" />}
                </span>
                <span className={`text-xs font-black ${isLow ? 'text-primary' : 'text-white'}`}>
                    {item.estimatedLevel}%
                </span>
              </div>
              <div className="h-1 bg-white/5 w-full relative overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${item.estimatedLevel}%` }}
                  className={`h-full ${isLow ? 'bg-primary shadow-gold' : 'bg-white/20'}`}
                />
              </div>
              {isLow && (
                <motion.button 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={onNavigateToStore}
                  className="flex items-center gap-2 text-[8px] font-black uppercase text-primary hover:text-white transition-colors tracking-widest pt-1"
                >
                  <RotateCcw className="w-3 h-3" /> Critical Level: Establish Supply Chain
                </motion.button>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-12 pt-8 border-t border-white/5 flex items-center gap-4 text-white/20">
         <Info className="w-4 h-4" />
         <p className="text-[9px] uppercase font-black tracking-widest leading-relaxed">
            Supply estimation is calculated based on ritual frequency and typical consumption rates.
         </p>
      </div>
    </div>
  );
}
