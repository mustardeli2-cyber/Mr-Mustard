import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  RefreshCcw, 
  Calendar, 
  Settings2, 
  Pause, 
  Play, 
  Trash2, 
  Plus, 
  Package, 
  CheckCircle2, 
  Clock,
  AlertCircle,
  Loader2,
  PackageCheck,
  ChevronRight
} from "lucide-react";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp,
  Timestamp
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";

interface Subscription {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  frequency: "monthly" | "bi-monthly" | "quarterly";
  status: "active" | "paused" | "cancelled";
  nextDeliveryDate: Timestamp;
  lastDeliveryDate?: Timestamp;
  price: number;
  createdAt: Timestamp;
}

const PRODUCTS = [
  { id: "gold-oak-oil", name: "Mr Mustard Beard Oil (30ml)", price: 24.00, img: "💧" },
  { id: "sculpt-balm", name: "Mustard Sculpt Balm", price: 19.00, img: "🍯" },
  { id: "refresh-wash", name: "Mint & Cedar Beard Wash", price: 22.00, img: "🧼" },
];

export default function SubscriptionManager({ userId }: { userId: string }) {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [activeAction, setActiveAction] = useState<string | null>(null);

  useEffect(() => {
    const collectionPath = `users/${userId}/subscriptions`;
    const q = query(
      collection(db, collectionPath),
      where("userId", "==", userId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const subs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Subscription[];
      setSubscriptions(subs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, collectionPath);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  const addSubscription = async (product: typeof PRODUCTS[0]) => {
    setActiveAction("adding");
    const collectionPath = `users/${userId}/subscriptions`;
    try {
      const nextDate = new Timestamp(
        Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60, // 30 days from now
        0
      );

      await addDoc(collection(db, collectionPath), {
        userId,
        productId: product.id,
        productName: product.name,
        frequency: "monthly",
        status: "active",
        nextDeliveryDate: nextDate,
        price: product.price,
        createdAt: serverTimestamp()
      });
      setIsAdding(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, collectionPath);
    } finally {
      setActiveAction(null);
    }
  };

  const toggleStatus = async (sub: Subscription) => {
    const newStatus = sub.status === "active" ? "paused" : "active";
    const docPath = `users/${userId}/subscriptions/${sub.id}`;
    try {
      await updateDoc(doc(db, docPath), {
        status: newStatus
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  };

  const cancelSubscription = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this auto-restock?")) return;
    const docPath = `users/${userId}/subscriptions/${id}`;
    try {
      await deleteDoc(doc(db, docPath));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-serif italic mb-1">Mustard Auto-Restock</h2>
          <p className="text-[10px] uppercase font-bold text-white/30 tracking-widest">Never run out of the essentials. Members save 15%.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 bg-primary text-dark px-6 py-4 font-black uppercase text-[10px] tracking-widest hover:bg-white transition-all shadow-gold"
        >
          <Plus className="w-4 h-4" />
          Add Subscription
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-white/20">
          <Loader2 className="w-10 h-10 animate-spin mb-4" />
          <p className="text-[10px] uppercase font-black tracking-widest">Checking Supply Chain...</p>
        </div>
      ) : subscriptions.length === 0 ? (
        <div className="bg-white/2 border border-dashed border-white/10 p-20 flex flex-col items-center justify-center text-center">
          <Package className="w-12 h-12 text-white/10 mb-6" />
          <h3 className="text-xl font-bold mb-2">No Active Restocks</h3>
          <p className="text-sm text-white/30 max-w-xs mx-auto mb-8">Maintain your arsenal automatically. Choose your products and frequency.</p>
          <button 
            onClick={() => setIsAdding(true)}
            className="text-[10px] uppercase font-black text-primary hover:text-white transition-colors tracking-widest"
          >
            Browse Subscriptions
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {subscriptions.map((sub) => (
            <motion.div 
              key={sub.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-white/5 border border-white/5 p-8 relative overflow-hidden group transition-all ${sub.status === 'paused' ? 'opacity-50' : ''}`}
            >
              <div className="flex justify-between items-start mb-8">
                <div className="flex gap-4 items-center">
                  <div className="w-12 h-12 bg-dark flex items-center justify-center border border-white/10 text-2xl">
                    {PRODUCTS.find(p => p.id === sub.productId)?.img || "📦"}
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">{sub.productName}</h4>
                    <p className="text-[10px] uppercase font-black text-white/30 tracking-widest">
                      {sub.frequency} • ${sub.price.toFixed(2)} / shipment
                    </p>
                  </div>
                </div>
                <div className={`px-2 py-1 text-[8px] font-black uppercase tracking-widest border ${sub.status === 'active' ? 'border-primary text-primary bg-primary/10' : 'border-white/20 text-white/30'}`}>
                  {sub.status}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-8 border-t border-white/5 pt-6">
                <div>
                  <p className="text-[9px] uppercase font-black text-white/20 mb-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Next Delivery
                  </p>
                  <p className="text-xs font-bold">{sub.nextDeliveryDate.toDate().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase font-black text-white/20 mb-1 flex items-center gap-1">
                    <RefreshCcw className="w-3 h-3" /> Frequency
                  </p>
                  <p className="text-xs font-bold uppercase">{sub.frequency}</p>
                </div>
              </div>

              <div className="flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => toggleStatus(sub)}
                  className="bg-white/10 hover:bg-white hover:text-dark px-4 py-2 text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-2"
                >
                  {sub.status === "active" ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  {sub.status === "active" ? "Pause" : "Resume"}
                </button>
                <button 
                  onClick={() => cancelSubscription(sub.id)}
                  className="text-red-500/50 hover:text-red-500 px-4 py-2 text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-2"
                >
                  <Trash2 className="w-3 h-3" />
                  Cancel
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Subscription Selector */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 md:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-dark/95 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-4xl bg-muted border border-white/10 p-8 md:p-12 overflow-hidden"
            >
               <button 
                onClick={() => setIsAdding(false)}
                className="absolute top-8 right-8 text-white/30 hover:text-white transition-colors"
               >
                <Plus className="w-8 h-8 rotate-45" />
               </button>

               <div className="relative z-10">
                  <h2 className="text-4xl font-serif italic mb-2">Refill Your Arsenal</h2>
                  <p className="text-sm text-white/40 mb-12">Select your precision products for automated restock.</p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {PRODUCTS.map((product) => (
                      <div 
                        key={product.id}
                        className="bg-white/5 border border-white/5 hover:border-primary/50 transition-all p-8 flex flex-col items-center text-center group"
                      >
                        <div className="text-5xl mb-6 group-hover:scale-110 transition-transform">{product.img}</div>
                        <h4 className="font-bold mb-2">{product.name}</h4>
                        <p className="text-primary font-black text-xs mb-8">${product.price.toFixed(2)}/mo</p>
                        <button 
                          disabled={activeAction === "adding"}
                          onClick={() => addSubscription(product)}
                          className="w-full py-4 bg-white/10 hover:bg-primary text-white hover:text-dark font-black uppercase text-[10px] tracking-widest transition-all"
                        >
                          {activeAction === "adding" ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Start Subscription"}
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="mt-12 flex items-center gap-4 bg-primary/5 border border-primary/20 p-6">
                    <AlertCircle className="w-6 h-6 text-primary flex-shrink-0" />
                    <p className="text-xs text-white/60 leading-relaxed">
                      Subscriptions are billed on the first of each month. Pause or cancel your subscription at any time with no minimum commitment.
                    </p>
                  </div>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
