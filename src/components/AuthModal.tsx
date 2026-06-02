import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Lock, Mail, ArrowRight, Loader2 } from "lucide-react";
import { signInAnonymously, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../lib/firebase";
import Logo from "./Logo";

interface User {
  id: number | string;
  name: string;
  email: string;
  role: "member" | "ambassador";
  avatar?: string;
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const userData: User = {
        id: user.uid,
        name: user.displayName || "New Operative",
        email: user.email || "",
        role: "member",
        avatar: user.photoURL || ""
      };

      // Sync to local bridge session check (or we just use firebase directly)
      // For consistency with App.tsx we should probably tell the app we're logged in.
      onLoginSuccess(userData);
      onClose();
    } catch (err: any) {
      setError("Google Authentication failed. Check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Login failed");

      if (!auth.currentUser) {
        try {
          await signInAnonymously(auth);
          console.log("Firebase Anonymous Login Success");
        } catch (fbErr: any) {
          console.warn("Firebase Anonymous Login Failed (Admin Restricted):", fbErr.message);
          // If anonymous login is restricted in console, we still allow the WP login to proceed
          // but real-time features will be unavailable.
          if (fbErr.code === 'auth/admin-restricted-operation') {
            console.error("[Auth] ACTION REQUIRED: Enable 'Anonymous' authentication in your Firebase Console.");
          }
        }
      }

      onLoginSuccess(data.user);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-dark/95 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-muted border border-white/10 p-8 md:p-12 overflow-hidden"
          >
            {/* Decorative background logo */}
            <div className="absolute -top-10 -right-10 text-white/5 text-8xl font-black italic select-none">MR</div>

            <button 
              onClick={onClose}
              className="absolute top-6 right-6 p-2 hover:text-primary transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="mb-10 text-center">
              <Logo className="w-16 h-16 mx-auto mb-6" />
              <h2 className="text-3xl font-serif italic mb-2">Bridge Access</h2>
              <p className="text-white/40 text-[10px] uppercase tracking-[0.2em] font-black">Secure HQ Entry</p>
            </div>

            <div className="space-y-4 mb-8">
              <button 
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-3 bg-white text-dark py-4 px-6 font-black uppercase text-[10px] tracking-widest hover:bg-white/90 transition-colors"
                disabled={loading}
              >
                <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="Google" />
                Sign In with Google
              </button>
              
              <div className="flex items-center gap-4">
                <div className="h-[1px] flex-1 bg-white/10" />
                <span className="text-[8px] uppercase font-black text-white/20 tracking-widest">OR</span>
                <div className="h-[1px] flex-1 bg-white/10" />
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-[10px] uppercase font-black tracking-widest text-white/40 mb-2">Email or Username</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                  <input
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 px-12 py-4 focus:outline-none focus:border-primary transition-colors text-sm"
                    placeholder="Enter your email or username"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-black tracking-widest text-white/40 mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 px-12 py-4 focus:outline-none focus:border-primary transition-colors text-sm"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {error && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-xs font-medium text-center italic">
                  {error}
                </motion.p>
              )}

              <div className="flex justify-end">
                <a 
                  href="https://mrmustard.co.za/my-account/lost-password/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[10px] uppercase font-bold text-white/30 hover:text-primary transition-colors"
                >
                  Forgot Password?
                </a>
              </div>

              <button
                disabled={loading}
                className="w-full group relative bg-primary text-dark font-black uppercase text-xs tracking-widest py-5 overflow-hidden disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="absolute right-6 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all w-5 h-5" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-10 pt-10 border-t border-white/5 text-center space-y-4">
              <div>
                <p className="text-white/30 text-[10px] uppercase font-bold tracking-widest mb-4">New to HQ?</p>
                <a 
                  href="https://mrmustard.co.za/my-account/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary font-black uppercase text-[10px] tracking-widest border-b border-primary/20 hover:border-primary transition-colors"
                >
                  Create Account on Website
                </a>
              </div>
              <div className="pt-4">
                <button className="text-white/40 font-bold uppercase text-[10px] tracking-widest hover:text-white transition-colors">
                  Apply for Ambassador Status
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
