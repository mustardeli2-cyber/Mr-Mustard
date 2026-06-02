import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Download, 
  FileText, 
  MapPin, 
  Calculator, 
  CheckCircle2, 
  Package, 
  AlertCircle, 
  Send, 
  ArrowUpRight,
  TrendingUp,
  Coins,
  ShieldCheck,
  Smartphone
} from "lucide-react";
import { setDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";

interface StockistPartnerVaultProps {
  user: any;
  firebaseUid: string;
}

export default function StockistPartnerVault({ user, firebaseUid }: StockistPartnerVaultProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [draftingOrder, setDraftingOrder] = useState({
    oilQty: 12,
    balmQty: 10,
    washQty: 8,
    brushQty: 5
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedText, setSubmittedText] = useState<string | null>(null);

  const RETAIL_CODE = `${user.name.split(" ")[0].toUpperCase()}_STORE`;
  const qrScannerUrl = `https://mrmustard.co.za/qr?stockist=${RETAIL_CODE.toLowerCase()}`;

  // Trade Pricing Metrics
  const prices = {
    oil: { w: 135, r: 280, label: "Liquid Gold Beard Oil (50ml)" },
    balm: { w: 145, r: 295, label: "Cedarwood Beard Balm (60g)" },
    wash: { w: 125, r: 260, label: "Artisanal Beard Wash (200ml)" },
    brush: { w: 90, r: 195, label: "Grip Cedar Brush & Case" }
  };

  const totalWholesale = (draftingOrder.oilQty * prices.oil.w) + 
                         (draftingOrder.balmQty * prices.balm.w) + 
                         (draftingOrder.washQty * prices.wash.w) + 
                         (draftingOrder.brushQty * prices.brush.w);

  const totalRetailValue = (draftingOrder.oilQty * prices.oil.r) + 
                            (draftingOrder.balmQty * prices.balm.r) + 
                            (draftingOrder.washQty * prices.wash.r) + 
                            (draftingOrder.brushQty * prices.brush.r);

  const netProfitMargin = totalRetailValue - totalWholesale;
  const bulkFreightFee = totalWholesale > 0 ? 150 : 0;

  const copyQrLink = () => {
    navigator.clipboard.writeText(qrScannerUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleQtyChange = (field: keyof typeof draftingOrder, delta: number) => {
    setDraftingOrder(prev => ({
      ...prev,
      [field]: Math.max(0, prev[field] + delta)
    }));
  };

  const submitRestockDraft = async () => {
    if (totalWholesale === 0) return;
    setSubmitting(true);
    setSubmittedText(null);

    const contactId = `wholesale-restock-${Date.now()}`;
    const restockDetails = `STOCKED RESTOCK ESTIMATION SUBMISSION:
Store/Contact Name: ${user.name}
Email Frequency: ${user.email}
Requested Restocks:
- Liquid Gold Beard Oil: ${draftingOrder.oilQty} units
- Cedarwood Beard Balm: ${draftingOrder.balmQty} units
- Artisanal Beard Wash: ${draftingOrder.washQty} units
- Grip Cedarwood Brush: ${draftingOrder.brushQty} units
Calculated Wholesale Total: R${totalWholesale}
Calculated Profit Potential: R${netProfitMargin}`;

    try {
      await setDoc(doc(db, "contacts", contactId), {
        name: user.name,
        email: user.email,
        subject: "Stockist Restock Order Draft",
        message: restockDetails,
        status: "unread",
        createdAt: serverTimestamp()
      });
      setSubmittedText("HQ Restock Order calibration success! A cargo dispatch coordinator will transmit your customized proforma invoice email shortly.");
    } catch (err) {
      console.error(err);
      setSubmittedText("Failed to establish sync. Please contact hq@mrmustard.co.za directly.");
    } finally {
      setSubmitting(false);
    }
  };

  const ASSETS = [
    { name: "Mr Mustard Product Specifications.pdf", type: "Trade Brochure", desc: "Chemical-free unrefined botanicals detailed breakdown with cold-pressed scent attributes.", size: "4.2 MB" },
    { name: "In-Store Merchandising Flyer Manual.pdf", type: "Retail Guide", desc: "Instructions for placing printable marketing flyers, lighting, and botanical sample testers alongside Mr Mustard products in your outlet.", size: "7.8 MB" },
    { name: "Printable In-store Scanner Board.eps", type: "Vector Design", desc: "Vector graphics for desk signage. Prompts locals to scan and log grooming habits on the app.", size: "12.0 MB" }
  ];

  return (
    <div className="space-y-12">
      {/* Overview Block */}
      <div className="pb-8 border-b border-white/5">
        <span className="text-[10px] uppercase font-mono text-primary tracking-[0.4em] mb-3 block">Trade Support Core</span>
        <h2 className="text-4xl md:text-5xl font-black text-white uppercase italic tracking-tighter">Stockist Support Hub</h2>
        <p className="text-sm text-white/40 font-light mt-2 max-w-xl">
          Equip your physical store shelf layout, calculate trade order markups dynamically, and request bulk restocks directly from Mount Croix headquarters.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Hand: Restock Draft Area and Order Simulator */}
        <div className="lg:col-span-2 space-y-10">
          
          {/* Restock Simulator */}
          <div className="bg-white/2 border border-white/5 p-8 md:p-10 space-y-8">
            <div className="border-b border-white/5 pb-4">
              <h3 className="text-lg font-black uppercase tracking-tight text-white flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primary" />
                Wholesale Restock Planner
              </h3>
              <p className="text-xs text-white/40 font-light mt-1">
                Estimate package configurations, trade markup earnings, and submit direct dispatch reservations down the pipe.
              </p>
            </div>

            {submittedText && (
              <div className="bg-primary/5 border border-primary/20 p-6 flex items-start gap-4 text-primary text-xs italic">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{submittedText}</span>
              </div>
            )}

            {/* Manual Inventory Adder Grid */}
            <div className="space-y-6">
              {[
                { field: "oilQty" as const, product: prices.oil, icon: Package },
                { field: "balmQty" as const, product: prices.balm, icon: Package },
                { field: "washQty" as const, product: prices.wash, icon: Package },
                { field: "brushQty" as const, product: prices.brush, icon: Package }
              ].map(({ field, product, icon: Icon }) => (
                <div key={field} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/5 p-5 border border-white/5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white/5 flex items-center justify-center text-primary">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white uppercase">{product.label}</p>
                      <p className="text-[10px] text-white/40 mt-1">
                        Wholesale Price: <strong className="text-white">R{product.w}</strong> &bull; Retail Price: <strong className="text-primary">R{product.r}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end w-full md:w-auto gap-4">
                    <div className="flex border border-white/10 p-1 bg-dark/60 h-10 items-center">
                      <button 
                        type="button"
                        onClick={() => handleQtyChange(field, -1)}
                        className="w-8 hover:text-primary hover:bg-white/5 transition-colors font-mono cursor-pointer"
                      >-</button>
                      <span className="w-12 text-center text-xs font-mono font-black text-white">{draftingOrder[field]}</span>
                      <button 
                        type="button"
                        onClick={() => handleQtyChange(field, 1)}
                        className="w-8 hover:text-primary hover:bg-white/5 transition-colors font-mono cursor-pointer"
                      >+</button>
                    </div>

                    <div className="text-right w-24">
                      <p className="text-xs font-mono font-bold text-white">R{draftingOrder[field] * product.w}</p>
                      <p className="text-[9px] text-emerald-400 font-mono">Profit: R{draftingOrder[field] * (product.r - product.w)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Total Math breakdown summary */}
            <div className="bg-muted p-6 border border-white/15 grid grid-cols-1 md:grid-cols-3 gap-6 text-center font-mono">
              <div className="text-left md:text-center">
                <p className="text-[9px] uppercase tracking-widest text-white/30 mb-1">Wholesale Cost</p>
                <p className="text-2xl font-black text-white">R{totalWholesale}</p>
              </div>
              <div className="text-left md:text-center border-t md:border-t-0 md:border-x border-white/5 pt-4 md:pt-0">
                <p className="text-[9px] uppercase tracking-widest text-primary mb-1">Expected Retail Sales</p>
                <p className="text-2xl font-black text-primary">R{totalRetailValue}</p>
              </div>
              <div className="text-left md:text-center border-t md:border-t-0 pt-4 md:pt-0">
                <p className="text-[9px] uppercase tracking-widest text-emerald-400 mb-1">Your Retained Profit</p>
                <p className="text-2xl font-black text-emerald-400">R{netProfitMargin} ({(totalWholesale ? (netProfitMargin / totalRetailValue) * 100 : 0).toFixed(0)}%)</p>
              </div>
            </div>

            {/* Delivery Alert Indicator */}
            <div className="p-4 text-xs flex items-center gap-3 font-mono bg-amber-500/5 text-amber-500 border border-amber-500/20">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                ⚠ STOCKIST FREIGHT CARGO CHARGES (Est. R150 - R600): Due to heavy bulk physical weight and high merchant trade discount margins, wholesale dispatches never qualify for free transport. Shipping fees are carried by the stockist. We aim for minimum damage and optimal rates, preferring Courier Guy and Pudo for small parcels.
              </span>
            </div>

            <button 
              onClick={submitRestockDraft}
              disabled={submitting || totalWholesale === 0}
              className="w-full py-5 bg-primary text-dark font-black uppercase text-xs tracking-widest hover:bg-white transition-all shadow-gold cursor-pointer"
            >
              {submitting ? "Transmitting Reservation Payload..." : "Transmit Restock Reservation to HQ"}
            </button>
          </div>

          {/* Social Proof Connection FAQ */}
          <div className="bg-white/2 border border-white/5 p-8 md:p-10 space-y-6">
            <h3 className="text-lg font-black uppercase tracking-tight text-white m-0">How Digital Habit Logs Help Retail Sales</h3>
            <p className="text-xs text-white/50 leading-relaxed font-light">
              We close the feedback circuit loop between your retail counters and our digital systems. When in-store shoppers purchase Mr Mustard at their local Concept shop or Barbershop, we prompt them to scan your in-store QR card. 
              By completing dynamic progress scans on this beard diary app, they:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
              <div className="p-4 bg-white/5 border border-white/5">
                <h4 className="text-xs font-bold text-primary mb-2 uppercase">1. Build Streaks</h4>
                <p className="text-[10px] text-white/40 leading-normal font-light">Customers remain dedicated to daily grooming rituals, drying down product bottles and returning to your cash registers twice as fast.</p>
              </div>
              <div className="p-4 bg-white/5 border border-white/5">
                <h4 className="text-xs font-bold text-primary mb-2 uppercase">2. Deepen Trust</h4>
                <p className="text-[10px] text-white/40 leading-normal font-light">AI consultation feedback reports validate formulation benefits, showing real-time scientific diagnostics on their follicle strands.</p>
              </div>
              <div className="p-4 bg-white/5 border border-white/5">
                <h4 className="text-xs font-bold text-primary mb-2 uppercase">3. Fuel Local Footprint</h4>
                <p className="text-[10px] text-white/40 leading-normal font-light">By tracking digital activity, we geofence local customer zones, launching target ads steering local buyers directly to your shelves.</p>
              </div>
            </div>
          </div>

        </div>

        {/* Right Hand: Branding Kit Asset Downloads */}
        <div className="space-y-8">
          
          {/* Printable downloads panel */}
          <div className="bg-white/5 border border-white/10 p-8 space-y-6">
            <h4 className="text-[10px] uppercase font-mono font-black text-primary tracking-widest border-b border-white/5 pb-2">Printable Trade Assets</h4>
            <p className="text-xs text-white/40 leading-relaxed font-light">
              Download high-definition merchandising vectors, spec sheets, and display booklets to frame your physical apothecary layouts.
            </p>

            <div className="space-y-4">
              {ASSETS.map((asset, i) => (
                <div key={i} className="bg-dark p-4 border border-white/5 space-y-3 hover:border-white/15 transition-all">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" />
                      <span className="text-xs font-bold text-white truncate max-w-[150px]">{asset.name}</span>
                    </div>
                    <span className="text-[9px] text-white/30 font-mono shrink-0">{asset.size}</span>
                  </div>
                  <p className="text-[10px] text-white/40 font-light leading-normal">{asset.desc}</p>
                  <a 
                    href="#download"
                    onClick={(e) => { e.preventDefault(); alert("Preparing secure asset transfer package from Mount Croix..."); }}
                    className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-primary hover:text-white transition-all pt-2 border-t border-white/5"
                  >
                    <span>Download {asset.type}</span>
                    <Download className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Customer QR Signage Builder */}
          <div className="bg-white/2 border border-white/10 p-8 space-y-6 relative overflow-hidden">
            <h4 className="text-[10px] uppercase font-mono font-black text-primary tracking-widest">In-Store QR Calibration</h4>
            <div className="space-y-4">
              <Smartphone className="w-10 h-10 text-primary" />
              <p className="text-xs text-white/50 font-light leading-relaxed">
                Connect physical purchases to the online app. Share this link on your in-store checkouts so locals automatically credit your store when they log their beard diary.
              </p>
              
              <div className="bg-dark p-4 border border-white/5 break-all font-mono text-[10px] text-white/40 select-all">
                {qrScannerUrl}
              </div>

              <button 
                onClick={copyQrLink}
                className="w-full py-3 bg-white/5 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-widest border border-white/10 hover:border-white/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {copiedLink ? "✓ URL Transferred" : "Copy Static Store Link"}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
