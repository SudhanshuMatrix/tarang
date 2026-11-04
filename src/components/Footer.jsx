import React from 'react';
import { MapPin, Mail, Phone, Calendar, ArrowUp } from 'lucide-react';
import SudhanshuCredit from './SudhanshuCredit';

export default function Footer({ onNavigate = () => { } }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { label: 'Home', href: '#home', page: 'home' },
    { label: 'About', href: '#about', page: 'home' },
    { label: 'Visual Reel', href: '#gallery', page: 'home' },
    { label: 'Events & Games', href: '#events', page: 'home' },
    { label: 'Coordinators Team', href: '#team', page: 'team' },
  ];

  return (
    <footer id="contacts" className="relative z-20 border-t border-white/10 bg-black/80 backdrop-blur-xl pt-12 sm:pt-16 pb-8 sm:pb-12 px-4 sm:px-6 md:px-12 lg:px-16 overflow-hidden print:hidden">

      {/* Top subtle ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[1px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-20 bg-amber-500/10 blur-[80px] pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-8 sm:space-y-12">

        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">

          {/* Brand Info (Cols 1-5) */}
          <div className="lg:col-span-5 space-y-3 sm:space-y-4">
            <div className="space-y-1.5 sm:space-y-2">
              <img
                src="/tarang-text-logo.png"
                alt="TARANG"
                className="h-8 sm:h-12 w-auto object-contain"
              />
              <p className="font-outfit text-xs text-amber-400 uppercase tracking-widest font-semibold">
                ANNUAL SPORTS FEST
              </p>
            </div>

            <p className="font-outfit text-neutral-300 text-xs sm:text-sm leading-relaxed max-w-md">
              The supreme athletic spectacle of Government Engineering College, Vaishali. Uniting over 500+ student and faculty athletes in 12 intense disciplines celebrating strength, sportsmanship, and collegiate pride.
            </p>
          </div>

          {/* Quick Nav Links (Cols 6-8) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-space font-bold text-sm text-white tracking-widest uppercase">
              Quick Navigation
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm font-outfit text-neutral-400">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.page, link.href);
                    }}
                    className="hover:text-amber-400 transition-colors flex items-center gap-1.5 group cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-600 group-hover:bg-amber-400 transition-colors" />
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details (Cols 9-12) */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="font-space font-bold text-sm text-white tracking-widest uppercase">
              Campus Headquarters
            </h4>
            <div className="space-y-3 text-xs sm:text-sm font-outfit text-neutral-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Government Engineering College, Vaishali, Bihar, India - 844128</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>gec-vaishali-bih@gov.in</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span>+91 87073 96833</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
                <span>4 Days Annual Carnival • Ground & Arena Schedule</span>
              </div>
            </div>
          </div>

        </div>

        {/* Institutional & Sports Affiliations Bar */}
        <div className="pt-6 border-t border-white/10">
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-white/[0.04] via-amber-500/[0.03] to-white/[0.02] border border-white/10 flex flex-col md:flex-row items-center justify-between gap-5 shadow-inner">
            
            <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-4 text-center sm:text-left">
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] font-space font-bold uppercase tracking-widest text-amber-400">
                Official Affiliations
              </span>
              <span className="text-xs font-outfit text-neutral-300">
                Government Engineering College, Vaishali • Bihar State Technical Education Sports
              </span>
            </div>

            {/* Logo Badges */}
            <div className="flex items-center gap-4 sm:gap-6 flex-wrap justify-center">
              
              {/* Bihar DSTTE Seal */}
              <div className="flex items-center gap-3 group">
                <div className="h-14 sm:h-16 px-3 py-1.5 bg-white rounded-2xl flex items-center justify-center border border-white/30 shadow-[0_4px_20px_rgba(255,255,255,0.08)] group-hover:scale-105 group-hover:border-amber-400 transition-all">
                  <img
                    src="/bihar-dstte-logo.jpg"
                    alt="Department of Science, Technology and Technical Education, Bihar"
                    className="h-11 sm:h-12 w-auto object-contain"
                  />
                </div>
                <div className="text-left hidden min-[480px]:block">
                  <span className="block font-space text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-300">
                    Dept. of Science & Tech
                  </span>
                  <span className="block font-outfit text-[11px] text-neutral-400">
                    Govt. of Bihar
                  </span>
                </div>
              </div>

              <div className="h-8 w-[1px] bg-white/15 hidden min-[480px]:block" />

              {/* Umang Logo */}
              <div className="flex items-center gap-3 group">
                <div className="h-14 sm:h-16 px-3.5 py-1.5 bg-white rounded-2xl flex items-center justify-center border border-white/30 shadow-[0_4px_20px_rgba(255,255,255,0.08)] group-hover:scale-105 group-hover:border-amber-400 transition-all">
                  <img
                    src="/umang-logo.jpg"
                    alt="Umang Sports Fest"
                    className="h-10 sm:h-11 w-auto object-contain"
                  />
                </div>
                <div className="text-left hidden min-[480px]:block">
                  <span className="block font-space text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-300">
                    UMANG
                  </span>
                  <span className="block font-outfit text-[11px] text-neutral-400">
                    State Sports Meet
                  </span>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Divider with Scroll to Top */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-outfit text-xs text-neutral-500 text-center sm:text-left">
            © 2026 TARANG 4.0 • Government Engineering College, Vaishali. All Rights Reserved.
          </p>

          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:border-amber-500/50 hover:bg-amber-950/30 text-neutral-300 hover:text-white text-xs font-space transition-colors"
          >
            <span>Back to Top</span>
            <ArrowUp className="w-3.5 h-3.5 text-amber-400" />
          </button>
        </div>

        {/* ── Sudhanshu Developer Credit Component ── */}
        <div className="pt-4 flex justify-center">
          <SudhanshuCredit />
        </div>

      </div>
    </footer>
  );
}
