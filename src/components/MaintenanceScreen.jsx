import React, { useState } from 'react';
import { Wrench, ShieldAlert, RefreshCw, Lock, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

export default function MaintenanceScreen({ onGoToAdmin = () => {}, onRefresh = () => {} }) {
  const [checking, setChecking] = useState(false);

  const handleRefreshClick = async () => {
    setChecking(true);
    try {
      await onRefresh();
    } finally {
      setTimeout(() => setChecking(false), 600);
    }
  };

  return (
    <div
      className="relative min-h-screen w-full bg-[#030305] text-white flex flex-col justify-between items-center px-4 sm:px-6 py-10 overflow-hidden select-none"
      style={{
        backgroundImage: "url('/hero-bg.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      {/* Dark Ambient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#02050d]/95 via-[#030305]/90 to-[#02050d]/98 backdrop-blur-md" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] bg-gradient-to-tr from-amber-600/15 via-orange-600/15 to-transparent rounded-full blur-[140px] pointer-events-none" />

      {/* Top Header Logo */}
      <header className="relative z-10 w-full max-w-4xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/tarang-text-logo.png"
            alt="TARANG"
            className="h-8 sm:h-10 w-auto object-contain drop-shadow-[0_2px_12px_rgba(255,140,0,0.5)]"
          />
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 font-space font-extrabold text-[11px] sm:text-xs uppercase tracking-wider shadow-lg shadow-red-500/10">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
          <span>Platform Offline</span>
        </div>
      </header>

      {/* Center Hero Maintenance Card */}
      <main className="relative z-10 my-auto w-full max-w-xl text-center space-y-6 sm:space-y-8 py-8">
        
        {/* Glow Icon Stage */}
        <div className="relative mx-auto w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-amber-500/30 to-orange-600/30 blur-xl animate-pulse" />
          <div className="relative w-full h-full rounded-3xl bg-black/80 border border-amber-500/40 flex items-center justify-center shadow-[0_0_50px_rgba(255,140,0,0.3)]">
            <Wrench className="w-11 h-11 sm:w-14 sm:h-14 text-amber-400 transform -rotate-12" />
          </div>
        </div>

        {/* Headings */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-space font-bold text-xs uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Scheduled Maintenance</span>
          </div>

          <h1 className="font-space font-black text-2xl sm:text-4xl text-white tracking-tight uppercase leading-tight">
            UNDER <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-300 bg-clip-text text-transparent">MAINTENANCE</span>
          </h1>

          <p className="font-outfit text-neutral-300 text-xs sm:text-sm md:text-base max-w-lg mx-auto leading-relaxed">
            The TARANG 4.0 official tournament platform is temporarily undergoing scheduled maintenance and system upgrades.
            All registered player rosters and jersey orders are securely saved.
          </p>
        </div>

        {/* Info Box */}
        <div className="p-4 sm:p-5 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-sm text-left space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-space font-bold text-xs uppercase tracking-wide">
            <ShieldCheck className="w-4 h-4 shrink-0 text-amber-400" />
            <span>GEC Vaishali Sports Council Notice</span>
          </div>
          <p className="font-outfit text-xs sm:text-sm text-neutral-300 leading-snug">
            We will be back live shortly with updated fixtures, draws, and announcements. Thank you for your patience!
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={handleRefreshClick}
            disabled={checking}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 hover:from-orange-400 hover:to-amber-300 text-black font-space font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(255,140,0,0.35)] cursor-pointer active:scale-95 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
            <span>{checking ? 'Checking Status...' : 'Check Live Status'}</span>
          </button>

          <button
            onClick={onGoToAdmin}
            className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 hover:border-amber-500/40 text-neutral-300 hover:text-white font-space font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span>Coordinator / Admin Desk</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center font-outfit text-xs text-neutral-500 pt-6">
        TARANG 4.0 • Government Engineering College, Vaishali • Annual Sports Festival
      </footer>
    </div>
  );
}
