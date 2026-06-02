import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MapPin, Phone, Globe, ExternalLink, Clock, Navigation, Calendar, Tent, Compass, Sparkles, RefreshCcw, AlertTriangle, ShieldCheck, Plus, X, Locate, Radio, AlertCircle } from "lucide-react";

interface Stockist {
  id: string;
  name: string;
  location: string;
  city: string;
  province: string;
  phone?: string;
  website?: string;
  hours?: string;
  type: "Barbershop" | "Concept Store" | "Artisan Market";
  description?: string;
  isSpecial?: boolean;
  lat: number;
  lng: number;
  distance?: number | null;
}

const STOCKISTS: Stockist[] = [
  {
    id: "mr-mustard-hq",
    name: "Mr Mustard Beard Oil HQ & flagship",
    location: "26 Brister Crescent, Mount Croix",
    city: "Gqeberha / Port Elizabeth",
    province: "Eastern Cape",
    phone: "041 581 3345",
    website: "https://mrmustard.co.za",
    hours: "08:00 - 17:00 (Mon - Fri)",
    description: "Our core blending laboratory, flagship headquarters, and direct-to-consumer apothecary depot at 26 Brister Crescent in the scenic suburb of Mount Croix, Port Elizabeth. Meet the craft makers, explore custom beard health advice, and get the freshest unrefined batches.",
    type: "Concept Store",
    isSpecial: true,
    lat: -33.9512,
    lng: 25.6022
  },
  {
    id: "tzltzikama-lodge",
    name: "Tzltzikama Guest Lodge",
    location: "Storms River Canopy, Tsitsikamma (N2 Route)",
    city: "Storms River",
    province: "Eastern Cape",
    phone: "042 541 1234",
    website: "https://mrmustard.co.za",
    hours: "08:00 - 20:00",
    description: "Set in the dense native forests of Tsitsikamma. Stocking our robust, unrefined beard apothecary and herbal conditioning oils for the traveling explorer.",
    type: "Concept Store",
    isSpecial: false,
    lat: -33.9749,
    lng: 23.8837
  },
  {
    id: "dapper-gent-walmer",
    name: "The Dapper Gent Barbershop",
    location: "144 Main Road, Walmer",
    city: "Gqeberha / Port Elizabeth",
    province: "Eastern Cape",
    phone: "041 364 8892",
    website: "https://mrmustard.co.za",
    hours: "09:00 - 18:00 (Mon - Sat)",
    description: "An upscale, traditional high-performance grooming parlor. Offering our signature premium beard oils and hot-towel treatment elixirs directly behind the barber chairs.",
    type: "Barbershop",
    isSpecial: false,
    lat: -33.9810,
    lng: 25.5820
  },
  {
    id: "stanley-st-market",
    name: "Richmond Hill Artisan Market",
    location: "Stanley Street, Richmond Hill",
    city: "Gqeberha / Port Elizabeth",
    province: "Eastern Cape",
    phone: "041 582 1099",
    website: "https://mrmustard.co.za",
    hours: "10:00 - 21:00 (Tue - Sun)",
    description: "A bustling community hub of craft, food, and design. Look for our wood-accented apothecary stand during major monthly market days and weekly showcases.",
    type: "Artisan Market",
    isSpecial: false,
    lat: -33.9612,
    lng: 25.6135
  },
  {
    id: "summerstrand-grooming",
    name: "Summerstrand Barber & Co.",
    location: "Marine Drive, Summerstrand",
    city: "Gqeberha / Port Elizabeth",
    province: "Eastern Cape",
    phone: "041 583 4410",
    website: "https://mrmustard.co.za",
    hours: "09:00 - 17:00 (Seven Days)",
    description: "Coastal barber salon on the beachfront promenade. Keep your beard wind-shielded and hydrated with our wax finishes and unpolished sandalwood formulations.",
    type: "Barbershop",
    isSpecial: false,
    lat: -34.0022,
    lng: 25.6580
  },
  {
    id: "baakens-collective",
    name: "Baakens Valley Collective",
    location: "Alabaster Street, Baakens Valley",
    city: "Gqeberha / Port Elizabeth",
    province: "Eastern Cape",
    phone: "041 582 4552",
    website: "https://mrmustard.co.za",
    hours: "08:30 - 16:30 (Mon - Sat)",
    description: "Industrial chic creative warehouse packing some of the city's finest independent artisan brands. Full lineup of Mr Mustard beard health blends available.",
    type: "Artisan Market",
    isSpecial: false,
    lat: -33.9675,
    lng: 25.6210
  },
  {
    id: "jbay-boardriders",
    name: "J-Bay Boardriders Lab",
    location: "Da Gama Road, Jeffreys Bay",
    city: "Jeffreys Bay",
    province: "Eastern Cape",
    phone: "042 293 3001",
    website: "https://mrmustard.co.za",
    hours: "08:00 - 18:00 (Seven Days)",
    description: "Legendary coastal surf apothecary depot. Stocking premium sea-salt texturizers, intense hair-root shields, and our unrefined herbal beard oils for cold morning surf checks.",
    type: "Concept Store",
    isSpecial: false,
    lat: -34.0530,
    lng: 24.9210
  }
];

