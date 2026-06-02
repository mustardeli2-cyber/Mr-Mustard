import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Mail, 
  Send, 
  Plus, 
  Check, 
  Clock, 
  Search, 
  Edit, 
  RefreshCcw, 
  AlertTriangle, 
  UserCheck, 
  UserMinus, 
  FileText, 
  AlertCircle, 
  Trash2, 
  Sparkles, 
  ExternalLink, 
  RotateCcw,
  Sliders,
  ChevronRight,
  Target
} from "lucide-react";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

// Definition of Lead
interface OutreachLead {
  id: string;
  businessName: string;
  contactName: string;
  email: string;
  area: string;
  status: "pending" | "sent" | "followup" | "interested" | "declined" | "partnered";
  notes?: string;
  firstSentAt?: string;
  lastSentAt?: string;
}

// Definition of Email Template
interface EmailTemplate {
  id: string;
  name: string;
  description: string;
  subject: string;
  body: string;
}

// Pre-seeded high fidelity leads tailored to premium areas in SA
const INITIAL_LEADS: OutreachLead[] = [
  {
    id: "lead-slick-trim",
    businessName: "Slick & Trim Parlor",
    contactName: "Mark Harrison",
    email: "mustardeli2+slick@gmail.com", // seeded user-testable emails
    area: "Kloof Street, Cape Town",
    status: "pending",
    notes: "High-end grooming lounge with vintage leather seats and artisan beer on tap."
  },
  {
    id: "lead-heritage-stellenbosch",
    businessName: "The Heritage Concept Store",
    contactName: "Jacques du Plessis",
    email: "mustardeli2+heritage@gmail.com",
    area: "Dorps Street, Stellenbosch",
    status: "pending",
    notes: "Curated menswear and luxury grooming apothecary in a historic cape dutch building."
  },
  {
    id: "lead-rosebank-artisans",
    businessName: "Rosebank Artisan Barbers",
    contactName: "Julian Vance",
    email: "mustardeli2+rosebank@gmail.com",
    area: "Rosebank Precinct, Johannesburg",
    status: "pending",
    notes: "Urban elite hub. Known for classic straight razor shaves and premium beard styling."
  },
  {
    id: "lead-umhlanga-collective",
    businessName: "Umhlanga Gentleman's Collective",
    contactName: "Ravi Naidoo",
    email: "mustardeli2+durban@gmail.com",
    area: "Chartwell Drive, Umhlanga",
    status: "pending",
    notes: "Boutique studio catering to modern corporate executives on the Durban coast."
  },
  {
    id: "lead-knysna-apothecary",
    businessName: "Knysna Waterfront Apothecary",
    contactName: "Sarah Jennings",
    email: "mustardeli2+knysna@gmail.com",
    area: "Thesen Islands, Knysna",
    status: "pending",
    notes: "Eco-luxury organic skin and hair outlet seeking raw unrefined craft products."
  },
  {
    id: "lead-beard-smith-pe",
    businessName: "The Beard Smith Parlor",
    contactName: "Gary Smith",
    email: "mustardeli2+smith@gmail.com",
    area: "Richmond Hill, Gqeberha",
    status: "pending",
    notes: "Trendy industrial vintage barber setup in PE's premium craft hub."
  },
  {
    id: "lead-greyton-boutique",
    businessName: "The Greyton Grooming Vault",
    contactName: "Arno Smuts",
    email: "mustardeli2+greyton@gmail.com",
    area: "Main Road, Greyton",
    status: "pending",
    notes: "Quaint rural outlet hosting country weekenders seeking luxury beard treatments."
  }
];

