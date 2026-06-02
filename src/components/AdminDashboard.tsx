import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, 
  MessageSquare, 
  TrendingUp, 
  Shield, 
  Search, 
  Filter, 
  MoreHorizontal,
  ChevronRight,
  User as UserIcon,
  Activity,
  Star,
  Megaphone,
  CheckCircle2,
  Clock,
  X,
  Send,
  Bell,
  Sparkles,
  BarChart3,
  ArrowLeft
} from "lucide-react";
import { collection, query, getDocs, orderBy, limit, doc, getDoc, updateDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import AdminAffiliateAnalytics from "./AdminAffiliateAnalytics";
import ContentWorkshop from "./ContentWorkshop";
import MessageThreadList from "./MessageThreadList";
import SecureMessenger from "./SecureMessenger";

interface AdminDashboardProps {
  user: any;
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [members, setMembers] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"members" | "communications" | "broadcasts" | "affiliates" | "workshop">("members");
  const [searchTerm, setSearchTerm] = useState("");
  
  // Messenger State
  const [selectedThread, setSelectedThread] = useState<{ id: string, name: string } | null>(null);
  const [showBroadcastForm, setShowBroadcastForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [notificationForm, setNotificationForm] = useState({ title: "", message: "", type: "system" as any });

  const [broadcastForm, setBroadcastForm] = useState({ title: "", content: "", category: "post" as any, link: "", imageUrl: "" });
  const [pushedStatus, setPushedStatus] = useState<"idle" | "sending" | "success">("idle");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const membersSnap = await getDocs(query(collection(db, "users"), orderBy("createdAt", "desc"), limit(50)));
        const membersData = membersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setMembers(membersData);

        const messagesSnap = await getDocs(query(collection(db, "contacts"), orderBy("createdAt", "desc"), limit(20)));
        const messagesData = messagesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setMessages(messagesData);
      } catch (err) {
        console.error("Admin Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCreateBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setPushedStatus("sending");
    try {
      const broadcastId = `br-${Date.now()}`;
      await setDoc(doc(db, "broadcasts", broadcastId), {
        ...broadcastForm,
        createdAt: serverTimestamp()
      });
      setPushedStatus("success");
      setTimeout(() => {
        setShowBroadcastForm(false);
        setPushedStatus("idle");
        setBroadcastForm({ title: "", content: "", category: "post", link: "", imageUrl: "" });
      }, 2000);
    } catch (err) {
      console.error(err);
      setPushedStatus("idle");
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    try {
      const notifId = `notif-${Date.now()}`;
      await setDoc(doc(db, "users", selectedUser.id, "notifications", notifId), {
        userId: selectedUser.id,
        title: notificationForm.title,
        message: notificationForm.message,
        type: notificationForm.type,
        isRead: false,
        createdAt: serverTimestamp()
      });
      setSelectedUser(null);
      setNotificationForm({ title: "", message: "", type: "system" });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredMembers = members.filter(m => 
    m.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-12 pb-20">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white/2 border border-white/5 p-8">
          <p className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-2 font-mono">Total Operatives</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-primary">{members.length}</span>
            <span className="text-[10px] text-primary/40 font-bold uppercase tracking-tighter">Active Network</span>
          </div>
        </div>
        <div className="bg-white/2 border border-white/5 p-8">
          <p className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-2 font-mono">Ambassadors</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{members.filter(m => m.role === "ambassador").length}</span>
            <span className="text-[10px] text-white/20 uppercase font-black tracking-widest italic">Elite</span>
          </div>
        </div>
        <div className="bg-white/2 border border-white/5 p-8">
          <p className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-2 font-mono">Unread Transmissions</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-primary">{messages.filter(m => m.status === "unread").length}</span>
            <span className="text-[10px] text-green-400 font-bold uppercase tracking-tighter">Action Required</span>
          </div>
        </div>
        <div className="bg-white/2 border border-white/5 p-8">
          <p className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-2 font-mono">System Integrity</p>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-500" />
            <span className="text-xl font-black uppercase italic tracking-tighter text-green-500">Operational</span>
          </div>
        </div>
      </div>

      <div className="flex bg-white/5 border border-white/10 p-1 w-fit">
        <button 
          onClick={() => setActiveTab("members")}
          className={`px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === "members" ? "bg-primary text-dark" : "text-white/40 hover:text-white"}`}
        >
          <Users className="w-3 h-3 inline-block mr-2" /> Operatives
        </button>
        <button 
          onClick={() => setActiveTab("communications")}
          className={`px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === "communications" ? "bg-primary text-dark" : "text-white/40 hover:text-white"}`}
        >
          <MessageSquare className="w-3 h-3 inline-block mr-2" /> Comms
        </button>
        <button 
          onClick={() => setActiveTab("broadcasts")}
          className={`px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === "broadcasts" ? "bg-primary text-dark" : "text-white/40 hover:text-white"}`}
        >
          <Megaphone className="w-3 h-3 inline-block mr-2" /> Broadcasts
        </button>
        <button 
          onClick={() => setActiveTab("affiliates")}
          className={`px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === "affiliates" ? "bg-primary text-dark" : "text-white/40 hover:text-white"}`}
        >
          <BarChart3 className="w-3 h-3 inline-block mr-2" /> Intel
        </button>
        <button 
          onClick={() => setActiveTab("workshop")}
          className={`px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === "workshop" ? "bg-primary text-dark" : "text-white/40 hover:text-white"}`}
        >
          <Sparkles className="w-3 h-3 inline-block mr-2" /> AI Lab
        </button>
      </div>

      <div className="min-h-[600px]">
        {activeTab === "members" && (
          <div className="bg-muted border border-white/5 overflow-hidden">
            <div className="p-8 border-b border-white/5 flex justify-between items-center bg-dark/50">
              <div className="relative w-full max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                <input 
                  type="text" 
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 pl-12 pr-4 py-3 text-xs focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              <div className="flex gap-4">
                <button className="px-4 py-3 bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest hover:border-primary transition-colors flex items-center gap-2">
                  <Filter className="w-3 h-3" /> Filter Elite
                </button>
              </div>
            </div>

            <table className="w-full text-left">
              <thead>
                <tr className="text-[9px] uppercase font-black tracking-widest text-white/20 border-b border-white/5">
                  <th className="px-8 py-4">Operative</th>
                  <th className="px-8 py-4">Status / Role</th>
                  <th className="px-8 py-4 text-right">XP Points</th>
                  <th className="px-8 py-4 text-right">Rituals</th>
                  <th className="px-8 py-4 text-right">Joined</th>
                  <th className="px-8 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredMembers.map((member) => (
                  <tr key={member.id} className="group hover:bg-white/2 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-dark border border-white/10 flex items-center justify-center overflow-hidden">
                          {member.avatar ? <img src={member.avatar} className="w-full h-full object-cover" /> : <UserIcon className="w-4 h-4 text-white/20" />}
                        </div>
                        <div>
                          <p className="text-sm font-bold">{member.name}</p>
                          <p className="text-[10px] text-white/30 font-mono">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`text-[8px] px-2 py-1 uppercase font-black tracking-widest ${member.role === "ambassador" ? "bg-primary text-dark" : "bg-white/10 text-white"}`}>
                        {member.role || "member"}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-2 text-primary">
                        <TrendingUp className="w-3 h-3" />
                        <span className="font-black text-sm">{member.experiencePoints || 0}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-2 text-white/60">
                        <Activity className="w-3 h-3" />
                        <span className="font-bold text-xs">12</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right text-[10px] uppercase font-black text-white/30">
                      {member.createdAt ? new Date(member.createdAt).toLocaleDateString() : "UNSYNCED"}
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button 
                          onClick={() => setSelectedUser(member)}
                          className="p-2 bg-white/5 border border-white/10 hover:border-primary/50 text-white/40 hover:text-primary transition-all"
                          title="Send Signal"
                         >
                           <Bell className="w-4 h-4" />
                         </button>
                         <button className="p-2 bg-white/5 border border-white/10 hover:border-primary/50 text-white/40 hover:text-white transition-all">
                           <MoreHorizontal className="w-4 h-4" />
                         </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "communications" && (
          <div className="bg-muted border border-white/5 overflow-hidden">
            <AnimatePresence mode="wait">
              {selectedThread ? (
                <motion.div
                  key="messenger"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-8"
                >
                  <button 
                    onClick={() => setSelectedThread(null)}
                    className="flex items-center gap-2 text-[10px] uppercase font-black text-white/40 hover:text-primary transition-colors mb-6"
                  >
                    <ArrowLeft className="w-3 h-3" /> Back to Threads
                  </button>
                  <SecureMessenger user={user} targetUserId={selectedThread.id} targetUserName={selectedThread.name} />
                </motion.div>
              ) : (
                <motion.div
                  key="threadlist"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <div className="p-8 border-b border-white/5 flex justify-between items-center bg-dark/50">
                    <h3 className="text-xl font-black italic uppercase tracking-tighter">Transmission Logs</h3>
                  </div>
                  <MessageThreadList onSelectThread={(id, name) => setSelectedThread({ id, name })} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {activeTab === "affiliates" && (
          <div className="bg-transparent">
            <AdminAffiliateAnalytics />
          </div>
        )}

        {activeTab === "workshop" && (
          <div className="bg-transparent">
            <ContentWorkshop />
          </div>
        )}

        {activeTab === "broadcasts" && (
          <div className="p-12 text-center space-y-8">
            <Megaphone className="w-16 h-16 text-white/5 mx-auto" />
            <div className="space-y-4 max-w-md mx-auto">
              <h3 className="text-2xl font-black italic uppercase tracking-tighter">Global Signal Control</h3>
              <p className="text-xs text-white/30 font-light leading-relaxed">Publish official transmissions to the global frequency. All operatives will be notified instantly.</p>
            </div>
            <button 
              onClick={() => setShowBroadcastForm(true)}
              className="px-12 py-5 bg-primary text-dark font-black uppercase text-xs tracking-widest hover:bg-white transition-all shadow-gold flex items-center justify-center gap-3 mx-auto"
            >
              New Transmission <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Broadcast Modal */}
      <AnimatePresence>
        {showBroadcastForm && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setShowBroadcastForm(false)}
              className="absolute inset-0 bg-dark/95 backdrop-blur-md" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-2xl bg-muted border border-white/10 p-10 relative z-10"
            >
              <button 
                onClick={() => setShowBroadcastForm(false)}
                className="absolute top-6 right-6 text-white/20 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <h3 className="text-3xl font-black italic uppercase tracking-tighter mb-8">New Transmission</h3>
              
              {pushedStatus === "success" ? (
                <div className="py-20 text-center space-y-6">
                  <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto border border-green-500/20">
                    <CheckCircle2 className="w-10 h-10 text-green-500" />
                  </div>
                  <h4 className="text-xl font-bold uppercase italic">Signal Pushed to HQ</h4>
                </div>
              ) : (
                <form onSubmit={handleCreateBroadcast} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-white/20 tracking-widest">Signal Headline</label>
                    <input 
                      required
                      type="text" 
                      value={broadcastForm.title}
                      onChange={e => setBroadcastForm(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 px-6 py-4 focus:outline-none focus:border-primary transition-colors text-sm"
                      placeholder="e.g. New Tactical Oil Restock"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-black text-white/20 tracking-widest">Frequency Type</label>
                      <select 
                        value={broadcastForm.category}
                        onChange={e => setBroadcastForm(prev => ({ ...prev, category: e.target.value as any }))}
                        className="w-full bg-white/5 border border-white/10 px-6 py-4 focus:outline-none focus:border-primary transition-colors text-sm appearance-none"
                      >
                        <option value="post">Intel Core</option>
                        <option value="event">Mobilization</option>
                        <option value="product">Arsenal Sync</option>
                        <option value="stockist">Sector Update</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-black text-white/20 tracking-widest">Target Asset URL (Optional)</label>
                      <input 
                        type="text" 
                        value={broadcastForm.imageUrl}
                        onChange={e => setBroadcastForm(prev => ({ ...prev, imageUrl: e.target.value }))}
                        className="w-full bg-white/5 border border-white/10 px-6 py-4 focus:outline-none focus:border-primary transition-colors text-sm"
                        placeholder="https://..."
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-white/20 tracking-widest">Transmission Log</label>
                    <textarea 
                      required
                      rows={4}
                      value={broadcastForm.content}
                      onChange={e => setBroadcastForm(prev => ({ ...prev, content: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 px-6 py-4 focus:outline-none focus:border-primary transition-colors text-sm resize-none"
                      placeholder="Enter the transmission content..."
                    />
                  </div>

                  <button 
                    disabled={pushedStatus === "sending"}
                    className="w-full py-5 bg-primary text-dark font-black uppercase text-xs tracking-widest hover:bg-white transition-all flex items-center justify-center gap-3"
                  >
                    {pushedStatus === "sending" ? "Encrypting Signal..." : <><Send className="w-4 h-4" /> Global Broadcast</>}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* User Signal Modal */}
      <AnimatePresence>
        {selectedUser && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedUser(null)}
              className="absolute inset-0 bg-dark/95 backdrop-blur-md" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="w-full max-w-lg bg-muted border border-white/10 p-10 relative z-10"
            >
              <button onClick={() => setSelectedUser(null)} className="absolute top-6 right-6 text-white/20 hover:text-white"><X className="w-6 h-6" /></button>
              <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-2">Direct Signal</h3>
              <p className="text-[10px] uppercase font-black text-primary tracking-widest mb-8">Target: {selectedUser.name}</p>

              <form onSubmit={handleSendNotification} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-white/20 tracking-widest">Signal Subject</label>
                  <input required type="text" value={notificationForm.title} onChange={e => setNotificationForm(prev => ({ ...prev, title: e.target.value }))} className="w-full bg-white/5 border border-white/10 px-6 py-4 focus:outline-none focus:border-primary text-sm" placeholder="Subject..." />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-white/20 tracking-widest">Signal Type</label>
                  <select value={notificationForm.type} onChange={e => setNotificationForm(prev => ({ ...prev, type: e.target.value as any }))} className="w-full bg-white/5 border border-white/10 px-6 py-4 focus:outline-none focus:border-primary text-sm appearance-none">
                    <option value="system">System Notification</option>
                    <option value="loyalty">Loyalty Sync</option>
                    <option value="moderation">Action Required</option>
                    <option value="order">Order Protocol</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-white/20 tracking-widest">Log Body</label>
                  <textarea required rows={4} value={notificationForm.message} onChange={e => setNotificationForm(prev => ({ ...prev, message: e.target.value }))} className="w-full bg-white/5 border border-white/10 px-6 py-4 focus:outline-none focus:border-primary text-sm resize-none" placeholder="Transmission details..." />
                </div>
                <button className="w-full py-5 bg-white text-dark font-black uppercase text-xs tracking-widest hover:bg-primary transition-all flex items-center justify-center gap-3">
                  <Send className="w-4 h-4" /> Send Signal
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