export default function StockistList({ user }: { user?: any }) {
  const [filter, setFilter] = useState<"all" | "pe" | "national">("all");
  const [viewMode, setViewMode] = useState<"map" | "list">("map");
  const [selectedStockistId, setSelectedStockistId] = useState<string>("mr-mustard-hq");
  const [eventsData, setEventsData] = useState<{
    events: any[];
    message: string;
    lastChecked: string;
    loading: boolean;
  }>({
    events: [],
    message: "Analyzing and fetching events frequency...",
    lastChecked: "",
    loading: true
  });

  const [selectedEventDetail, setSelectedEventDetail] = useState<any | null>(null);
  const [showCreateEventModal, setShowCreateEventModal] = useState(false);
  const [newEventForm, setNewEventForm] = useState({ name: "", date: "", description: "", link: "", imageUrl: "" });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const isPrivileged = user?.role === "admin" || user?.role === "ambassador";

  const handleCreateEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateLoading(true);
    setCreateError(null);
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
        throw new Error(data.error || "Failed to create event");
      }
      
      setNewEventForm({ name: "", date: "", description: "", link: "", imageUrl: "" });
      setShowCreateEventModal(false);
      fetchEvents();
    } catch (err: any) {
      console.error(err);
      setCreateError(err.message || "An unexpected error occurred");
    } finally {
      setCreateLoading(false);
    }
  };

  const fetchEvents = () => {
    setEventsData(prev => ({ ...prev, loading: true }));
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
      .then(data => {
        setEventsData({
          events: data.events || [],
          message: data.message || "No events at present.",
          lastChecked: data.lastChecked ? new Date(data.lastChecked).toLocaleString() : new Date().toLocaleString(),
          loading: false
        });
      })
      .catch(err => {
        console.error("Events fetch failed:", err);
        setEventsData({
          events: [],
          message: "No live events at present. Tactical backup active.",
          lastChecked: new Date().toLocaleString(),
          loading: false
        });
      });
  };

  // Haversine Distance Helper in KM
  const getDistanceKM = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Preset Sectors for Simulation & Easy Testing of the 5km Geofence
  const GEOLOCATION_PRESETS = [
    { id: "gqeberha-hq", name: "Mount Croix (Mr Mustard HQ)", lat: -33.9512, lng: 25.6022, desc: "Our flagship Headquarters (HQ is 0m away)" },
    { id: "mill-walmer", name: "Walmer Gqeberha (Inside HQ Geofence)", lat: -33.9780, lng: 25.5910, desc: "Coastal suburb in Gqeberha (HQ is 3.2km away)" },
    { id: "tsitsikamma", name: "Storms River Canopy (Lodge area)", lat: -33.9720, lng: 23.8820, desc: "dense native forest (Tzltzikama Lodge is 350m away)" },
    { id: "offgrid", name: "Off-Grid Reserve (No Outposts)", lat: -34.2000, lng: 24.5000, desc: "Deserted oceanside coast (no partners within 5.0km)" }
  ];

  // Geolocation and geofencing states
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>({
    lat: -33.9512, // Default to Gqeberha (Mr Mustard HQ area)
    lng: 25.6022
  });
  const [isSimulated, setIsSimulated] = useState(true);
  const [selectedPresetId, setSelectedPresetId] = useState("gqeberha-hq");
  const [geoLocError, setGeoLocError] = useState<string | null>(null);
  const [gpsActive, setGpsActive] = useState(false);
  const [geofenceRadius] = useState(5.0); // Exact 5.0km Geofence rule

  const startWatchingLocation = () => {
    if (!navigator.geolocation) {
      setGeoLocError("Geolocation is not supported by your browser software.");
      return;
    }
    setGpsActive(true);
    setIsSimulated(false);
    setGeoLocError(null);
    setSelectedPresetId("device");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      },
      (error) => {
        console.error(error);
        setGeoLocError("GPS Signal blocked or permission denied. Reverting to manual simulation preset.");
        setGpsActive(false);
        setUserCoords({ lat: -33.9512, lng: 25.6022 });
        setSelectedPresetId("gqeberha-hq");
        setIsSimulated(true);
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  };

  const handlePresetSelect = (presetId: string) => {
    setGeoLocError(null);
    const preset = GEOLOCATION_PRESETS.find(p => p.id === presetId);
    if (preset) {
      setUserCoords({ lat: preset.lat, lng: preset.lng });
      setSelectedPresetId(presetId);
      setIsSimulated(true);
      setGpsActive(false);
    }
  };

  // Map stockists to include distance
  const stockistsWithDistance = STOCKISTS.map(s => {
    let distance: number | null = null;
    if (userCoords) {
      distance = getDistanceKM(userCoords.lat, userCoords.lng, s.lat, s.lng);
    }
    return { ...s, distance };
  });

  const eventsWithDistance = (eventsData.events || []).map(ev => {
    let distance: number | null = null;
    if (userCoords && ev.lat !== undefined && ev.lng !== undefined) {
      distance = getDistanceKM(userCoords.lat, userCoords.lng, ev.lat, ev.lng);
    }
    return { ...ev, distance };
  });

  // Filter based on tab
  const tabFilteredStockists = stockistsWithDistance.filter(s => {
    if (filter === "pe") {
      return s.province === "Eastern Cape" || s.id === "crossways-market";
    }
    if (filter === "national") {
      return s.province !== "Eastern Cape" && s.id !== "crossways-market";
    }
    return true;
  });

  const tabFilteredEvents = eventsWithDistance.filter(ev => {
    if (ev.lat === undefined || ev.lng === undefined) return false;
    // For Eastern Cape (pe) filter, only show EC events (lat > -34.5 && lat < -33 && lng > 24 && lng < 27)
    if (filter === "pe") {
      return ev.lat > -34.5 && ev.lat < -33 && ev.lng > 24 && ev.lng < 27;
    }
    if (filter === "national") {
      return !(ev.lat > -34.5 && ev.lat < -33 && ev.lng > 24 && ev.lng < 27);
    }
    return true;
  });

  // Sort by distance ascending if we have userCoords
  const sortedStockists = [...tabFilteredStockists].sort((a, b) => {
    if (a.distance !== null && b.distance !== null) {
      return a.distance - b.distance;
    }
    return 0;
  });

  // Let up to 20 stockists show within an area and change as user moves
  const displayedStockists = sortedStockists.slice(0, 20);

  // Active zone tracking
  const stockistsInGeofence = stockistsWithDistance.filter(s => s.distance !== null && s.distance <= geofenceRadius);
  const eventsInGeofence = eventsWithDistance.filter(ev => {
    if (ev.distance === null) return false;
    const isCrossways = ev.name?.toLowerCase().includes("crossways") || ev.description?.toLowerCase().includes("crossways");
    const radius = isCrossways ? 60.0 : 30.0;
    return ev.distance <= radius;
  });

  // Dynamic selected stockist resolver
  const selectedStockist = tabFilteredStockists.find(s => s.id === selectedStockistId) || tabFilteredStockists[0] || STOCKISTS[0];

  // Projection helper to convert lat/lng into percentage coordinates [0, 100] on our interactive canvas
  const getProjectedCoords = (lat: number, lng: number) => {
    // Collect coordinates of all tab-filtered items to dynamically auto-bound and scale
    const coordinates = [...tabFilteredStockists.map(s => ({ lat: s.lat, lng: s.lng }))];
    if (userCoords) {
      coordinates.push(userCoords);
    }
    tabFilteredEvents.forEach(ev => {
      if (ev.lat !== undefined && ev.lng !== undefined) {
        coordinates.push({ lat: ev.lat, lng: ev.lng });
      }
    });
    
    const lats = coordinates.map(c => c.lat);
    const lngs = coordinates.map(c => c.lng);
    
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    
    // Pad bounds so pins don't overlap container borders
    const latPadding = Math.max((maxLat - minLat) * 0.18, 0.02);
    const lngPadding = Math.max((maxLng - minLng) * 0.18, 0.02);
    
    const paddedMinLat = minLat - latPadding;
    const paddedMaxLat = maxLat + latPadding;
    const paddedMinLng = minLng - lngPadding;
    const paddedMaxLng = maxLng + lngPadding;
    
    const yRange = paddedMaxLat - paddedMinLat;
    const xRange = paddedMaxLng - paddedMinLng;
    
    // Project with correct orientation:
    // x = longitude (left to right, smaller -> larger)
    // y = latitude (top to bottom, larger -> smaller in southern hemisphere as lats are negative)
    const x = xRange ? ((lng - paddedMinLng) / xRange) * 82 + 9 : 50; 
    const y = yRange ? (1 - (lat - paddedMinLat) / yRange) * 82 + 9 : 50;
    
    return { x, y };
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Backup static dates if needed
  const UPCOMING_MARKET_DATES = [
    { date: "Sunday, June 7 2026", note: "Winter Setup" },
    { date: "Sunday, July 5 2026", note: "Apothecary Gathering" }
  ];

  return (
    <div className="space-y-10">
      {/* Top Banner introducing Local/PE focus */}
      <div className="bg-gradient-to-r from-primary/10 via-dark to-dark border border-primary/20 p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-1.5 h-1.5 bg-primary animate-ping rounded-full" />
            <span className="text-[10px] uppercase font-mono tracking-[0.2em] text-primary">Artisan HQ Dispatch</span>
          </div>
          <h3 className="text-2xl font-black italic uppercase tracking-tight text-white mb-3">
            Port Elizabeth Heritage
          </h3>
          <p className="text-xs text-white/50 leading-relaxed font-light">
            Crafted and curated right in <strong className="text-white">Port Elizabeth, Gqeberha</strong>. While we dispatch unrefined apothecary excellence nationwide, our beating heart lies in local direct-to-consumer gatherings around the Eastern Cape. Come meet the master blenders of Mr Mustard!
          </p>
        </div>
      </div>

      {/* 🎛️ MUSTARD INTEL RADAR & GEOFENCE ZONE */}
      <div className="bg-black border-2 border-[#FFDB4D] p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#FFDB4D]/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col xl:flex-row gap-6 justify-between items-stretch">
          
          <div className="space-y-4 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[9px] uppercase font-black px-2 py-0.5 bg-[#FFDB4D] text-dark flex items-center gap-1">
                <Radio className="w-3 h-3 text-dark animate-ping" /> MUSTARD RADAR SYSTEM
              </span>
              <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-white/5 text-white/60 border border-white/10">
                GEOFENCE: {geofenceRadius.toFixed(1)}KM ZONE
              </span>
              <span className={`text-[9px] uppercase font-mono px-2 py-0.5 border ${
                gpsActive ? "border-green-500/50 bg-green-500/10 text-green-400" : "border-[#FFDB4D]/50 bg-[#FFDB4D]/10 text-[#FFDB4D]"
              }`}>
                {gpsActive ? "● GPS ENGINE LIVE" : "○ MANUAL SIMULATOR OVERRIDE"}
              </span>
            </div>

            <div>
              <h3 className="text-xl font-black uppercase text-white tracking-tight flex items-center gap-2">
                Outpost Restocking Intel Tracker
              </h3>
              <p className="text-xs text-white/50 leading-relaxed font-light mt-1">
                Ambassadors and Administrators can activate the live GPS feed or trigger simulated sector overrides to check if any global outposts fall within our specialized <strong className="text-white">5.0km Restocking Geofence</strong>. Keep our partners supplied with freshly mixed apothecary formulas!
              </p>
            </div>

            {/* Simulated Coordinate displays */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 bg-white/5 border border-white/10 p-3.5">
              <div>
                <span className="text-[9px] uppercase font-mono text-white/40 block">Your Current Latitude</span>
                <span className="text-xs font-mono font-bold text-white tracking-widest leading-none">
                  {userCoords ? userCoords.lat.toFixed(6) : "Unknown"}
                </span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-mono text-white/40 block">Your Current Longitude</span>
                <span className="text-xs font-mono font-bold text-white tracking-widest leading-none">
                  {userCoords ? userCoords.lng.toFixed(6) : "Unknown"}
                </span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-mono text-white/40 block">Signal Sourcing</span>
                <span className="text-xs font-mono font-semibold text-[#FFDB4D] block uppercase">
                  {selectedPresetId === "device" ? "📡 Real Device Location" : `💻 Simulated Preset`}
                </span>
              </div>
            </div>

            {/* Error notifications */}
            {geoLocError && (
              <div className="bg-red-500/10 border border-red-500/40 p-3 flex gap-2.5 items-start">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-red-200 uppercase font-mono font-semibold leading-relaxed">
                  {geoLocError}
                </p>
              </div>
            )}
          </div>

          {/* Controls: Preset Sectors + Real GPS Trigger */}
          <div className="xl:w-96 flex flex-col justify-between border-t xl:border-t-0 xl:border-l border-white/10 pt-4 xl:pt-0 xl:pl-6 gap-4">
            <div className="space-y-2">
              <span className="text-[9px] uppercase font-black text-white/40 tracking-wider block">Shift Sector / Simulate Coordinates:</span>
              <div className="grid grid-cols-2 gap-1.5">
                {GEOLOCATION_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => handlePresetSelect(preset.id)}
                    className={`p-2 text-[9px] font-black uppercase tracking-wider text-left border transition-all ${
                      selectedPresetId === preset.id
                        ? "bg-[#FFDB4D] text-dark border-[#FFDB4D]"
                        : "bg-white/5 text-white/60 border-white/10 hover:border-white/30"
                    }`}
                    title={preset.desc}
                  >
                    {preset.id === "gqeberha-hq" ? "★ HQ Mount Croix" : preset.id === "tsitsikamma" ? "★ Storms Forest" : preset.name.split(" (")[0]}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={startWatchingLocation}
              className={`w-full py-2.5 px-4 text-[10px] uppercase font-black tracking-widest border transition-all flex items-center justify-center gap-2 ${
                gpsActive 
                  ? "bg-green-500 text-black border-green-500" 
                  : "bg-transparent text-white hover:bg-[#FFDB4D]/10 border-[#FFDB4D]/50 hover:border-[#FFDB4D]"
              }`}
            >
              <Locate className={`w-3.5 h-3.5 ${gpsActive ? "animate-pulse" : ""}`} />
              {gpsActive ? "DEVICE GPS TRACKING LIVE" : "ENGAGE DEVICE GPS FEED"}
            </button>
          </div>

        </div>

        {/* Dynamic Warning Notification if Stockist is in Geofence zone */}
        <div className="mt-5 pt-4 border-t border-white/10">
          <AnimatePresence mode="wait">
            {stockistsInGeofence.length > 0 || eventsInGeofence.length > 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-[#FFDB4D]/10 border border-[#FFDB4D] p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="flex gap-3 items-start">
                  <div className="p-1 bg-[#FFDB4D] text-dark shrink-0">
                    <Radio className="w-4 h-4 text-dark animate-pulse" />
                  </div>
                  <div>
                    <h5 className="text-xs uppercase font-black text-[#FFDB4D] tracking-wider">
                      📡 LIVE MARKETING GEOFENCE ACTIVE: {stockistsInGeofence.length} PARTNER(S) & {eventsInGeofence.length} EVENT(S) DETECTED
                    </h5>
                    <p className="text-xs text-white/70 font-light mt-0.5">
                      You are inside the active promotional geofence of{" "}
                      {stockistsInGeofence.length > 0 && (
                        <>
                          <span className="font-bold text-white">{stockistsInGeofence.length} Partner Outpost(s)</span>
                          {eventsInGeofence.length > 0 && " and "}
                        </>
                      )}
                      {eventsInGeofence.length > 0 && (
                        <span className="font-bold text-[#FF9E9E]">{eventsInGeofence.length} Live Event(s)</span>
                      )}
                      . We run a free retail advertising fence around approved locations to steer nearby customers directly to our partners and events!
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  {stockistsInGeofence.map(s => (
                    <span 
                      key={s.id} 
                      className="px-2.5 py-1 bg-black border border-[#FFDB4D] text-[#FFDB4D] text-[9px] uppercase font-mono font-bold cursor-pointer hover:bg-neutral-900 transition-colors"
                      onClick={() => setSelectedStockistId(s.id)}
                    >
                      {s.name} ({s.distance?.toFixed(2)}km)
                    </span>
                  ))}
                  {eventsInGeofence.map((ev, idx) => (
                    <span 
                      key={`ev-badge-${ev.id || idx}`} 
                      className="px-2.5 py-1 bg-black border border-red-500 text-red-400 text-[9px] uppercase font-mono font-bold cursor-pointer hover:bg-neutral-900 transition-colors"
                      onClick={() => setSelectedEventDetail(ev)}
                    >
                      EVENT: {ev.name} ({ev.distance?.toFixed(2)}km)
                    </span>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-white/2 border border-white/5 p-4 flex gap-3 items-center"
              >
                <span className="w-2 h-2 bg-white/40 rounded-full animate-pulse" />
                <p className="text-[10px] text-white/40 uppercase font-mono">
                  No registered partners or events detected within active 5.0km radius. Sector clean.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Heading */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-white/5 pb-6">
        <div>
          <h3 className="text-[10px] uppercase font-black text-primary tracking-[0.3em] mb-2 flex items-center gap-2">
            <Compass className="w-3.5 h-3.5" /> Direct Outposts & Deployments
          </h3>
          <p className="text-xs text-white/40 font-light">Locate permanent brick-and-mortar retail partners or upcoming direct market popups.</p>
        </div>

        {/* Tactical Controls & View Tabs */}
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          {/* Sector Selector */}
          <div className="bg-white/5 border border-white/10 p-1 flex items-center rounded-sm text-[9px] font-black tracking-wider uppercase w-full sm:w-auto">
            <button
              onClick={() => { setFilter("all"); setSelectedStockistId("mr-mustard-hq"); }}
              className={`flex-1 sm:flex-none px-3 py-1.5 transition-all cursor-pointer ${filter === "all" ? "bg-primary text-dark" : "text-white/40 hover:text-white"}`}
            >
              All Regions ({stockistsWithDistance.length})
            </button>
            <button
              onClick={() => { setFilter("pe"); setSelectedStockistId("mr-mustard-hq"); }}
              className={`flex-1 sm:flex-none px-3 py-1.5 transition-all cursor-pointer ${filter === "pe" ? "bg-primary text-dark" : "text-white/40 hover:text-white"}`}
            >
              Eastern Cape ({stockistsWithDistance.filter(s => s.province === "Eastern Cape").length})
            </button>
            <button
              onClick={() => { setFilter("national"); setSelectedStockistId("jbay-boardriders"); }}
              className={`flex-1 sm:flex-none px-3 py-1.5 transition-all cursor-pointer ${filter === "national" ? "bg-primary text-dark" : "text-white/40 hover:text-white"}`}
            >
              National ({stockistsWithDistance.filter(s => s.province !== "Eastern Cape").length})
            </button>
          </div>

          {/* View Toggle (Interactive Map / List) */}
          <div className="bg-white/5 border border-white/10 p-1 flex items-center rounded-sm text-[9px] font-black tracking-wider uppercase w-full sm:w-auto">
            <button
              onClick={() => setViewMode("map")}
              className={`flex-1 sm:flex-none px-3 py-1.5 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${viewMode === "map" ? "bg-[#FFDB4D] text-dark" : "text-white/40 hover:text-white"}`}
            >
              <Compass className="w-3.5 h-3.5" /> Interactive Map
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`flex-1 sm:flex-none px-3 py-1.5 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${viewMode === "list" ? "bg-[#FFDB4D] text-dark" : "text-white/40 hover:text-white"}`}
            >
              <Radio className="w-3.5 h-3.5" /> Detailed List
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={viewMode + "-" + filter}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          {viewMode === "map" ? (
            /* ========================================================== */
            /* 🗺️ INTERACTIVE RADAR & COORDINATE GIS MAP                  */
            /* ========================================================== */
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                {/* Visual SVG Map (7 columns) */}
                <div className="md:col-span-7 bg-[#0d0d0f] border border-white/10 p-4 relative overflow-hidden flex flex-col justify-between rounded-sm min-h-[350px] md:min-h-[460px] select-none">
                  {/* Subtle Radar Scan Overlay */}
                  <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[radial-gradient(circle_at_center,_white_0%,_transparent_70%)]" />
                  
                  {/* Radar grid markings */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-full h-[1px] bg-white/5 absolute top-1/2 left-0" />
                    <div className="h-full w-[1px] bg-white/5 absolute left-1/2 top-0" />
                    {/* Concentric rings */}
                    <div className="w-[80%] h-[80%] border border-white/3 rounded-full absolute animate-pulse" style={{ animationDuration: "6s" }} />
                    <div className="w-[50%] h-[50%] border border-dashed border-white/5 rounded-full absolute" />
                    <div className="w-[20%] h-[20%] border border-white/5 rounded-full absolute" />
                  </div>

                  {/* Corner Coordinates & System labels */}
                  <div className="absolute top-2 left-2 text-[7px] font-mono text-white/30 tracking-widest uppercase">
                    SYS: GEOFENCE COMPLIANT // PE FOCUS
                  </div>
                  <div className="absolute top-2 right-2 text-[7px] font-mono text-white/30 tracking-widest">
                    RANGE: SECTOR EASTERN CAPE
                  </div>
                  <div className="absolute bottom-2 left-2 text-[7px] font-mono text-white/30 tracking-widest uppercase">
                    RESOLVING {tabFilteredStockists.length} OUTPOSTS
                  </div>
                  <div className="absolute bottom-2 right-2 text-[7px] font-mono text-white/30 tracking-widest uppercase">
                    SCALE: DYNAMIC AUTOBOUNDS
                  </div>

                  {/* SVG Workspace for Connecting Lines */}
                  {userCoords && (
                    <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
                      {tabFilteredStockists.map((stockist) => {
                        const userPt = getProjectedCoords(userCoords.lat, userCoords.lng);
                        const stockistPt = getProjectedCoords(stockist.lat, stockist.lng);
                        const isSelected = stockist.id === selectedStockistId;
                        const isInRange = stockist.distance !== null && stockist.distance <= geofenceRadius;
                        
                        return (
                          <g key={`line-${stockist.id}`}>
                            <line
                              x1={`${userPt.x}%`}
                              y1={`${userPt.y}%`}
                              x2={`${stockistPt.x}%`}
                              y2={`${stockistPt.y}%`}
                              stroke={isSelected ? "#FFDB4D" : isInRange ? "#A3E635" : "rgba(255,255,255,0.1)"}
                              strokeWidth={isSelected ? "1.5" : "1"}
                              strokeDasharray={isSelected ? "2 2" : "3 3"}
                              className={isSelected ? "animate-pulse" : ""}
                            />
                          </g>
                        );
                      })}

                      {tabFilteredEvents.map((ev, idx) => {
                        const userPt = getProjectedCoords(userCoords.lat, userCoords.lng);
                        const evPt = getProjectedCoords(ev.lat, ev.lng);
                        const isSelected = selectedEventDetail?.id === ev.id;
                        const isCrossways = ev.name?.toLowerCase().includes("crossways") || ev.description?.toLowerCase().includes("crossways");
                        const radius = isCrossways ? 60.0 : 30.0;
                        const isInRange = ev.distance !== null && ev.distance <= radius;

                        return (
                          <g key={`event-line-${ev.id || idx}`}>
                            <line
                              x1={`${userPt.x}%`}
                              y1={`${userPt.y}%`}
                              x2={`${evPt.x}%`}
                              y2={`${evPt.y}%`}
                              stroke={isSelected ? "#EF4444" : isInRange ? "#F87171" : "rgba(239,68,68,0.1)"}
                              strokeWidth={isSelected ? "1.5" : "1"}
                              strokeDasharray={isSelected ? "1 1" : "2 2"}
                              className={isSelected ? "animate-pulse" : ""}
                            />
                          </g>
                        );
                      })}
                    </svg>
                  )}

                  {/* Nodes Overlaid on Top */}
                  <div className="absolute inset-0 z-20">
                    {/* User Location Node */}
                    {userCoords && (() => {
                      const userPt = getProjectedCoords(userCoords.lat, userCoords.lng);
                      return (
                        <div
                          style={{ left: `${userPt.x}%`, top: `${userPt.y}%` }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer"
                          title="Simulated Location"
                        >
                          <div className="w-4 h-4 rounded-full bg-green-500/20 border border-green-400 flex items-center justify-center relative">
                            <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-ping absolute" />
                            <span className="w-1.5 h-1.5 bg-green-400 rounded-full relative z-10" />
                          </div>
                          <span className="mt-1 px-1.5 py-0.5 bg-black border border-green-500/30 text-green-400 text-[6.5px] font-mono uppercase tracking-widest whitespace-nowrap leading-none">
                            YOU (SIM)
                          </span>
                        </div>
                      );
                    })()}

                    {/* Stockist Nodes */}
                    {tabFilteredStockists.map((stockist) => {
                      const pt = getProjectedCoords(stockist.lat, stockist.lng);
                      const isSelected = stockist.id === selectedStockistId;
                      const isInRange = stockist.distance !== null && stockist.distance <= geofenceRadius;
                      
                      return (
                        <div
                          key={`node-${stockist.id}`}
                          style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                          onClick={() => setSelectedStockistId(stockist.id)}
                          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group animate-fade-in"
                        >
                          <div 
                            className={`w-5 h-5 rounded-sm flex items-center justify-center transition-all ${
                              isSelected 
                                ? "bg-primary text-dark border-2 border-primary scale-110 shadow-gold" 
                                : isInRange 
                                  ? "bg-green-500/10 text-green-400 border border-green-400" 
                                  : "bg-black text-white/50 border border-white/20 hover:border-primary hover:text-white"
                            }`}
                          >
                            <MapPin className="w-2.5 h-2.5" />
                          </div>
                          <span className={`mt-1 px-1 py-0.5 text-[6.5px] uppercase font-bold tracking-wider leading-none transition-all border whitespace-nowrap ${
                            isSelected 
                              ? "bg-primary text-dark border-primary font-black animate-pulse" 
                              : "bg-black/95 text-white/70 border-white/10 group-hover:text-primary group-hover:border-primary/50"
                          }`}>
                            {stockist.name.split(" ")[0]}
                          </span>
                        </div>
                      );
                    })}

                    {/* Event Nodes */}
                    {tabFilteredEvents.map((ev, idx) => {
                      const pt = getProjectedCoords(ev.lat, ev.lng);
                      const isSelected = selectedEventDetail?.id === ev.id;
                      const isCrossways = ev.name?.toLowerCase().includes("crossways") || ev.description?.toLowerCase().includes("crossways");
                      const radius = isCrossways ? 60.0 : 30.0;
                      const isInRange = ev.distance !== null && ev.distance <= radius;

                      return (
                        <div
                          key={`event-node-${ev.id || idx}`}
                          style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                          onClick={() => setSelectedEventDetail(ev)}
                          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group z-30"
                        >
                          <div
                            className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                              isSelected
                                ? "bg-red-500 text-white border-2 border-red-400 scale-110 shadow-[0_0_10px_rgba(239,68,68,0.5)]"
                                : isInRange
                                  ? "bg-red-500/25 text-red-400 border border-red-400"
                                  : "bg-black text-red-400/70 border border-red-500/20 hover:border-red-500 hover:text-red-400"
                            }`}
                          >
                            <span className="w-1.5 h-1.5 bg-red-400 rounded-full animate-ping absolute" />
                            <Calendar className="w-2.5 h-2.5 relative z-10" />
                          </div>
                          <span className={`mt-1 px-1 py-0.5 text-[6.5px] uppercase font-bold tracking-wider leading-none transition-all border whitespace-nowrap ${
                            isSelected
                              ? "bg-red-500 text-white border-red-400 font-black"
                              : "bg-black/95 text-red-350 border-red-500/10 group-hover:text-red-400 group-hover:border-red-500/40"
                          }`}>
                            EVENT: {ev.name.split(" ")[0]}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Outpost details column (5 columns) */}
                <div className="md:col-span-5 bg-white/2 border border-white/5 p-6 flex flex-col justify-between rounded-sm min-h-[350px] md:min-h-[460px]">
                  {selectedStockist ? (
                    <div className="flex flex-col h-full justify-between">
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[8px] uppercase font-black px-2 py-0.5 bg-primary/10 text-[#FFDB4D] border border-[#FFDB4D]/30">
                            {selectedStockist.type}
                          </span>
                          
                          {selectedStockist.distance !== null && selectedStockist.distance <= geofenceRadius && (
                            <span className="text-[8px] uppercase font-black px-2 py-0.5 bg-green-500/20 text-green-400 border border-green-500/40 animate-pulse flex items-center gap-1">
                              <Radio className="w-2.5 h-2.5" /> IN GEOFENCE
                            </span>
                          )}
                        </div>

                        <div>
                          <h4 className="text-xl font-black uppercase tracking-tight text-white leading-tight">
                            {selectedStockist.name}
                          </h4>
                          <p className="text-[10px] uppercase text-white/30 tracking-widest mt-0.5">
                            {selectedStockist.city}, {selectedStockist.province}
                          </p>
                        </div>

                        {selectedStockist.distance !== null && (
                          <div className="text-xs font-mono font-bold text-[#FFDB4D] py-1 border-b border-white/5 flex items-center gap-1.5">
                            <Compass className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "10s" }} />
                            {selectedStockist.distance < 1 
                              ? `Proximity: ${(selectedStockist.distance * 1000).toFixed(0)}m away` 
                              : `Proximity: ${selectedStockist.distance.toFixed(2)}km away`
                            }
                          </div>
                        )}

                        <p className="text-xs text-white/60 font-light leading-relaxed">
                          {selectedStockist.description}
                        </p>

                        <div className="space-y-2 border-t border-white/5 pt-4">
                          <p className="text-xs text-white/80 font-semibold flex items-start gap-2">
                            <MapPin className="w-3.5 h-3.5 text-white/30 mt-0.5 shrink-0" />
                            <span>{selectedStockist.location}</span>
                          </p>
                          {selectedStockist.phone && (
                            <p className="text-[10px] text-white/50 flex items-center gap-2">
                              <Phone className="w-3.5 h-3.5 text-white/30 shrink-0" />
                              <span>{selectedStockist.phone}</span>
                            </p>
                          )}
                          {selectedStockist.hours && (
                            <p className="text-[10px] text-white/50 flex items-center gap-2">
                              <Clock className="w-3.5 h-3.5 text-white/30 shrink-0" />
                              <span className="uppercase">Open: {selectedStockist.hours}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2 border-t border-white/5 pt-4 mt-6">
                        {/* If HQ, show specific local Pickup direct notice */}
                        {selectedStockist.id === "mr-mustard-hq" && (
                          <div className="p-2.5 border border-primary/20 bg-primary/5 rounded-sm text-[10px] text-white/70 font-light leading-relaxed mb-3">
                            <span className="font-extrabold text-primary block uppercase tracking-wider text-[8px] mb-0.5">Skip Delivery Costs!</span>
                            Order unrefined apothecary in the shop & choose <strong className="text-white">HQ Collection</strong>. Ready for same-day localized pickup!
                          </div>
                        )}

                        <div className="flex gap-2">
                          {selectedStockist.website && (
                            <a 
                              href={selectedStockist.website} 
                              target="_blank" 
                              rel="noreferrer"
                              className="flex-1 text-center py-2 bg-primary/10 hover:bg-primary/20 hover:text-white border border-primary/20 text-primary text-[9px] font-black uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5"
                            >
                              Outpost Site <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          <button 
                            onClick={() => {
                              window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${selectedStockist.name} ${selectedStockist.location} ${selectedStockist.city}`)}`);
                            }}
                            className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 text-[9px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            Launch GPS <Navigation className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center p-4">
                      <Compass className="w-8 h-8 text-white/20 animate-spin mb-3" style={{ animationDuration: "15s" }} />
                      <p className="text-xs text-white/40 uppercase font-mono">Select a map node to display apothecary dispatch details.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* ========================================================== */
            /* 📋 DETAILED LIST VIEW                                      */
            /* ========================================================== */
            <div className="lg:col-span-8 space-y-4 max-h-[1400px] overflow-y-auto no-scrollbar">
              {tabFilteredStockists.length > 0 ? (
                tabFilteredStockists.map((stockist) => {
                  const isInGeofence = stockist.distance !== null && stockist.distance <= geofenceRadius;
                  return (
                    <motion.div 
                      key={stockist.id}
                      layout
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className={`group bg-white/2 border ${
                        isInGeofence 
                          ? "border-[#FFDB4D] bg-gradient-to-br from-[#FFDB4D]/10 to-[#FFDB4D]/2" 
                          : "border-white/5"
                      } p-6 md:p-8 hover:border-[#FFDB4D]/40 transition-all relative overflow-hidden flex flex-col justify-between`}
                    >
                      <div className="absolute top-0 right-0 p-6 opacity-3 group-hover:opacity-10 transition-opacity pointer-events-none">
                        <Navigation className="w-12 h-12 text-[#FFDB4D]/20 animate-pulse" />
                      </div>

                      <div>
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <div className="flex flex-wrap gap-2 items-center mb-1.5">
                              <span className="text-[8px] uppercase font-black px-2 py-0.5 bg-primary/10 text-[#FFDB4D] border border-[#FFDB4D]/30">
                                {stockist.type}
                              </span>
                              
                              {isInGeofence && (
                                <span className="text-[8px] uppercase font-black px-2 py-0.5 bg-red-500/25 text-red-400 border border-red-500/50 animate-pulse flex items-center gap-1">
                                  <Radio className="w-2.5 h-2.5 animate-ping" /> Restock Zone
                                </span>
                              )}
                            </div>
                            
                            <h4 className="text-xl md:text-2xl font-black uppercase text-white group-hover:text-[#FFDB4D] transition-colors leading-tight">
                              {stockist.name}
                            </h4>

                            {stockist.distance !== null && (
                              <div className="text-[10px] font-mono font-bold text-[#FFDB4D] mt-1.5 flex items-center gap-1.5">
                                <Compass className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "12s" }} />
                                PROXIMITY: {stockist.distance < 1 ? `${(stockist.distance * 1000).toFixed(0)}m` : `${stockist.distance.toFixed(2)}km`} away
                              </div>
                            )}
                          </div>
                        </div>

                        {stockist.description && (
                          <p className="text-xs text-white/50 font-light leading-relaxed mb-6 mt-1.5">
                            {stockist.description}
                          </p>
                        )}

                        <div className="space-y-3 mb-6 border-t border-white/5 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="flex gap-2.5 items-start">
                            <MapPin className="w-4 h-4 text-white/25 mt-0.5 shrink-0" />
                            <div>
                              <p className="text-xs text-white/70 font-medium">{stockist.location}</p>
                              <p className="text-[9px] text-white/30 uppercase">{stockist.city}, {stockist.province}</p>
                            </div>
                          </div>

                          <div className="space-y-2 shrink-0">
                            {stockist.phone && (
                              <div className="flex gap-2.5 items-center">
                                <Phone className="w-3.5 h-3.5 text-white/25 shrink-0" />
                                <p className="text-[10px] text-white/50">{stockist.phone}</p>
                              </div>
                            )}

                            {stockist.hours && (
                              <div className="flex gap-2.5 items-center">
                                <Clock className="w-3.5 h-3.5 text-white/25 shrink-0" />
                                <p className="text-[10px] text-white/50 uppercase">Open: {stockist.hours}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-3 border-t border-white/5 pt-4 mt-auto">
                        {stockist.website && (
                          <a 
                            href={stockist.website} 
                            target="_blank" 
                            rel="noreferrer"
                            className="flex items-center gap-1.5 text-[9px] font-black uppercase text-primary hover:text-white transition-colors"
                          >
                            Intel Site <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <button 
                          onClick={() => {
                            window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${stockist.name} ${stockist.location} ${stockist.city}`)}`);
                          }}
                          className="flex items-center gap-1.5 text-[9px] font-black uppercase text-white/30 hover:text-white transition-colors ml-auto cursor-pointer"
                        >
                          Launch GPS <Navigation className="w-3 h-3" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <div className="text-center py-12 bg-white/2 border border-white/5 text-white/30 font-mono text-xs uppercase rounded-sm">
                  <Compass className="w-8 h-8 mx-auto text-white/10 animate-spin mb-3" />
                  No stockists mapped within the active filter parameters.
                </div>
              )}
            </div>
          )}

          {/* Calendar Widget of upcoming dates */}
          <div className="lg:col-span-4 bg-dark/60 border border-white/10 p-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#FFDB4D] animate-pulse" />
                  <span className="text-[10px] uppercase font-black text-white/80 tracking-widest">Live Event Sweep</span>
                </div>
                <button 
                  onClick={fetchEvents}
                  disabled={eventsData.loading}
                  className="text-white/40 hover:text-[#FFDB4D] transition-colors disabled:opacity-30"
                  title="Tactical scan"
                >
                  <RefreshCcw className={`w-3.5 h-3.5 ${eventsData.loading ? "animate-spin text-[#FFDB4D]" : ""}`} />
                </button>
              </div>

              {eventsData.loading ? (
                <div className="py-8 text-center space-y-3">
                  <RefreshCcw className="w-6 h-6 text-[#FFDB4D] animate-spin mx-auto" />
                  <p className="text-[10px] text-white/50 uppercase font-mono tracking-widest">Sweeping mrmustard.co.za...</p>
                </div>
              ) : eventsData.events.length > 0 ? (
                <div className="space-y-2.5 max-h-[300px] overflow-y-auto no-scrollbar">
                  {eventsData.events.map((deploy, index) => (
                    <div 
                      key={index}
                      onClick={() => setSelectedEventDetail(deploy)}
                      className="p-3 bg-white/2 hover:bg-white/5 border border-white/5 hover:border-[#FFDB4D]/25 transition-all rounded-sm cursor-pointer flex justify-between items-center text-xs group/item"
                    >
                      <div className="flex-1 min-w-0 pr-2">
                        <p className="font-semibold text-white/90 truncate group-hover/item:text-primary transition-colors">{deploy.name || "Live Market Outlet"}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-[9px] text-white/45">{deploy.date || "Upcoming Date"}</span>
                          {deploy.source && (
                            <span className="text-[8px] text-primary bg-primary/5 border border-primary/20 px-1 rounded-[2px]">{deploy.source}</span>
                          )}
                        </div>
                      </div>
                      <span className="text-[8px] shrink-0 bg-primary/10 text-primary border border-[#FFDB4D]/25 px-2 py-0.5 uppercase tracking-wider group-hover/item:bg-[#FFDB4D] group-hover/item:text-dark transition-all">View</span>
                    </div>
                  ))}

                  {isPrivileged && (
                    <button
                      onClick={() => setShowCreateEventModal(true)}
                      className="w-full flex items-center justify-center gap-2 text-center py-2.5 border border-dashed border-primary/30 hover:border-[#FFDB4D] text-primary hover:text-white transition-all text-[9.5px] font-black uppercase tracking-widest mt-2"
                    >
                      <Plus className="w-3.5 h-3.5" /> Deploy Custom Event
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="border border-orange-500/20 bg-orange-500/5 p-4 rounded-sm flex gap-3 items-start">
                    <AlertTriangle className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h5 className="text-[10px] font-black uppercase text-orange-400">No events at present</h5>
                      <p className="text-[10px] text-white/60 leading-relaxed font-light">
                        {eventsData.message}
                      </p>
                    </div>
                  </div>

                  {/* Frequency intel */}
                  <div className="text-[9px] text-white/30 font-light flex items-center gap-2 border-t border-white/5 pt-3">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#FFDB4D]" />
                    <span>Last tactical check: {eventsData.lastChecked || "Just now"}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/5 space-y-2 mt-4">
              <a 
                href="https://mrmustard.co.za/events/" 
                target="_blank" 
                rel="noreferrer"
                className="w-full flex items-center justify-center gap-2 text-center py-2.5 bg-primary/10 text-primary hover:bg-primary hover:text-dark transition-all border border-primary/20 text-[9px] font-black uppercase tracking-widest"
              >
                Visit Events Page <ExternalLink className="w-3 h-3" />
              </a>
              <p className="text-[8px] text-white/30 text-center uppercase font-mono tracking-wider">Sweep frequency: 48-hour cycle</p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Event Details Overlay Modal */}
      <AnimatePresence>
        {selectedEventDetail && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setSelectedEventDetail(null)}
              className="absolute inset-0 bg-dark/95 backdrop-blur-md animate-none" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-lg bg-muted border border-white/10 p-10 relative z-10"
            >
              <button 
                onClick={() => setSelectedEventDetail(null)}
                className="absolute top-6 right-6 text-white/20 hover:text-white transition-colors"
                id="close-detail-modal-btn"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex gap-2 items-center mb-4">
                <span className="text-[8px] px-2 py-1 bg-primary/10 text-primary border border-primary/25 uppercase font-black tracking-widest">
                  {selectedEventDetail.source || "Active Deployment"}
                </span>
                <span className="text-[10px] text-white/30 font-mono uppercase tracking-tighter">
                  Verified Outpost
                </span>
              </div>

              <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-4 text-white">
                {selectedEventDetail.name}
              </h3>

              <div className="flex gap-3 items-center text-xs text-primary mb-6 border-b border-white/5 pb-4">
                <Calendar className="w-4 h-4 text-primary shrink-0" />
                <span className="font-bold uppercase tracking-wide">{selectedEventDetail.date}</span>
              </div>

              <div className="space-y-4 text-sm text-white/60 font-light leading-relaxed mb-8">
                <p>{selectedEventDetail.description || "No content details provided for this sector."}</p>
              </div>

              <div className="flex gap-4">
                {selectedEventDetail.link && (
                  <a 
                    href={selectedEventDetail.link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 text-center py-4 bg-primary text-dark font-black uppercase text-[10px] tracking-widest hover:bg-white transition-all shadow-gold"
                  >
                    View Intel Source <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button 
                  onClick={() => setSelectedEventDetail(null)}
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
        {showCreateEventModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateEventModal(false)}
              className="absolute inset-0 bg-dark/95 backdrop-blur-md animate-none" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-lg bg-muted border border-white/10 p-10 relative z-10"
            >
              <button 
                onClick={() => setShowCreateEventModal(false)}
                className="absolute top-6 right-6 text-white/20 hover:text-white transition-colors"
                id="close-create-modal-btn"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-2">Deploy Tactical Event</h3>
              <p className="text-[10px] uppercase font-black text-primary tracking-widest mb-8">Role: {user?.role || "Operative"}</p>

              <form onSubmit={handleCreateEventSubmit} className="space-y-5">
                {createError && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-sm">
                    {createError}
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
                  disabled={createLoading}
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