// Pre-approved unrefined outreach templates
const TEMPLATES: EmailTemplate[] = [
  {
    id: "introduction",
    name: "Standard Introduction (High Response)",
    description: "Introduces MR MUSTARD's unrefined apothecary ethos, unpolished sandalwood formulas, and boutique packaging.",
    subject: "Artisan Partnership Inquiry: MR MUSTARD Apothecary for {businessName}",
    body: `Hi {contactName},

I hope you're keeping your blades sharp. 

I came across <strong>{businessName}</strong> while mapping out premium grooming environments in {area} that prioritize authentic craftsmanship. 

We blend <strong>MR MUSTARD</strong>—a range of unrefined, triple-filtered beard apothecary products. Unlike factory-made grooming lines, our formulas are built on absolute purity, custom natural botanical blends, and our signature raw Sandalwood/Bourbon profiles. 

Our products are designed specifically for upscale spaces that don't just shave beard-growers, but groom a lifestyle. We supply specialized counter testers, custom diagnostics kits, and a complete display shelf setup for partner stockists.

I'd love to drop some sample batches of our flagship conditioning oils and unpolished wax finishes to {businessName} to test on your own clients. 

Would you be open to an introduction package this month?

Regards,
<strong>Mr Mustard Sales Team</strong>
<em>Unrefined Grooming Co.</em>
<a href="https://mrmustard.co.za" style="color: #cda85c; font-weight: bold; text-decoration: none;">mrmustard.co.za</a>`
  },
  {
    id: "craft-appeal",
    name: "Traditional Barber Focus",
    description: "Geared towards traditional hot-towel grooming lounges. Features specialized back-bar usage.",
    subject: "{contactName}, elevate your back-bar service at {businessName} with MR MUSTARD",
    body: `Hi {contactName},

As a premium parlor in {area}, you know that the final hot-towel treatment and beard finish is where a master barber earns absolute respect. 

I'm getting in touch to bring <strong>MR MUSTARD unrefined beard elixirs</strong> into the master chairs of <strong>{businessName}</strong>. 

We develop professional-grade solutions, including our unrefined organic apricot kernel conditioning oils and clay sculpt finishes. We blend our batches in small quantities at our Mount Croix lab to safeguard uncompromised bio-activity of nutrients.

<strong>Why partners choose us:</strong>
1. <strong>Exclusive Terroir</strong>: Only distributed to certified master barbershops and artisan concept outposts (absolutely no corporate supermarkets).
2. <strong>Diagnostic Booth Kits</strong>: Provides digital and physical skin-type tools to recommend tailored oils for your clients.
3. <strong>Healthy Margins</strong>: Simple, straightforward wholesale partner pricing structures.

Let's organize a trial kit of our unpolished apothecary oils for your primary barber station. Where should we address the delivery?

Best regards,
<strong>Mr Mustard Apothecary Hub</strong>
<a href="https://mrmustard.co.za" style="color: #cda85c; font-weight: bold; text-decoration: none;">mrmustard.co.za</a>`
  },
  {
    id: "followup_1",
    name: "Quick Outreach Follow-up (5 Days Later)",
    description: "A professional check-in designed to revive initial conversations.",
    subject: "Quick follow up regarding MR MUSTARD samples for {businessName}",
    body: `Hi {contactName},

I wanted to quickly follow up on our previous note about dispatching a few complimentary unrefined oil testing batches to <strong>{businessName}</strong> in {area}. 

We've recently finalized our new seasonal batch releases at our central lab, and have allotted five exclusive tester spots for boutique outposts in your province. 

Let me know if we can send your testing pack to mark your calendar, or if you'd like a quick product layout file to check first.

Wishing you a successful week,
<strong>Mr Mustard Guild</strong>
<a href="https://mrmustard.co.za" style="color: #cda85c; font-weight: bold; text-decoration: none;">mrmustard.co.za</a>`
  }
];

