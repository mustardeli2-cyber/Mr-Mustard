import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Camera, 
  Upload, 
  X, 
  Loader2, 
  Sparkles, 
  CheckCircle2, 
  RefreshCcw, 
  ChevronRight,
  ShieldCheck,
  Scissors,
  Droplets,
  Wand2,
  Image as ImageIcon,
  ArrowRight
} from "lucide-react";
import { analyzeBeard, GroomingAnalysis, projectStyle } from "../services/aiConsultantService";

const STYLES = [
  { id: "verdi", name: "The Verdi", description: "Short, rounded bottom with distinct mustache." },
  { id: "balbo", name: "The Balbo", description: "Separated mustache and chin beard, no sideburns." },
  { id: "boxed", name: "Short Boxed", description: "Tightly trimmed, sharp professional lines." },
  { id: "garibaldi", name: "The Garibaldi", description: "Wide, rounded and full. The classic explorer." },
  { id: "stubble", name: "Heavy Stubble", description: "Rugged yet intentional. 10 days of character." }
];

export default function MustardVision({ onNavigateToStore }: { onNavigateToStore?: () => void }) {
  const [mode, setMode] = useState<"analysis" | "projection">("analysis");
  const [step, setStep] = useState<"start" | "preview" | "scanning" | "results" | "selection" | "projecting" | "projected">("start");
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<GroomingAnalysis | null>(null);
  const [projectedImage, setProjectedImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<typeof STYLES[0] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setStep("preview");
      };
      reader.readAsDataURL(file);
    }
  };

  const startAnalysis = async () => {
    if (!image) return;
    setStep("scanning");
    setError(null);

    try {
      const result = await analyzeBeard(image);
      setAnalysis(result);
      setStep("results");
    } catch (err) {
      setError("The vision system encountered an atmospheric disturbance. Please try again.");
      setStep("preview");
    }
  };

  const startProjection = async () => {
    if (!image || !selectedStyle) return;
    setStep("projecting");
    setError(null);

    try {
      const result = await projectStyle(image, selectedStyle.name);
      setProjectedImage(result);
      setStep("projected");
    } catch (err) {
      setError("The AI Barber encountered a frequency interruption. Please try again.");
      setStep("selection");
    }
  };

  const reset = () => {
    setImage(null);
    setAnalysis(null);
    setProjectedImage(null);
    setSelectedStyle(null);
    setStep("start");
  };

  return (
    <div className="bg-muted border border-white/5 relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 p-12 opacity-[0.02] pointer-events-none">
        <Sparkles className="w-[30vw] h-[30vw]" />
      </div>

      <div className="relative z-10 p-8 md:p-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="bg-primary text-dark text-[10px] px-2 py-1 font-black uppercase tracking-widest shadow-gold">Neural Vision</span>
              <span className="text-white/20 text-[10px] uppercase tracking-widest font-bold">V2.0 ALPHA</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-serif italic leading-none">
              Consult with <br/>
              <span className="not-italic font-sans font-black text-white">Mustard Vision™</span>
            </h2>
          </div>
          
          <div className="flex flex-col items-end gap-4">
            <div className="flex bg-white/5 border border-white/10 p-1">
               <button 
                onClick={() => { setMode("analysis"); reset(); }}
                className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${mode === "analysis" ? "bg-primary text-dark" : "text-white/40 hover:text-white"}`}
               >
                 Analysis
               </button>
               <button 
                onClick={() => { setMode("projection"); reset(); }}
                className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${mode === "projection" ? "bg-primary text-dark" : "text-white/40 hover:text-white"}`}
               >
                 Style Projector
               </button>
            </div>
            {(step === "results" || step === "projected") && (
              <button 
                onClick={reset}
                className="flex items-center gap-2 text-[10px] uppercase font-black text-white/50 hover:text-primary transition-all"
              >
                <RefreshCcw className="w-4 h-4" />
                New Scan
              </button>
            )}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === "start" && (
            <motion.div 
              key="start"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl"
            >
              <p className="text-xl text-white/60 mb-10 leading-relaxed font-light">
                {mode === "analysis" 
                  ? "Our proprietary AI analyzes your density, face shape, and growth patterns to provide a personalized grooming blueprint."
                  : "Visualize your future self. Upload a portrait and our AI Barber will project trendy beard styles onto your face."}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-white/5 border border-white/10 hover:border-primary/50 p-10 flex flex-col items-center text-center group transition-all"
                >
                  <Camera className="w-10 h-10 text-primary mb-6 group-hover:scale-110 transition-transform" />
                  <h4 className="font-bold text-lg mb-2">Analyze Selfie</h4>
                  <p className="text-[10px] uppercase text-white/30 tracking-widest font-black">Use Camera</p>
                </button>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-white/5 border border-white/10 hover:border-primary/50 p-10 flex flex-col items-center text-center group transition-all"
                >
                  <Upload className="w-10 h-10 text-primary mb-6 group-hover:scale-110 transition-transform" />
                  <h4 className="font-bold text-lg mb-2">Upload Clear Photo</h4>
                  <p className="text-[10px] uppercase text-white/30 tracking-widest font-black">JPEG/PNG Only</p>
                </button>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                className="hidden" 
              />
            </motion.div>
          )}

          {step === "preview" && (
            <motion.div 
              key="preview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col md:flex-row gap-12"
            >
              <div className="w-full md:w-1/2 aspect-square bg-black border border-white/10 relative overflow-hidden">
                <img src={image!} className="w-full h-full object-cover opacity-80" />
                {error && (
                  <div className="absolute inset-0 bg-red-500/20 backdrop-blur-sm flex items-center justify-center p-6 text-center">
                    <p className="text-white font-bold text-sm">{error}</p>
                  </div>
                )}
              </div>
              <div className="w-full md:w-1/2 flex flex-col justify-center">
                <h3 className="text-2xl font-bold mb-6">Confirm Image Clarity</h3>
                <p className="text-white/40 text-sm mb-8 leading-relaxed">
                  Ensure your face is well-lit and your beard is clearly visible. This allows our neural networks to map growth vectors accurately.
                </p>
                <div className="space-y-4">
                  <button 
                    onClick={() => {
                      if (mode === "analysis") {
                        startAnalysis();
                      } else {
                        setStep("selection");
                      }
                    }}
                    className="w-full py-5 bg-primary text-dark font-black uppercase text-xs tracking-[0.2em] shadow-gold hover:bg-white transition-all"
                  >
                    {mode === "analysis" ? "Initialize Scan" : "Choose Your Style"}
                  </button>
                  <button 
                    onClick={reset}
                    className="w-full py-4 text-[10px] uppercase font-black text-white/30 hover:text-white transition-all"
                  >
                    Retake Photo
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === "selection" && (
            <motion.div 
              key="selection"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-12"
            >
               <div className="flex items-center gap-8 border-b border-white/5 pb-8">
                  <div className="w-24 h-24 bg-black border border-white/10 shrink-0">
                     <img src={image!} className="w-full h-full object-cover" />
                  </div>
                  <div>
                     <h3 className="text-2xl font-bold mb-2">Style Repository</h3>
                     <p className="text-sm text-white/40 font-light">Select a frequency to project onto your portrait.</p>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {STYLES.map(s => (
                    <button 
                      key={s.id}
                      onClick={() => setSelectedStyle(s)}
                      className={`p-8 border text-left transition-all group relative overflow-hidden ${selectedStyle?.id === s.id ? 'bg-primary border-primary' : 'bg-white/2 border-white/5 hover:bg-white/5'}`}
                    >
                       <Wand2 className={`w-8 h-8 mb-6 ${selectedStyle?.id === s.id ? 'text-dark' : 'text-primary'}`} />
                       <h4 className={`text-xl font-bold mb-2 ${selectedStyle?.id === s.id ? 'text-dark' : 'text-white'}`}>{s.name}</h4>
                       <p className={`text-xs font-light leading-relaxed ${selectedStyle?.id === s.id ? 'text-dark/60' : 'text-white/40'}`}>{s.description}</p>
                    </button>
                  ))}
               </div>

               <div className="flex justify-end pt-8">
                  <button 
                    disabled={!selectedStyle}
                    onClick={startProjection}
                    className={`px-12 py-5 font-black uppercase text-xs tracking-widest transition-all ${selectedStyle ? 'bg-primary text-dark shadow-gold hover:bg-white' : 'bg-white/5 text-white/20 cursor-not-allowed'}`}
                  >
                    Commence Style Projection
                  </button>
               </div>
            </motion.div>
          )}

          {(step === "scanning" || step === "projecting") && (
            <motion.div 
              key="process"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-24"
            >
              <div className="relative w-64 h-64 mb-12">
                <img src={image!} className="w-full h-full object-cover grayscale opacity-20" />
                <motion.div 
                   animate={{ 
                     top: ["0%", "100%", "0%"],
                   }}
                   transition={{ 
                     duration: 3, 
                     repeat: Infinity, 
                     ease: "linear" 
                   }}
                   className="absolute left-0 right-0 h-0.5 bg-primary shadow-[0_0_20px_rgba(255,219,77,0.8)] z-20"
                />
                <div className="absolute inset-0 border border-primary/20" />
              </div>
              <div className="text-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
                <p className="text-[10px] uppercase font-black tracking-[0.3em] text-primary">
                  {step === "scanning" ? "Scanning growth patterns..." : "Calculating Style Vector..."}
                </p>
                <p className="text-white/20 text-[9px] mt-2 uppercase">
                   {step === "scanning" ? "Synthesizing personalized grooming data" : `Applying ${selectedStyle?.name} frequencies`}
                </p>
              </div>
            </motion.div>
          )}

          {step === "projected" && projectedImage && (
            <motion.div 
              key="projected"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12"
            >
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                     <p className="text-[10px] uppercase font-black text-white/30 tracking-widest">Original Frequency</p>
                     <div className="aspect-square bg-black border border-white/10 overflow-hidden grayscale">
                        <img src={image!} className="w-full h-full object-cover opacity-60" />
                     </div>
                  </div>
                  <div className="space-y-4">
                     <p className="text-[10px] uppercase font-black text-primary tracking-widest">Projected Appearance - {selectedStyle?.name}</p>
                     <div className="aspect-square bg-black border border-primary/20 overflow-hidden relative shadow-gold">
                        <img src={projectedImage} className="w-full h-full object-cover" />
                        <div className="absolute top-4 right-4 bg-primary text-dark text-[8px] font-black uppercase px-2 py-1">AI Render</div>
                     </div>
                  </div>
               </div>

               <div className="bg-white/5 border border-white/5 p-8 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div>
                     <h4 className="text-xl font-bold mb-2">Style Achievability</h4>
                     <p className="text-sm text-white/40 font-light max-w-xl">
                        Based on your Neural Vision data, this style is 85% compatible with your growth density. Expect approximately 6-8 weeks of transition to reach this frequency.
                     </p>
                  </div>
                  <div className="flex gap-4">
                     <button 
                      onClick={() => setStep("selection")}
                      className="px-6 py-4 bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest hover:text-primary transition-all"
                     >
                        Try Another Style
                     </button>
                     <button 
                      onClick={onNavigateToStore}
                      className="px-6 py-4 bg-primary text-dark text-[10px] font-black uppercase tracking-widest shadow-gold hover:bg-white transition-all flex items-center gap-2"
                     >
                        Establish Arsenal <ArrowRight className="w-4 h-4" />
                     </button>
                  </div>
               </div>
            </motion.div>
          )}

          {step === "results" && analysis && (
            <motion.div 
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-12"
            >
              <div className="col-span-1 space-y-8">
                <div className="aspect-[3/4] bg-black border border-white/10 relative group">
                  <img src={image!} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-primary/20 mix-blend-overlay" />
                  <div className="absolute bottom-4 left-4 right-4 bg-dark/90 backdrop-blur-md p-4 border border-white/5">
                     <p className="text-[10px] uppercase font-black text-primary mb-1">Detected Profile</p>
                     <p className="text-sm font-bold text-white">{analysis.beardType}</p>
                  </div>
                </div>

                <div className="bg-white/5 p-6 border border-white/5">
                   <h4 className="text-[10px] uppercase font-black text-primary tracking-widest mb-6">Structural Stats</h4>
                   <div className="space-y-4">
                      <div className="flex justify-between items-center border-b border-white/5 pb-3">
                         <span className="text-[10px] uppercase font-bold text-white/30">Density</span>
                         <span className="text-xs font-black">{analysis.density}</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-3">
                         <span className="text-[10px] uppercase font-bold text-white/30">Face Shape</span>
                         <span className="text-xs font-black">{analysis.faceShape}</span>
                      </div>
                   </div>
                </div>
              </div>

              <div className="col-span-1 md:col-span-2 space-y-10">
                <div>
                   <h3 className="text-[10px] uppercase font-black text-primary tracking-widest mb-6 border-b border-primary/20 pb-2 inline-block">Professional Assessment</h3>
                   <ul className="space-y-4">
                      {analysis.recommendations.map((rec, i) => (
                        <li key={i} className="flex gap-4 items-start group">
                           <div className="bg-primary/10 p-1 rounded-full text-primary mt-1">
                              <CheckCircle2 className="w-3 h-3" />
                           </div>
                           <p className="text-sm text-white/70 leading-relaxed font-light">{rec}</p>
                        </li>
                      ))}
                   </ul>
                </div>

                <div>
                   <h3 className="text-[10px] uppercase font-black text-primary tracking-widest mb-6 border-b border-primary/20 pb-2 inline-block">The Ritual (Daily Routine)</h3>
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {analysis.routine.map((item, i) => (
                        <div key={i} className="bg-white/5 p-6 border border-white/5 group hover:border-primary/30 transition-all">
                           <div className="text-primary font-black text-xs mb-3">STEP 0{i+1}</div>
                           <h5 className="font-bold text-xs mb-2 uppercase">{item.step}</h5>
                           <p className="text-[10px] text-white/40 leading-relaxed uppercase">{item.description}</p>
                        </div>
                      ))}
                   </div>
                </div>

                 <div className="bg-primary/5 border border-primary/10 p-8 md:p-10 relative overflow-hidden">
                   <div className="relative z-10">
                      <h4 className="text-[10px] uppercase font-black text-primary tracking-widest mb-6">Prescribed Arsenal</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         {analysis.suggestedProducts.map((prod, i) => (
                           <div 
                            key={i} 
                            className="flex gap-4 items-center group cursor-pointer"
                            onClick={onNavigateToStore}
                           >
                              <div className="w-12 h-12 bg-dark flex items-center justify-center border border-white/5 group-hover:border-primary transition-all">
                                 {prod.toLowerCase().includes('oil') ? <Droplets className="w-5 h-5 text-primary" /> : <Scissors className="w-5 h-5 text-primary" />}
                              </div>
                              <div>
                                 <p className="text-sm font-bold group-hover:text-primary transition-all">{prod}</p>
                                 <p className="text-[9px] uppercase font-black text-white/20">Available in Supply</p>
                              </div>
                              <div className="ml-auto flex items-center gap-2">
                                <span className="text-[8px] uppercase font-black text-primary opacity-0 group-hover:opacity-100 transition-opacity">View Vault</span>
                                <ChevronRight className="w-4 h-4 text-white/10 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                              </div>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
