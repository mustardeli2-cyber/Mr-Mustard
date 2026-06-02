import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Calendar, 
  MapPin, 
  Megaphone, 
  RefreshCcw, 
  Plus, 
  X, 
  ExternalLink, 
  AlertTriangle, 
  ShieldCheck, 
  ArrowRight,
  Globe
} from "lucide-react";

interface Event {
  id: string;
  name: string;
  date: string;
  description: string;
  link?: string;
  imageUrl?: string;
  source?: string;
}

interface GlobalFeedProps {
  user?: any;
}

export default function GlobalFeed({ user }: GlobalFeedProps) {
  const [events, setEvents] = useState<Event[]>([]);
  const [message, setMessage] = useState("Synchronizing with official outposts...");
  const [lastChecked, setLastChecked] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  
  // Create Event Form state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newEventForm, setNewEventForm] = useState({
    name: "",
    date: "",
    description: "",
    link: "",
    imageUrl: ""
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState(false);

  const isPrivileged = user?.role === "admin" || user?.role === "ambassador";

  const fetchEvents = () => {
    setLoading(true);
    fetch("/api/events")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Server status ${res.status}`);
        }
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error("Server did not return application/json");
        }
        return res.json();
      })
      .then((data) => {
        setEvents(data.events || []);
        setMessage(data.message || "No upcoming active events detected inside the outposts.");
        setLastChecked(data.lastChecked ? new Date(data.lastChecked).toLocaleTimeString() : new Date().toLocaleTimeString());
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching live events:", err);
        setMessage("Connection offline. Servicing active offline backups of the trail.");
        setLastChecked(new Date().toLocaleTimeString());
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateLoading(true);
    setCreateError(null);
    setCreateSuccess(false);

    try {
      const res = await fetch("/api/events/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(newEventForm)
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to deploy event.");
      }

      setCreateSuccess(true);
      setNewEventForm({
        name: "",
        date: "",
        description: "",
        link: "",
        imageUrl: ""
      });
      
      // Auto-refresh the events feed
      fetchEvents();
      
      // Close modal on brief delay
      setTimeout(() => {
        setShowCreateModal(false);
        setCreateSuccess(false);
      }, 1500);

    } catch (err: any) {
      console.error(err);
      setCreateError(err.message || "Secure transmission failed.");
    } finally {
      setCreateLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Feed Headers */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pb-8 border-b border-white/5">
        <div>
          <h2 className="text-4xl font-black text-white tracking-tighter mb-2 uppercase italic">Verified Events Frequency</h2>
          <p className="text-sm text-white/40 font-light max-w-xl">
            Real-time synchronization with official Mr Mustard outposts, regional trails, and the Crossways Pop-Up coordinates.
          </p>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={fetchEvents}
            disabled={loading}
            className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all border border-white/5 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest disabled:opacity-40"
          >
            <RefreshCcw className={`w-3 h-3 ${loading ? "animate-spin text-primary" : ""}`} />
            Refresh Frequencies
          </button>

          {isPrivileged && (
            <button 
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2.5 bg-primary hover:bg-white text-dark transition-all flex items-center gap-2 text-[10px] font-black uppercase tracking-widest shadow-gold"
            >
              <Plus className="w-3.5 h-3.5" />
              Transmit Event
            </button>
          )}
        </div>
      </div>

      {/* Connection & Regional Health Ticker */}
      <div className="p-4 bg-white/2 border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <span className="text-white/60 font-medium">Eastern Cape Outpost Connection State: <strong className="text-primary font-bold uppercase">Online & Operational</strong></span>
        </div>
        <div className="text-white/30 font-mono text-[10px] uppercase flex items-center gap-2">
          <span>Last automated sweep: {lastChecked || "Synchronizing"}</span>
        </div>
      </div>

      {/* Main Events Grid */}
      {loading ? (
        <div className="py-24 text-center space-y-4">
          <RefreshCcw className="w-10 h-10 text-primary animate-spin mx-auto" />
          <p className="text-[10px] uppercase font-mono text-white/40 tracking-widest">Calling outposts & searching mrmustard.co.za database...</p>
        </div>
      ) : events.length === 0 ? (
        <div className="py-24 text-center border border-white/5 bg-white/2 max-w-4xl mx-auto p-12 space-y-6">
          <Megaphone className="w-12 h-12 text-white/5 mx-auto" />
          <div className="space-y-2">
            <h4 className="text-lg font-black uppercase tracking-tight">No Events Broadside at present</h4>
            <p className="text-sm text-white/40 max-w-md mx-auto leading-relaxed">{message}</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((e) => (
            <motion.div 
              key={e.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="group bg-muted border border-white/5 hover:border-primary/20 transition-all p-8 relative overflow-hidden flex flex-col min-h-[300px]"
            >
              {/* Image background if custom is active */}
              {e.imageUrl && (
                <div className="absolute top-0 right-0 w-32 h-full opacity-5 grayscale group-hover:opacity-10 transition-all pointer-events-none">
                  <img src={e.imageUrl} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                </div>
              )}

              <div className="flex gap-2.5 items-center mb-6">
                <span className="text-[8px] px-2 py-0.5 bg-primary/15 text-primary border border-primary/20 uppercase font-black tracking-widest leading-none">
                  {e.source || "Active Trail"}
                </span>
                <span className="text-[9px] text-white/30 font-mono uppercase tracking-tighter">
                  Veritas Sector 1
                </span>
              </div>

              <div className="flex-1 space-y-4">
                <h3 className="text-xl font-black text-white italic uppercase tracking-tighter line-clamp-2 leading-none group-hover:text-primary transition-colors">
                  {e.name}
                </h3>
                
                <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wide">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>{e.date}</span>
                </div>

                <p className="text-sm text-white/50 font-light leading-relaxed line-clamp-4">
                  {e.description}
                </p>
              </div>

              <div className="pt-6 border-t border-white/5 mt-6 flex justify-between items-center bg-transparent relative z-10">
                <button 
                  onClick={() => setSelectedEvent(e)}
                  className="flex items-center gap-2 text-[9.5px] font-black uppercase text-white/60 hover:text-white transition-colors"
                >
                  Inspect Brief <ArrowRight className="w-3.5 h-3.5" />
                </button>

                {e.link && (
                  <a 
                    href={e.link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-[8.5px] font-black uppercase bg-white/5 text-white/30 hover:text-primary hover:bg-primary/5 border border-white/5 hover:border-primary/20 px-2 py-1"
                  >
                    <Globe className="w-2.5 h-2.5" /> Portal
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Region Alert Warning regarding foot & mouth disease */}
      <div className="border border-orange-500/10 bg-orange-500/2 p-6 flex gap-4 items-start max-w-4xl">
        <AlertTriangle className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-orange-400">Important Regional Alert: Foot & Mouth Regulations</h5>
          <p className="text-xs text-white/55 leading-relaxed font-light">
            Due to local regulations surrounding Gqeberha and Thornhill agricultural centers, standard full-format Crossways Village Markets remain temporarily suspended. Attending our specialized, certified **Trail Pop Ups** and ordering through our digital express network safeguards compliance. Stay synchronized with this panel for popup dates.
          </p>
        </div>
      </div>

      {/* Event Details Overlay Modal */}
      <AnimatePresence>
        {selectedEvent && (
          <div className="fixed inset-0 z-[250] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setSelectedEvent(null)}
              className="absolute inset-0 bg-dark/95 backdrop-blur-md" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-lg bg-muted border border-white/10 p-10 relative z-10"
            >
              <button 
                onClick={() => setSelectedEvent(null)}
                className="absolute top-6 right-6 text-white/20 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex gap-2 items-center mb-4">
                <span className="text-[8px] px-2 py-1 bg-primary/10 text-primary border border-primary/25 uppercase font-black tracking-widest">
                  {selectedEvent.source || "Active Deployment"}
                </span>
                <span className="text-[10px] text-white/30 font-mono uppercase tracking-tighter">
                  Verified Outpost
                </span>
              </div>

              <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-4 text-white">
                {selectedEvent.name}
              </h3>

              <div className="flex gap-3 items-center text-xs text-primary mb-6 border-b border-white/5 pb-4">
                <Calendar className="w-4 h-4 text-primary shrink-0" />
                <span className="font-bold uppercase tracking-wide">{selectedEvent.date}</span>
              </div>

              <div className="space-y-4 text-sm text-white/60 font-light leading-relaxed mb-8">
                <p>{selectedEvent.description}</p>
              </div>

              <div className="flex gap-4">
                {selectedEvent.link && (
                  <a 
                    href={selectedEvent.link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 text-center py-4 bg-primary text-dark font-black uppercase text-[10px] tracking-widest hover:bg-white transition-all shadow-gold"
                  >
                    View Official Source <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button 
                  onClick={() => setSelectedEvent(null)}
                  className="flex-1 py-4 border border-white/15 text-white/60 hover:text-white hover:border-white transition-all text-[10px] font-black uppercase tracking-widest"
                >
                  Close Dispatch
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Deploy Custom Event Form Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-[250] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateModal(false)}
              className="absolute inset-0 bg-dark/95 backdrop-blur-md" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-lg bg-muted border border-white/10 p-10 relative z-10"
            >
              <button 
                onClick={() => setShowCreateModal(false)}
                className="absolute top-6 right-6 text-white/20 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-2">Deploy Tactical Event</h3>
              <p className="text-[10px] uppercase font-black text-primary tracking-widest mb-8">Role: {user?.role || "Operative"}</p>

              <form onSubmit={handleCreateSubmit} className="space-y-5">
                {createError && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-sm">
                    {createError}
                  </div>
                )}

                {createSuccess && (
                  <div className="p-4 bg-primary/10 border border-primary/20 text-primary text-xs rounded-sm">
                    Transmission deployed successfully! Feeding to outposts...
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase font-black text-white/30 tracking-widest">Event Headline *</label>
                  <input 
                    required 
                    type="text" 
                    value={newEventForm.name} 
                    onChange={e => setNewEventForm(prev => ({ ...prev, name: e.target.value }))} 
                    className="w-full bg-white/5 border border-white/10 px-5 py-3.5 focus:outline-none focus:border-primary text-xs" 
                    placeholder="e.g. Crossways Pop Up" 
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase font-black text-white/30 tracking-widest">Event Date & Time *</label>
                  <input 
                    required 
                    type="text" 
                    value={newEventForm.date} 
                    onChange={e => setNewEventForm(prev => ({ ...prev, date: e.target.value }))} 
                    className="w-full bg-white/5 border border-white/10 px-5 py-3.5 focus:outline-none focus:border-primary text-xs" 
                    placeholder="e.g. Sunday, 31 May 2026 // 09:00 - 15:00" 
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase font-black text-white/30 tracking-widest">Detailed Transmission (Description) *</label>
                  <textarea 
                    required 
                    rows={4} 
                    value={newEventForm.description} 
                    onChange={e => setNewEventForm(prev => ({ ...prev, description: e.target.value }))} 
                    className="w-full bg-white/5 border border-white/10 px-5 py-3.5 focus:outline-none focus:border-primary text-xs resize-none" 
                    placeholder="Provide full brief of meeting points, brand ambassadors on site, etc..." 
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase font-black text-white/30 tracking-widest">Target Website Link (Optional)</label>
                  <input 
                    type="text" 
                    value={newEventForm.link} 
                    onChange={e => setNewEventForm(prev => ({ ...prev, link: e.target.value }))} 
                    className="w-full bg-white/5 border border-white/10 px-5 py-3.5 focus:outline-none focus:border-primary text-xs" 
                    placeholder="https://mrmustard.co.za/events/" 
                  />
                </div>

                <button 
                  disabled={createLoading || createSuccess}
                  className="w-full py-4 bg-primary text-dark font-black uppercase text-xs tracking-[0.15em] hover:bg-white transition-all flex items-center justify-center gap-2 shadow-gold disabled:opacity-50"
                >
                  {createLoading ? "Deploying..." : "Transmit Live Event"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