export default function StockistOutreach() {
  // Authorization status
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // Campaign State
  const [leads, setLeads] = useState<OutreachLead[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate>(TEMPLATES[0]);
  
  // Daily Tracking State
  const [sentToday, setSentToday] = useState(0);

  // Modal / Preview States
  const [previewLead, setPreviewLead] = useState<OutreachLead | null>(null);
  const [customSubject, setCustomSubject] = useState("");
  const [customBody, setCustomBody] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState<string | null>(null);

  // New Lead addition form
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newLeadName, setNewLeadName] = useState("");
  const [newLeadContact, setNewLeadContact] = useState("");
  const [newLeadEmail, setNewLeadEmail] = useState("");
  const [newLeadArea, setNewLeadArea] = useState("");
  const [newLeadNotes, setNewLeadNotes] = useState("");

  // Load outreach state from Firestore on component load
  useEffect(() => {
    async function loadCampaign() {
      try {
        const campaignDocRef = doc(db, "system", "outreach_campaign_state");
        const docSnap = await getDoc(campaignDocRef);
        
        let loadedLeads = INITIAL_LEADS;
        let todayCount = 0;
        const todayDateStr = new Date().toDateString();

        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.leads && data.leads.length > 0) {
            loadedLeads = data.leads;
          }
          if (data.lastResetDate === todayDateStr) {
            todayCount = data.sentTodayCount || 0;
          } else {
            // New day resets local daily counter, but database will sync on first action
            todayCount = 0;
          }
        } else {
          // Store initial state to avoid empty document warnings
          await setDoc(campaignDocRef, {
            leads: INITIAL_LEADS,
            lastResetDate: todayDateStr,
            sentTodayCount: 0,
            updatedAt: new Date().toISOString()
          });
        }

        setLeads(loadedLeads);
        setSentToday(todayCount);
      } catch (err) {
        console.warn("[Outreach Load] Loading campaign state failed; using localStorage fallback.", err);
        // Fallback to local storage for robust offline support
        const localCampaign = localStorage.getItem("outreach_campaign_local");
        if (localCampaign) {
          try {
            const parsed = JSON.parse(localCampaign);
            setLeads(parsed.leads || INITIAL_LEADS);
            if (parsed.lastResetDate === new Date().toDateString()) {
              setSentToday(parsed.sentToday || 0);
            }
          } catch (_) {
            setLeads(INITIAL_LEADS);
          }
        } else {
          setLeads(INITIAL_LEADS);
        }
      }
    }

    loadCampaign();
  }, []);

  // Update dynamic campaign state in Firestore and cache in LocalStorage
  const syncCampaignState = async (updatedLeads: OutreachLead[], newSentToday?: number) => {
    const finalSentToday = newSentToday !== undefined ? newSentToday : sentToday;
    const todayDateStr = new Date().toDateString();
    
    // Always persist locally
    localStorage.setItem("outreach_campaign_local", JSON.stringify({
      leads: updatedLeads,
      sentToday: finalSentToday,
      lastResetDate: todayDateStr
    }));

    try {
      const campaignDocRef = doc(db, "system", "outreach_campaign_state");
      await setDoc(campaignDocRef, {
        leads: updatedLeads,
        lastResetDate: todayDateStr,
        sentTodayCount: finalSentToday,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.warn("[Outreach Sync] Firestore update deferred due to offline status:", err);
    }
  };

  // Google OAuth flow specific for workspace Gmail sending
  const handleConnectGmail = async () => {
    setIsAuthLoading(true);
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      // Add Gmail Send Scope explicitly
      provider.addScope("https://www.googleapis.com/auth/gmail.send");
      
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      
      if (credential?.accessToken) {
        setAccessToken(credential.accessToken);
        setSendSuccess("Successfully connected your Google Workspace Gmail identity.");
        setTimeout(() => setSendSuccess(null), 4000);
      } else {
        throw new Error("Unable to extract valid OAuth Access Token from Google.");
      }
    } catch (err: any) {
      console.error("[Workspace Auth Failure]", err);
      setAuthError(err?.message || "Failed to establish a secure correlation. Verify that your browser permits pop-ups.");
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleDisconnectGmail = () => {
    setAccessToken(null);
    setAuthError(null);
  };

  // Replace variables inside the email body template
  const parseTemplate = (text: string, lead: OutreachLead) => {
    return text
      .replace(/{businessName}/g, lead.businessName)
      .replace(/{contactName}/g, lead.contactName)
      .replace(/{area}/g, lead.area);
  };

  // Open email review modal
  const openEmailPreview = (lead: OutreachLead) => {
    setPreviewLead(lead);
    setCustomSubject(parseTemplate(selectedTemplate.subject, lead));
    setCustomBody(parseTemplate(selectedTemplate.body, lead));
  };

  // Helper utility for base64url encoding
  const encodeBase64Url = (str: string) => {
    return btoa(unescape(encodeURIComponent(str)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  };

  // Real Email Dispatch through Gmail API REST endpoint
  const sendOutreachGmail = async () => {
    if (!previewLead || !accessToken) return;

    // Daily Limit verification
    if (sentToday >= 5) {
      const confirmProceed = window.confirm(
        "Broadside Warning: You have hit the pre-approved daily intake guideline of 5 outreach dispatches today. This prevents excessive solicitation filters in your domain. Do you wish to override this safeguard?"
      );
      if (!confirmProceed) return;
    }

    // Safety Prompt Confirmation to fulfill custom updates on behalf of the user
    const finalConfirm = window.confirm(
      `Deliver unrefined wholesale partnership pitch outbound directly to "${previewLead.contactName}" at ${previewLead.email}?`
    );
    if (!finalConfirm) return;

    setIsSending(true);
    setSendSuccess(null);
    setAuthError(null);

    try {
      // 1. Core RFC 2822 formatting
      const rfcEmailMessage = [
        `To: ${previewLead.email}`,
        `Subject: ${customSubject}`,
        "Content-Type: text/html; charset=utf-8",
        "MIME-Version: 1.0",
        "",
        customBody
      ].join("\r\n");

      // 2. Base64url encoding safely
      const encodedRaw = encodeBase64Url(rfcEmailMessage);

      // 3. Dispatch to Google API endpoints
      const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          raw: encodedRaw
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData?.error?.message || "Failed to push message payload through Google servers.");
      }

      // Email dispatch successful! Log and update lead state
      const updatedLeads = leads.map(l => {
        if (l.id === previewLead.id) {
          const newStatus = l.status === "pending" ? "sent" : "followup";
          return {
            ...l,
            status: newStatus as any,
            firstSentAt: l.firstSentAt || new Date().toISOString(),
            lastSentAt: new Date().toISOString(),
            notes: (l.notes || "") + `\n[System Alert] Outbound Pitch sent via Connected Gmail on ${new Date().toLocaleDateString()}.`
          };
        }
        return l;
      });

      const nextTodayCount = sentToday + 1;
      setLeads(updatedLeads);
      setSentToday(nextTodayCount);
      await syncCampaignState(updatedLeads, nextTodayCount);

      setSendSuccess(`Outbound proposal safely delivered to ${previewLead.businessName}.`);
      setPreviewLead(null);
    } catch (err: any) {
      console.error("[Email Dispatch Crash]", err);
      // Access token expiry handler
      if (err.message?.includes("invalid_credentials") || err.message?.includes("401")) {
        setAuthError("Your Workspace accessToken appears expired. Renew credentials below.");
        setAccessToken(null);
      } else {
        setAuthError(`Failed dispatching email: ${err.message}`);
      }
    } finally {
      setIsSending(false);
    }
  };

  // Local fallback simulation sending (offline flow / showcase sandbox)
  const simulateLocalSend = () => {
    if (!previewLead) return;

    const mockConfirm = window.confirm(
      `[Offline Sandbox Mode] Would you like to log this outreach pitch as "Sent" in the database? This is helpful if you plan on copying the finalized template details and pasting them into your own mailing package.`
    );
    if (!mockConfirm) return;

    const updatedLeads = leads.map(l => {
      if (l.id === previewLead.id) {
        const newStatus = l.status === "pending" ? "sent" : "followup";
        return {
          ...l,
          status: newStatus as any,
          firstSentAt: l.firstSentAt || new Date().toISOString(),
          lastSentAt: new Date().toISOString(),
          notes: (l.notes || "") + `\n[Sandbox Log] Outreach pitch marked sent offline with Sandalwood Template on ${new Date().toLocaleDateString()}.`
        };
      }
      return l;
    });

    const nextTodayCount = sentToday + 1;
    setLeads(updatedLeads);
    setSentToday(nextTodayCount);
    syncCampaignState(updatedLeads, nextTodayCount);

    setSendSuccess(`Local state updated. Pitch cataloged under sent history.`);
    setPreviewLead(null);
  };

  // Add customized prospects
  const handleAddLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadName || !newLeadEmail) return;

    const newLead: OutreachLead = {
      id: `lead-custom-${Date.now()}`,
      businessName: newLeadName,
      contactName: newLeadContact || "Grooming Coordinator",
      email: newLeadEmail,
      area: newLeadArea || "Regional South Africa",
      status: "pending",
      notes: newLeadNotes
    };

    const updatedLeads = [newLead, ...leads];
    setLeads(updatedLeads);
    syncCampaignState(updatedLeads);

    setNewLeadName("");
    setNewLeadContact("");
    setNewLeadEmail("");
    setNewLeadArea("");
    setNewLeadNotes("");
    setAddModalOpen(false);
  };

  // Delete prospect from pipeline
  const handleDeleteLead = (id: string) => {
    const doubleConfirm = window.confirm("Purge this potential stockist lead irreversibly out of the active outreach intelligence log?");
    if (!doubleConfirm) return;

    const updatedLeads = leads.filter(l => l.id !== id);
    setLeads(updatedLeads);
    syncCampaignState(updatedLeads);
  };

  // Force update status of a lead
  const handleUpdateStatus = (id: string, newStatus: any) => {
    const updatedLeads = leads.map(l => {
      if (l.id === id) {
        return { ...l, status: newStatus };
      }
      return l;
    });
    setLeads(updatedLeads);
    syncCampaignState(updatedLeads);
  };

  // Reset campaign database back to seeds
  const resetCampaignState = () => {
    const masterClear = window.confirm("Guild Reset: Re-seed active outreach pipeline back to the unrefined initial South African prospects list? This replaces custom edits.");
    if (!masterClear) return;

    setLeads(INITIAL_LEADS);
    setSentToday(0);
    syncCampaignState(INITIAL_LEADS, 0);
  };

  // Filtering list
  const filteredLeads = leads.filter(l => {
    const matchesSearch = 
      l.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.contactName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterStatus === "all") return matchesSearch;
    return l.status === filterStatus && matchesSearch;
  });

  return (
    <div className="space-y-10" id="stockist-outreach-root">
      
      {/* Dynamic Header & Daily Progress Status Card */}
      <div className="bg-muted border border-white/10 p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute right-0 bottom-0 text-white/2 text-9xl font-black italic select-none pointer-events-none translate-y-12 translate-x-4 uppercase">
          Campaign
        </div>
        
        <div className="space-y-2 max-w-2xl z-10">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-[10px] uppercase font-black text-primary tracking-widestSub">Automated Whitelist Sourcing</span>
          </div>
          <h2 className="text-3xl font-serif italic text-white md:text-4xl">Artisan Stockist Outreach</h2>
          <p className="text-xs text-white/50 leading-relaxed font-light">
            Target premium boutiques, barber houses, and concept outlets across active metropolitan regions. Connect Google Workspace to securely dispatch approved introductory proposals and schedule system logs directly.
          </p>
        </div>

        {/* Daily limit gauge */}
        <div className="bg-dark border border-white/5 p-6 shrink-0 w-full md:w-64 z-10 text-center space-y-4">
          <span className="text-[9px] uppercase font-black text-white/40 tracking-widest block">Daily Pitch Allowance</span>
          <div className="relative inline-flex items-center justify-center">
            <div className="text-3xl font-black italic text-primary">
              {sentToday} <span className="text-white/30 text-lg">/ 5</span>
            </div>
          </div>
          
          {/* Progress bar */}
          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
            <div 
              style={{ width: `${Math.min(100, (sentToday / 5) * 100)}%` }}
              className={`h-full transition-all duration-500 ${sentToday >= 5 ? "bg-red-400" : "bg-primary"}`}
            />
          </div>

          <p className="text-[9.5px] italic text-white/40 leading-normal">
            {sentToday >= 5 
              ? "Safeguard lock details active: You have filled today's allocation." 
              : `You can pitch to ${5 - sentToday} more businesses before hitting safe bounds.`}
          </p>
        </div>
      </div>

      {/* Connection & Actions Box */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Authentication Panel */}
        <div className="lg:col-span-1 bg-dark/40 border border-white/5 p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-black uppercase tracking-widest text-white/60">Workspace Authorization</span>
              {accessToken ? (
                <span className="px-2 py-0.5 text-[8px] font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-widest">
                  Live Sync
                </span>
              ) : (
                <span className="px-2 py-0.5 text-[8px] font-black bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase tracking-widest">
                  Sandbox Action
                </span>
              )}
            </div>

            <p className="text-xs text-white/40 font-light leading-relaxed">
              We leverage safe Firebase Auth with Google endpoints. Activating Gmail allows the app to dispatch drafts from your own email account.
            </p>

            {authError && (
              <div className="bg-red-500/10 border border-red-500/20 p-4 text-xs text-red-400 flex gap-3 items-start">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="font-light">{authError}</span>
              </div>
            )}

            {sendSuccess && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 text-xs text-emerald-400 flex gap-3 items-start">
                <Check className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="font-light">{sendSuccess}</span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-white/5">
            {accessToken ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 bg-white/5 p-3 text-xs text-white/80 font-mono">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span>Authenticated Gmail API</span>
                </div>
                <button
                  type="button"
                  onClick={handleDisconnectGmail}
                  className="w-full text-center py-2.5 hover:text-red-400 cursor-pointer text-[10px] font-black uppercase text-white/30 hover:bg-red-500/5 border border-white/10 transition-all tracking-widest"
                >
                  Terminate Connection
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleConnectGmail}
                disabled={isAuthLoading}
                className="w-full bg-primary text-dark font-black text-[10px] uppercase tracking-widest py-3 hover:bg-white transition-all flex items-center justify-center gap-2 shadow-gold"
              >
                {isAuthLoading ? (
                  <RefreshCcw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Mail className="w-4 h-4" />
                    Authenticate Gmail Dispatch
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Template Suite selector */}
        <div className="lg:col-span-2 bg-muted border border-white/10 p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span className="text-[9px] font-black uppercase tracking-widest text-primary">Ethical Narrative Templates</span>
            <h3 className="text-xl font-bold tracking-tight text-white italic font-serif">Selected Outbound Formulation</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {TEMPLATES.map(temp => (
                <button
                  key={temp.id}
                  onClick={() => setSelectedTemplate(temp)}
                  className={`p-3 text-left border flex flex-col justify-between gap-2 transition-all ${selectedTemplate.id === temp.id ? "bg-primary/10 border-primary text-primary" : "bg-dark/40 border-white/5 hover:border-white/15 text-white/50"}`}
                >
                  <span className="text-[10px] font-black uppercase tracking-tight leading-normal">{temp.name}</span>
                  <span className="text-[9px] font-light leading-relaxed text-white/40 max-h-12 overflow-hidden block">{temp.description}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-dark p-4 border border-white/5 font-mono text-[10px] text-white/60 space-y-2">
            <div className="flex justify-between border-b border-white/5 pb-2">
              <span className="text-white/30 uppercase tracking-widest text-[9px]">Subject Formulation</span>
              <span className="text-primary italic font-sans">Contains Placeholders</span>
            </div>
            <p className="text-white font-bold">{selectedTemplate.subject}</p>
          </div>
        </div>
      </div>

      {/* Main pipeline overview */}
      <div className="space-y-6">
        
        {/* Filtering & Toolbar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-muted border border-white/10 p-4">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search prospects (City, Name...)"
              className="w-full bg-dark/60 text-xs text-white border border-white/5 pl-10 pr-4 py-2.5 focus:border-primary outline-none transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-dark/60 text-xs border border-white/5 p-2 py-2.5 text-white/70 outline-none hover:border-white/20 transition-all font-mono"
            >
              <option value="all">Show All Pipeline</option>
              <option value="pending">📄 Pending Outreach</option>
              <option value="sent">✉️ Initial Pitch Sent</option>
              <option value="followup">⏰ Follow Up Pending</option>
              <option value="interested">🔥 Replied / Active</option>
              <option value="declined">❌ Declined</option>
              <option value="partnered">👑 Certified Stockist Partner</option>
            </select>

            <button
              onClick={() => setAddModalOpen(true)}
              className="bg-primary text-dark font-black uppercase text-[10px] tracking-widest px-4 py-2.5 hover:bg-white transition-all flex items-center gap-1 shrink-0"
            >
              <Plus className="w-4 h-4" /> Enlist Lead
            </button>

            <button
              onClick={resetCampaignState}
              title="Reset Database to original seeds"
              className="bg-white/5 hover:bg-white/10 border border-white/5 p-2.5 text-white/60 hover:text-white transition-all shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Leads Table / Grid */}
        <div className="bg-dark border border-white/5 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-white/5 text-[10px] uppercase font-black tracking-widest text-white/40 bg-muted/60">
                <th className="p-4 pl-6">Business & Core Area</th>
                <th className="p-4">Primary Contact</th>
                <th className="p-4">Contact Coordinates</th>
                <th className="p-4">Outreach State</th>
                <th className="p-4">Timeline Records</th>
                <th className="p-4 pr-6 text-right">Outbound Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-xs text-white/30 italic">
                    No corresponding outbound leads found in the current pipeline folder.
                  </td>
                </tr>
              ) : (
                filteredLeads.map(lead => (
                  <tr key={lead.id} className="hover:bg-white/[0.01] transition-all group">
                    
                    {/* Business/Area */}
                    <td className="p-4 pl-6">
                      <div className="space-y-1">
                        <span className="font-bold text-white text-sm block group-hover:text-primary transition-colors">{lead.businessName}</span>
                        <span className="text-[10px] uppercase font-bold tracking-wide text-white/40 block leading-tight">{lead.area}</span>
                        {lead.notes && (
                          <span className="text-[10.5px] font-light text-white/40 leading-relaxed block max-w-sm line-clamp-1 italic">
                            &ldquo;{lead.notes}&rdquo;
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Contact Person */}
                    <td className="p-4 text-xs font-medium text-white/70">
                      {lead.contactName}
                    </td>

                    {/* Email */}
                    <td className="p-4 font-mono text-[10.5px] text-white/40 hover:text-white transition-colors">
                      {lead.email}
                    </td>

                    {/* Status badge with manually update selection dropdown */}
                    <td className="p-4">
                      <select
                        value={lead.status}
                        onChange={(e) => handleUpdateStatus(lead.id, e.target.value as any)}
                        className={`text-[9px] uppercase font-black tracking-widest px-2 py-1 outline-none border transition-all ${
                          lead.status === "partnered" 
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                            : lead.status === "interested"
                            ? "bg-primary/20 text-primary border-primary/30"
                            : lead.status === "followup"
                            ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                            : lead.status === "sent"
                            ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                            : lead.status === "declined"
                            ? "bg-white/5 text-white/30 border-white/10"
                            : "bg-white/5 text-white/70 border-white/10"
                        }`}
                      >
                        <option className="bg-dark text-white/70" value="pending">📄 Pending</option>
                        <option className="bg-dark text-white/70" value="sent">✉️ Pitch Sent</option>
                        <option className="bg-dark text-white/70" value="followup">⏰ Follow-up Needs</option>
                        <option className="bg-dark text-white/70" value="interested">🔥 Replied/Interested</option>
                        <option className="bg-dark text-white/70" value="declined">❌ Declined</option>
                        <option className="bg-dark text-white/70" value="partnered">👑 Certified partner</option>
                      </select>
                    </td>

                    {/* Send logs */}
                    <td className="p-4 whitespace-nowrap">
                      <div className="space-y-1 font-mono text-[9px] text-white/40">
                        {lead.lastSentAt ? (
                          <>
                            <div className="flex items-center gap-1 select-none">
                              <Check className="w-3 h-3 text-emerald-500" />
                              <span>Sent: {new Date(lead.lastSentAt).toLocaleDateString()}</span>
                            </div>
                            {lead.firstSentAt && lead.firstSentAt !== lead.lastSentAt && (
                              <span className="block pl-4 text-white/20">Initial: {new Date(lead.firstSentAt).toLocaleDateString()}</span>
                            )}
                          </>
                        ) : (
                          <span className="italic">Uncontacted</span>
                        )}
                      </div>
                    </td>

                    {/* Operations */}
                    <td className="p-4 pr-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        
                        {/* Send proposal */}
                        <button
                          onClick={() => openEmailPreview(lead)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                            lead.status === "partnered" 
                              ? "bg-white/5 text-white/30 border border-white/5" 
                              : "bg-primary text-dark hover:bg-white hover:text-dark shadow-gold"
                          }`}
                        >
                          <Send className="w-3 h-3" />
                          <span>{lead.status === "sent" ? "Follow Up" : "Pitch proposal"}</span>
                        </button>

                        {/* Purge lead */}
                        <button
                          onClick={() => handleDeleteLead(lead.id)}
                          className="p-1 px-2.5 text-white/20 hover:text-red-400 border border-white/5 hover:border-red-500/10 hover:bg-red-500/5 transition-all"
                          title="Purge Lead"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review & Customization Modal before sending */}
      <AnimatePresence>
        {previewLead && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewLead(null)}
              className="absolute inset-0 bg-dark/95 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-3xl bg-muted border border-white/10 p-6 md:p-8 overflow-hidden space-y-6"
            >
              
              <div className="flex justify-between items-start border-b border-white/5 pb-4">
                <div className="space-y-1">
                  <span className="text-[9px] font-black uppercase tracking-widest text-primary">Proposal Validation & Review</span>
                  <h3 className="text-xl font-bold tracking-tight text-white leading-tight">Pitch: {previewLead.businessName}</h3>
                  <p className="text-[10.5px] font-mono text-white/40">Targeting {previewLead.contactName} &lt;{previewLead.email}&gt; in {previewLead.area}</p>
                </div>
                <button
                  onClick={() => setPreviewLead(null)}
                  className="p-2 text-white/40 hover:text-white hover:bg-white/5 transition-colors"
                >
                  &times;
                </button>
              </div>

              {/* Warnings and settings */}
              {!accessToken && (
                <div className="bg-amber-500/10 border border-amber-500/25 p-4 text-[11px] text-amber-500/90 flex gap-3 items-start font-sans leading-normal">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="space-y-1.5 font-light">
                    <p className="font-bold uppercase tracking-wider text-[9px]">Developer sandbox override active</p>
                    <p>
                      You are not connected to Gmail yet. If you dispatch now, the lead profile state will update locally as "Sent" so you can organize your tracker, but the email will not be sent physically as no Google integration token exists.
                    </p>
                  </div>
                </div>
              )}

              {/* Editing fields */}
              <div className="space-y-4 font-mono text-xs">
                
                {/* Subject */}
                <div className="grid grid-cols-1 gap-1">
                  <label className="text-[9px] uppercase font-black text-white/30 tracking-widest">Active Email Subject Line</label>
                  <input
                    type="text"
                    value={customSubject}
                    onChange={(e) => setCustomSubject(e.target.value)}
                    className="w-full bg-dark border border-white/5 p-3 text-white focus:border-primary outline-none text-xs font-sans font-bold"
                  />
                </div>

                {/* Email Content Body Preview */}
                <div className="grid grid-cols-1 gap-1">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[9px] uppercase font-black text-white/30 tracking-widest">Letter payload markup (HTML)</label>
                    <span className="text-[9px] italic text-primary/80">Tailored individually for this lead</span>
                  </div>
                  <textarea
                    value={customBody}
                    onChange={(e) => setCustomBody(e.target.value)}
                    rows={12}
                    className="w-full bg-dark border border-white/5 p-4 text-white focus:border-primary outline-none text-xs font-mono font-light leading-relaxed whitespace-pre-wrap leading-normal"
                  />
                </div>

              </div>

              {/* Footer controls */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-white/5">
                <div className="flex gap-2 text-[10px] text-white/40 italic">
                  <FileText className="w-3.5 h-3.5 text-primary" />
                  <span>Placeholders like &ldquo;{previewLead.contactName}&rdquo; were filled into selection body.</span>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    onClick={() => setPreviewLead(null)}
                    disabled={isSending}
                    className="px-5 py-2.5 hover:bg-white/5 text-white/50 hover:text-white uppercase font-black text-[10px] tracking-widest transition-all"
                  >
                    Cancel
                  </button>

                  {accessToken ? (
                    <button
                      onClick={sendOutreachGmail}
                      disabled={isSending}
                      className="bg-primary text-dark font-black text-[10px] uppercase tracking-widest px-6 py-2.5 hover:bg-white transition-all flex items-center gap-2 shadow-gold disabled:opacity-50"
                    >
                      {isSending ? (
                        <>
                          <RefreshCcw className="w-3.5 h-3.5 animate-spin" />
                          <span>Dispatching via API...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Send Premium pitch</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={simulateLocalSend}
                      className="bg-white hover:bg-white/90 text-dark font-black text-[10px] uppercase tracking-widest px-6 py-2.5 transition-all flex items-center gap-2"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Log sent inside database</span>
                    </button>
                  )}
                </div>
              </div>


            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Manual Enlistment Modal */}
      <AnimatePresence>
        {addModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAddModalOpen(false)}
              className="absolute inset-0 bg-dark/95 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-muted border border-white/10 p-8 overflow-hidden space-y-6"
            >
              <div className="flex justify-between items-start border-b border-white/5 pb-4">
                <div className="space-y-1">
                  <span className="text-[9px] font-black uppercase tracking-widest text-primary">Intelligence Intake</span>
                  <h3 className="text-xl font-serif italic text-white leading-tight">Enlist Target Prospect</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="p-1 text-white/40 hover:text-white"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleAddLead} className="space-y-4">
                <div className="grid grid-cols-1 gap-1">
                  <label className="text-[9px] uppercase font-black text-white/40 tracking-widest">Business Name</label>
                  <input
                    type="text"
                    required
                    value={newLeadName}
                    onChange={(e) => setNewLeadName(e.target.value)}
                    placeholder="e.g. Richmond Vintage Barber Lounge"
                    className="w-full bg-dark border border-white/5 p-3 text-xs text-white focus:border-primary outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 gap-1">
                  <label className="text-[9px] uppercase font-black text-white/40 tracking-widest">Primary Contact Person</label>
                  <input
                    type="text"
                    value={newLeadContact}
                    onChange={(e) => setNewLeadContact(e.target.value)}
                    placeholder="e.g. Dave Harrison"
                    className="w-full bg-dark border border-white/5 p-3 text-xs text-white focus:border-primary outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 gap-1">
                  <label className="text-[9px] uppercase font-black text-white/40 tracking-widest">Contact Email Address</label>
                  <input
                    type="email"
                    required
                    value={newLeadEmail}
                    onChange={(e) => setNewLeadEmail(e.target.value)}
                    placeholder="e.g. contact@barberdetails.co.za"
                    className="w-full bg-dark border border-white/5 p-3 text-xs text-white focus:border-primary outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 gap-1">
                  <label className="text-[9px] uppercase font-black text-white/40 tracking-widest">Area/Borough Location</label>
                  <input
                    type="text"
                    value={newLeadArea}
                    onChange={(e) => setNewLeadArea(e.target.value)}
                    placeholder="e.g. Richmond Hill, PE"
                    className="w-full bg-dark border border-white/5 p-3 text-xs text-white focus:border-primary outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 gap-1 col-span-2">
                  <label className="text-[9px] uppercase font-black text-white/40 tracking-widest">Prospect notes / intelligence</label>
                  <textarea
                    value={newLeadNotes}
                    onChange={(e) => setNewLeadNotes(e.target.value)}
                    placeholder="e.g. Vintage storefront. Stocks leather jackets. Good match for sandalwood line."
                    rows={3}
                    className="w-full bg-dark border border-white/5 p-3 text-xs text-white focus:border-primary outline-none transition-all resize-none"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-4">
                  <button
                    type="button"
                    onClick={() => setAddModalOpen(false)}
                    className="px-5 py-2.5 text-white/40 hover:text-white uppercase font-black text-[9px] tracking-widest hover:bg-white/5 transition-all text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-primary text-dark font-black uppercase text-[10px] tracking-widest px-6 py-2.5 hover:bg-white transition-all shadow-gold"
                  >
                    Enlist Lead details
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
