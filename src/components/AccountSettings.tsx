import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { User, Package, MapPin, Save, ExternalLink, Loader2, ChevronRight, ShoppingBag, Star } from "lucide-react";

interface Order {
  id: number | string;
  number: string;
  status: string;
  date_created: string;
  total: string;
  line_items: any[];
  fulfillmentType?: string;
  shippingFee?: number | string;
}

interface ShippingAddress {
  first_name: string;
  last_name: string;
  address_1: string;
  address_2: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
}

interface AccountSettingsProps {
  user: any;
}

export default function AccountSettings({ user }: AccountSettingsProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "orders" | "shipping">("profile");
  const [orders, setOrders] = useState<Order[]>([]);
  const [shipping, setShipping] = useState<ShippingAddress>({
    first_name: "",
    last_name: "",
    address_1: "",
    address_2: "",
    city: "",
    state: "",
    postcode: "",
    country: "ZA"
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [profileName, setProfileName] = useState(user.name || "");
  const [profileAvatar, setProfileAvatar] = useState(user.avatar || "");

  useEffect(() => {
    setProfileName(user.name || "");
    setProfileAvatar(user.avatar || "");
  }, [user]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, profileRes] = await Promise.all([
          fetch("/api/user/orders"),
          fetch("/api/auth/me") // To get current profile with shipping
        ].map(p => p.catch(err => {
           console.warn("Fetch failed, continuing with fallback", err);
           return { json: () => null } as unknown as Response;
        })));
        
        let ordersData: any = [];
        let profileData: any = null;
        try {
          if (ordersRes) ordersData = await ordersRes.json();
        } catch(e) {}
        try {
          if (profileRes) {
            const profileJson = await profileRes.json();
            profileData = profileJson;
          }
        } catch(e) {}

        // Fetch local Firestore orders
        const { db, auth } = await import("../lib/firebase");
        const localOrdersList: Order[] = [];
        if (auth.currentUser) {
          const { collection, getDocs, query, orderBy } = await import("firebase/firestore");
          try {
            const ordersRef = collection(db, `users/${auth.currentUser.uid}/orders`);
            const q = query(ordersRef, orderBy("createdAt", "desc"));
            const querySnap = await getDocs(q);
            querySnap.forEach((docSnap) => {
              const d = docSnap.data();
              localOrdersList.push({
                id: docSnap.id,
                number: d.orderNumber || docSnap.id.substring(0, 8).toUpperCase(),
                status: d.status || "pending",
                date_created: d.createdAt?.seconds 
                  ? new Date(d.createdAt.seconds * 1000).toISOString()
                  : (d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : new Date().toISOString()),
                total: d.amount ? d.amount.toString() : "0",
                line_items: [{ name: d.productName || "Beard Refill Item", quantity: 1 }],
                fulfillmentType: d.fulfillmentType || "delivery",
                shippingFee: d.shippingFee || 0
              });
            });
          } catch (fireErr) {
            console.error("Firestore orders sweep failed", fireErr);
          }
        }

        // Fix potential java reference type typings or parsing and simplify for clean JS timestamps
        localOrdersList.forEach((o: any) => {
          if (typeof o.date_created !== "string") {
            o.date_created = new Date().toISOString();
          }
        });

        let finalOrders: Order[] = [];
        if (Array.isArray(ordersData)) {
          // WooCommerce orders, format nicely
          const wcOrders: Order[] = ordersData.map(o => ({
            ...o,
            fulfillmentType: "delivery", // WC orders are standard road-freight by default
            shippingFee: o.shipping_total || 60
          }));
          finalOrders = [...localOrdersList, ...wcOrders];
        } else {
          finalOrders = localOrdersList;
        }
        
        setOrders(finalOrders);

        if (profileData && profileData.user?.shipping) {
          setShipping(profileData.user.shipping);
        } else if (profileData && profileData.user?.shippingAddress) {
          setShipping(profileData.user.shippingAddress);
        }
      } catch (err) {
        console.error("Failed to fetch account data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSaveProfile = async (e: any) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    try {
      // Update in bridge if we want to sync back (optional, here we focus on local Firestore for app consistency)
      // await fetch("/api/user/profile", { ... });

      // For this applet, let's also update the local Firestore user document
      // which is used for real-time features like the leaderboard
      const { doc, updateDoc } = await import("firebase/firestore");
      const { db, auth } = await import("../lib/firebase");
      
      if (auth.currentUser) {
        await updateDoc(doc(db, "users", auth.currentUser.uid), {
          name: profileName,
          avatar: profileAvatar || "",
          updatedAt: new Date().toISOString()
        });
      }

      setStatus({ type: "success", message: "Profile updated successfully." });
    } catch (err) {
      console.error(err);
      setStatus({ type: "error", message: "Failed to update profile. Please check your signal." });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveShipping = async (e: any) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    try {
      const response = await fetch("/api/user/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shipping })
      });

      if (response.ok) {
        setStatus({ type: "success", message: "Shipping information updated successfully." });
      } else {
        throw new Error("Failed to update");
      }
    } catch (err) {
      setStatus({ type: "error", message: "Failed to save information. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "text-green-400 bg-green-400/10";
      case "ready_for_pickup": return "text-primary bg-primary/10";
      case "processing": return "text-primary bg-primary/10";
      case "on-hold": return "text-orange-400 bg-orange-400/10";
      default: return "text-white/30 bg-white/5";
    }
  };

  return (
    <div className="bg-muted border border-white/5 overflow-hidden">
      <div className="flex border-b border-white/5">
        <button 
          onClick={() => setActiveTab("profile")}
          className={`flex-1 py-6 text-[10px] uppercase font-black tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${activeTab === "profile" ? "text-primary bg-white/5" : "text-white/30 hover:text-white"}`}
        >
          <User className="w-4 h-4" /> Profile
        </button>
        <button 
          onClick={() => setActiveTab("orders")}
          className={`flex-1 py-6 text-[10px] uppercase font-black tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${activeTab === "orders" ? "text-primary bg-white/5" : "text-white/30 hover:text-white"}`}
        >
          <Package className="w-4 h-4" /> Orders
        </button>
        <button 
          onClick={() => setActiveTab("shipping")}
          className={`flex-1 py-6 text-[10px] uppercase font-black tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${activeTab === "shipping" ? "text-primary bg-white/5" : "text-white/30 hover:text-white"}`}
        >
          <MapPin className="w-4 h-4" /> Shipping
        </button>
      </div>

      <div className="p-8 md:p-12">
        <AnimatePresence mode="wait">
          {activeTab === "profile" && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-12"
            >
              <div className="flex items-center gap-8 pb-12 border-b border-white/5">
                <div className="w-24 h-24 bg-dark border border-white/10 flex items-center justify-center relative group overflow-hidden">
                  {profileAvatar ? (
                    <img src={profileAvatar} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-10 h-10 text-white/20" />
                  )}
                  <div className="absolute inset-0 bg-dark/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[8px] uppercase font-black text-white text-center px-2">
                    Edit Avatar Link Below
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-3xl font-serif italic mb-2">{profileName}</h3>
                  <p className="text-white/40 text-sm font-light mb-4">{user.email}</p>
                  <div className="flex gap-4">
                    <span className="text-[10px] px-2 py-1 bg-primary text-dark font-black uppercase tracking-widest leading-none">
                      {user.role}
                    </span>
                    <span className="text-[10px] text-white/20 uppercase font-bold tracking-widest">
                      ID: #{user.id}
                    </span>
                  </div>
                </div>
              </div>

              {status && activeTab === "profile" && (
                <div className={`p-4 border flex items-center gap-3 text-xs font-bold leading-none ${status.type === "success" ? "bg-green-500/10 border-green-500/50 text-green-400" : "bg-red-500/10 border-red-500/50 text-red-400"}`}>
                  <div className={`w-2 h-2 rounded-full ${status.type === "success" ? "bg-green-400" : "bg-red-400"}`} />
                  {status.message}
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-white/30 tracking-widest">Public Display Name</label>
                    <input 
                      type="text" 
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full bg-dark border border-white/10 px-6 py-4 focus:outline-none focus:border-primary transition-colors text-sm"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-white/30 tracking-widest">Avatar Image URL</label>
                    <input 
                      type="text" 
                      value={profileAvatar}
                      onChange={(e) => setProfileAvatar(e.target.value)}
                      className="w-full bg-dark border border-white/10 px-6 py-4 focus:outline-none focus:border-primary transition-colors text-sm"
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                   <p className="text-[10px] text-white/30 uppercase font-bold tracking-widest leading-relaxed max-w-sm">
                    This identity is used across the Brotherhood for leaderboards and social feeds.
                  </p>
                  <button 
                    type="submit"
                    disabled={saving}
                    className="w-full md:w-auto px-12 py-5 bg-white/5 border border-white/10 text-white text-xs font-black uppercase tracking-widest hover:bg-white hover:text-dark transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Update Identity
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-12 border-t border-white/5">
                <div>
                  <h4 className="text-[10px] uppercase font-black text-primary tracking-widest mb-6 border-l-2 border-primary pl-4">Account Integrity</h4>
                  <p className="text-sm text-white/50 leading-relaxed font-light mb-8">
                    Your account is bridged with MrMustard.co.za. To change your password or primary account details, please visit the main HQ portal.
                  </p>
                  <a 
                    href="https://mrmustard.co.za/my-account/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[10px] font-black uppercase text-primary hover:text-white transition-colors"
                  >
                    Go to mrmustard.co.za <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                <div className="bg-dark/40 p-8 border border-white/5">
                  <h4 className="text-sm font-bold mb-4 italic text-primary">Member Since</h4>
                  <p className="text-2xl font-black">{new Date().toLocaleDateString('en-ZA', { year: 'numeric', month: 'long' })}</p>
                  <p className="text-[10px] text-white/20 uppercase mt-2">Authenticated via WordPress Bridge</p>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "orders" && (
            <motion.div 
              key="orders"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="flex justify-between items-end mb-12">
                <div>
                  <h3 className="text-2xl font-serif italic mb-2">Purchase History</h3>
                  <p className="text-white/40 text-xs font-light tracking-wide uppercase">Your Grooming Logistics</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-primary">{orders.length} TOTAL DEPOTS</span>
                </div>
              </div>

              {loading ? (
                <div className="py-20 flex flex-col items-center gap-4 text-white/20">
                  <Loader2 className="w-8 h-8 animate-spin" />
                  <p className="text-[10px] uppercase font-black tracking-widest">Scanning WooCommerce DB...</p>
                </div>
              ) : orders.length > 0 ? (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="bg-dark/40 border border-white/5 p-6 hover:border-primary/30 transition-all group">
                      <div className="flex flex-col md:flex-row justify-between gap-6">
                        <div className="flex gap-6">
                          <div className="w-12 h-12 bg-white/5 flex items-center justify-center">
                            <ShoppingBag className="w-6 h-6 text-white/20" />
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-1 flex-wrap">
                              <span className="font-bold text-sm">Order #{order.number}</span>
                              <span className={`text-[8px] px-2 py-0.5 font-black uppercase tracking-widest rounded-full ${getStatusColor(order.status)}`}>
                                {order.status === "ready_for_pickup" ? "Ready for Collection" : order.status}
                              </span>
                              {order.fulfillmentType === "pickup" && (
                                <span className="text-[8px] px-2 py-0.5 font-black uppercase tracking-widest bg-primary/15 text-primary border border-primary/30 rounded-full animate-pulse">
                                  HQ Local Pickup
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-white/40">Ordered on {new Date(order.date_created).toLocaleDateString()}</p>
                            
                            {/* Render line items */}
                            {order.line_items && order.line_items.map((item: any, idx: number) => (
                              <p key={idx} className="text-xs text-white/80 font-black uppercase tracking-wider mt-2 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                                {item.name || item.product_name || "Grooming Supply"} {item.quantity ? `(Qty: ${item.quantity})` : ""}
                              </p>
                            ))}

                            {/* Show Collection coordinates notice */}
                            {order.fulfillmentType === "pickup" && (
                              <div className="mt-4 p-3 border border-primary/25 bg-primary/5 rounded-sm flex items-start gap-2.5 max-w-sm">
                                <MapPin className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                                <div className="text-[10px] text-white/70 leading-relaxed">
                                  <p className="font-black text-white uppercase tracking-wider text-[8px] mb-0.5">HQ Collection Station</p>
                                  <p>26 Brister Crescent, Mount Croix, Port Elizabeth</p>
                                  <p className="text-[9px] text-primary font-bold mt-1">✓ Saved delivery costs!</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center justify-between md:justify-end gap-12 border-t md:border-t-0 border-white/5 pt-4 md:pt-0">
                          <div className="text-right">
                            <p className="text-[10px] text-white/30 uppercase font-bold tracking-widest mb-1">Total Amount</p>
                            <p className="text-lg font-black text-primary">R{order.total}</p>
                          </div>
                          <button className="p-3 border border-white/10 hover:border-primary transition-colors">
                            <ChevronRight className="w-4 h-4 text-white/40 group-hover:text-primary" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-24 text-center bg-dark/40 border border-white/5 border-dashed">
                  <ShoppingBag className="w-12 h-12 text-white/10 mx-auto mb-6" />
                  <p className="text-white/40 text-sm font-light mb-8">No official purchase records found for this frequency.</p>
                  <button className="px-8 py-4 bg-primary text-dark text-[10px] font-black uppercase tracking-widest hover:bg-white transition-colors">
                    Visit The Supply Store
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "shipping" && (
            <motion.div 
              key="shipping"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="mb-12">
                <h3 className="text-2xl font-serif italic mb-2">Deploy Coordinates</h3>
                <p className="text-white/40 text-xs font-light tracking-wide uppercase">Where your supply is dispatched</p>
              </div>

              {status && (
                <div className={`p-4 mb-8 border flex items-center gap-3 text-xs font-bold leading-none ${status.type === "success" ? "bg-green-500/10 border-green-500/50 text-green-400" : "bg-red-500/10 border-red-500/50 text-red-400"}`}>
                  <div className={`w-2 h-2 rounded-full ${status.type === "success" ? "bg-green-400" : "bg-red-400"}`} />
                  {status.message}
                </div>
              )}

              <form onSubmit={handleSaveShipping} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-white/30 tracking-widest">First Name</label>
                    <input 
                      type="text" 
                      value={shipping.first_name}
                      onChange={(e) => setShipping({ ...shipping, first_name: e.target.value })}
                      className="w-full bg-dark border border-white/10 px-6 py-4 focus:outline-none focus:border-primary transition-colors text-sm"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-white/30 tracking-widest">Last Name</label>
                    <input 
                      type="text" 
                      value={shipping.last_name}
                      onChange={(e) => setShipping({ ...shipping, last_name: e.target.value })}
                      className="w-full bg-dark border border-white/10 px-6 py-4 focus:outline-none focus:border-primary transition-colors text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-white/30 tracking-widest">Address Line 1</label>
                  <input 
                    type="text" 
                    value={shipping.address_1}
                    onChange={(e) => setShipping({ ...shipping, address_1: e.target.value })}
                    className="w-full bg-dark border border-white/10 px-6 py-4 focus:outline-none focus:border-primary transition-colors text-sm"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-white/30 tracking-widest">Address Line 2 (Optional)</label>
                  <input 
                    type="text" 
                    value={shipping.address_2}
                    onChange={(e) => setShipping({ ...shipping, address_2: e.target.value })}
                    className="w-full bg-dark border border-white/10 px-6 py-4 focus:outline-none focus:border-primary transition-colors text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  <div className="col-span-2 space-y-2">
                    <label className="text-[10px] uppercase font-black text-white/30 tracking-widest">City</label>
                    <input 
                      type="text" 
                      value={shipping.city}
                      onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                      className="w-full bg-dark border border-white/10 px-6 py-4 focus:outline-none focus:border-primary transition-colors text-sm"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-white/30 tracking-widest">State/Prov</label>
                    <input 
                      type="text" 
                      value={shipping.state}
                      onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                      className="w-full bg-dark border border-white/10 px-6 py-4 focus:outline-none focus:border-primary transition-colors text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-white/30 tracking-widest">Postcode</label>
                    <input 
                      type="text" 
                      value={shipping.postcode}
                      onChange={(e) => setShipping({ ...shipping, postcode: e.target.value })}
                      className="w-full bg-dark border border-white/10 px-6 py-4 focus:outline-none focus:border-primary transition-colors text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                  <p className="text-[10px] text-white/30 uppercase font-bold tracking-widest flex items-center gap-2">
                    <Star className="w-3 h-3 text-primary" /> Changes sync with mrmustard.co.za
                  </p>
                  <button 
                    type="submit"
                    disabled={saving}
                    className="w-full md:w-auto px-12 py-5 bg-primary text-dark text-xs font-black uppercase tracking-widest hover:bg-white transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Protocol Updates
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
