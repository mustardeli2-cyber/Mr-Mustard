import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'gold';
}

export default function Logo({ className = "w-12 h-12", variant = 'gold' }: LogoProps) {
  // If the user uploads the logo to the assets folder, replace this with the local path
  const logoUrl = "/logo.png"; 

  return (
    <div className={`relative flex items-center justify-center rounded-full overflow-hidden ${className}`}>
      {/* Fallback SVG representation of the logo */}
      <img 
        src={logoUrl} 
        alt="Mr Mustard Logo" 
        className="w-full h-full object-cover"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
          e.currentTarget.parentElement?.classList.add('bg-black', 'border', 'border-white/10');
        }}
      />
      {/* Fallback styling if image fails */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-1 pointer-events-none group-data-[logo-error=false]:hidden">
        <div className="w-1/3 h-1/4 mb-0.5">
           <svg viewBox="0 0 100 60" className="w-full h-full text-primary fill-current">
              <path d="M10 50 L50 10 L90 50 Z M30 50 L50 25 L70 50 Z" />
           </svg>
        </div>
        <span className="text-[6px] font-black leading-none text-white uppercase tracking-tighter">Mr Mustard</span>
        <span className="text-[4px] font-bold leading-none text-primary/80 uppercase scale-75">Beard Oil</span>
      </div>
    </div>
  );
}
