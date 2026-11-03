import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  GraduationCap,
  ExternalLink,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";

const devSkills = [
  "Go", "Java", "PHP", "Laravel", "JavaScript", "TypeScript",
  "Node.js", "Next.js", "React.js", "HTML", "CSS", "Tailwind CSS",
  "MySQL", "PostgreSQL", "MongoDB", "Python", "Pandas"
];

export default function SudhanshuCredit() {
  const [isOpen, setIsOpen] = useState(false);
  const avatarUrl = "https://github.com/SudhanshuMatrix.png";

  // Lock body scroll and listen for Escape key when modal is open
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') setIsOpen(false);
      };
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen]);

  return (
    <>
      {/* ── Footer Credit Badge ── */}
      <div className="font-space text-[13px] sm:text-[14px] text-neutral-400 flex items-center gap-2 flex-wrap justify-center">
        <span className="text-neutral-400">Crafted with</span>
        <span className="text-orange-500 text-base animate-pulse filter drop-shadow-[0_0_8px_rgba(255,120,0,0.8)]">♥</span>
        <span className="text-neutral-400">by</span>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group inline-flex items-center gap-2 px-3 py-1 rounded-full border border-amber-500/40 bg-gradient-to-r from-amber-950/40 via-orange-950/30 to-black/60 hover:from-amber-900/60 hover:to-orange-900/50 hover:border-amber-400 text-neutral-200 hover:text-white font-bold transition-all duration-300 shadow-[0_0_15px_rgba(255,160,0,0.2)] hover:shadow-[0_0_25px_rgba(255,160,0,0.4)] cursor-pointer"
        >
          <img
            src={avatarUrl}
            alt="Sudhanshu"
            width={22}
            height={22}
            className="w-5 h-5 rounded-full object-cover border border-amber-400/80 group-hover:scale-110 transition-transform duration-200"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <span className="font-space tracking-wide text-amber-300 group-hover:text-amber-200 underline underline-offset-4 decoration-amber-500/50 group-hover:decoration-amber-300 transition-colors">
            Sudhanshu
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping group-hover:bg-orange-400" />
        </button>
      </div>

      {/* ── Developer Portfolio Modal (Portaled directly to document.body to avoid parent stacking/transform clipping) ── */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-[#080d14] border border-amber-500/40 rounded-2xl sm:rounded-3xl shadow-[0_0_60px_rgba(255,140,0,0.25)] overflow-hidden text-slate-200 my-auto text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Ambient Top Gradient */}
            <div className="absolute top-0 inset-x-0 h-36 bg-gradient-to-b from-amber-500/20 via-orange-950/15 to-transparent pointer-events-none" />

            {/* Glowing Accent Top Bar */}
            <div className="h-1 w-full bg-gradient-to-r from-orange-600 via-amber-400 to-yellow-400" />

            {/* Close Button */}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 p-1.5 sm:p-2 rounded-full border border-white/10 bg-black/60 text-neutral-400 hover:text-white hover:bg-amber-950/50 hover:border-amber-500/50 transition-all duration-200 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            <div className="relative z-10 p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-h-[82vh] overflow-y-auto">
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3.5 sm:gap-4 border-b border-white/10 pb-4 sm:pb-6">
                <div className="relative w-14 h-14 sm:w-20 sm:h-20 rounded-2xl border-2 border-amber-500/80 bg-gradient-to-br from-amber-950 via-slate-900 to-black flex items-center justify-center shadow-[0_0_30px_rgba(255,160,0,0.4)] shrink-0 overflow-hidden">
                  <img
                    src={avatarUrl}
                    alt="Sudhanshu Profile"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl sm:text-3xl font-black text-white font-space">Sudhanshu</h3>
                    <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-amber-500/50 bg-amber-950/60 text-[10px] sm:text-[11px] font-bold text-amber-300 uppercase tracking-widest shadow-[0_0_12px_rgba(255,160,0,0.3)]">
                      Backend Engineer
                    </span>
                  </div>
                  <p className="text-xs sm:text-base text-slate-300 flex items-center gap-1.5 sm:gap-2 mt-1 sm:mt-1.5 font-medium font-outfit">
                    <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5 text-amber-400 shrink-0" />
                    <span>
                      Computer Science <strong className="text-white font-bold">1st Yr</strong> · GEC Vaishali
                    </span>
                  </p>
                </div>
              </div>

              {/* About Me */}
              <div>
                <h4 className="text-xs font-bold tracking-[0.2em] text-amber-400 uppercase mb-1.5 sm:mb-2 font-space">
                  About Me
                </h4>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-300 bg-white/5 p-3 sm:p-4 rounded-xl border border-white/5 font-outfit">
                  I'm a Computer Science freshman focused on backend engineering, with a particular interest in Go, APIs, databases, distributed systems, and high-performance software. Architected the digital infrastructure and interactive portal for TARANG 4.0.
                </p>
              </div>

              {/* Technical Skills */}
              <div>
                <h4 className="text-xs font-bold tracking-[0.2em] text-amber-400 uppercase mb-2 sm:mb-3 font-space">
                  Technologies &amp; Core Competencies
                </h4>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {devSkills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg border border-white/10 bg-black/40 hover:border-amber-500/60 hover:bg-amber-950/30 text-neutral-300 hover:text-white text-[11px] sm:text-xs font-medium font-space transition-colors"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Open Source & Engineering Highlights */}
              <div>
                <h4 className="text-xs font-bold tracking-[0.2em] text-amber-400 uppercase mb-1.5 sm:mb-2 font-space">
                  Engineering Highlights
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 text-xs text-slate-300 font-outfit">
                  <div className="p-2.5 sm:p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                    <div className="font-bold text-amber-300">
                      <span>Systems &amp; APIs</span>
                    </div>
                    <p className="text-neutral-400 text-[11px] sm:text-xs">Specializing in concurrent Go routines, scalable REST/gRPC endpoints, and microservices.</p>
                  </div>
                  <div className="p-2.5 sm:p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                    <div className="font-bold text-amber-300">
                      <span>Data &amp; Persistence</span>
                    </div>
                    <p className="text-neutral-400 text-[11px] sm:text-xs">Relational &amp; NoSQL database modeling across MySQL, PostgreSQL, and MongoDB with indexing.</p>
                  </div>
                </div>
              </div>

              {/* Social & Connect Links */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 border-t border-white/10">
                <span className="text-xs text-neutral-400 font-outfit">Connect with Sudhanshu:</span>
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                  <a
                    href="https://github.com/SudhanshuMatrix"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:border-amber-500/50 hover:bg-amber-950/40 text-neutral-200 hover:text-white text-xs font-semibold font-space transition-all"
                  >
                    <GithubIcon className="w-3.5 h-3.5 text-amber-400" />
                    <span>GitHub</span>
                    <ExternalLink className="w-3 h-3 text-neutral-400" />
                  </a>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:border-amber-500/50 hover:bg-amber-950/40 text-neutral-200 hover:text-white text-xs font-semibold font-space transition-all"
                  >
                    <LinkedinIcon className="w-3.5 h-3.5 text-amber-400" />
                    <span>LinkedIn</span>
                    <ExternalLink className="w-3 h-3 text-neutral-400" />
                  </a>
                </div>
              </div>

            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
