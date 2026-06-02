import React, { useState, useRef } from "react";
import { Camera, X, Check, Save, RefreshCcw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface MarketingCollectorProps {
  onClose: () => void;
  userName: string;
}

export default function MarketingCollector({ onClose, userName }: MarketingCollectorProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loading, setLoading] = useState(false);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" },
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access denied:", err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const capture = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(videoRef.current, 0, 0);
      setCapturedImage(canvas.toDataURL("image/jpeg"));
      stopCamera();
    }
  };

  const saveToLibrary = () => {
    setLoading(true);
    // Simulating upload to marketing assets
    setTimeout(() => {
      setLoading(false);
      onClose();
    }, 1500);
  };

  React.useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-dark/95 backdrop-blur-xl flex flex-col p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-[10px] uppercase font-black text-primary tracking-widest mb-1">Marketing Lab</h3>
          <p className="text-xl font-black italic uppercase tracking-tighter">Lifestyle Capture Tool</p>
        </div>
        <button onClick={onClose} className="p-4 bg-white/5 border border-white/10 text-white/40 hover:text-white transition-all">
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center relative">
        <div className="w-full max-w-2xl aspect-[4/5] bg-black border border-white/5 overflow-hidden relative shadow-2xl">
          {capturedImage ? (
            <img src={capturedImage} className="w-full h-full object-cover" />
          ) : (
            <>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="w-full h-full object-cover grayscale brightness-90 contrast-125"
              />
              <div className="absolute inset-0 pointer-events-none border-[40px] border-dark/20" />
              <div className="absolute top-4 left-4 text-[10px] font-mono text-primary animate-pulse">REC // MR_MUSTARD_FEED</div>
              <div className="absolute bottom-4 left-4 text-[10px] font-mono text-white/40 uppercase">Sector: {userName} // CAM_01</div>
            </>
          )}

          {loading && (
            <div className="absolute inset-0 bg-dark/80 flex flex-col items-center justify-center">
              <div className="w-12 h-12 border-b-2 border-primary rounded-full animate-spin mb-4" />
              <p className="text-[10px] uppercase font-black tracking-[0.2em]">Syncing Asset...</p>
            </div>
          )}
        </div>

        <div className="mt-12 flex gap-6">
          {!capturedImage ? (
            <button 
              onClick={capture}
              className="w-20 h-20 rounded-full border-4 border-primary flex items-center justify-center bg-primary/10 group hover:scale-110 transition-transform"
            >
              <div className="w-14 h-14 bg-primary rounded-full group-active:scale-90 transition-transform" />
            </button>
          ) : (
            <>
              <button 
                onClick={() => { setCapturedImage(null); startCamera(); }}
                className="flex items-center gap-3 px-8 py-4 bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
              >
                <RefreshCcw className="w-4 h-4" /> Retake
              </button>
              <button 
                disabled={loading}
                onClick={saveToLibrary}
                className="flex items-center gap-3 px-8 py-4 bg-primary text-dark text-[10px] font-black uppercase tracking-widest hover:bg-white transition-all shadow-gold"
              >
                <Save className="w-4 h-4" /> Deploy to Assets
              </button>
            </>
          )}
        </div>
      </div>

      <div className="mt-8 text-center">
        <p className="text-[9px] text-white/20 uppercase font-black tracking-[0.2em] max-w-sm mx-auto">
          Assets captured here are automatically processed for the ambassador gallery and brotherhood frequency.
        </p>
      </div>
    </div>
  );
}
