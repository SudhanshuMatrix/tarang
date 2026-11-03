import React, { useState, useEffect } from 'react';
import { Menu, X, User } from 'lucide-react';

export default function Navbar({
  currentPage = 'home',
  onNavigate = () => {},
  onOpenModal = () => {},
  participantUser = null,
  onOpenParticipantPortal = () => {},
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'HOME', href: '#home', page: 'home' },
    { label: 'EVENTS', href: '#events', page: 'home' },
    { label: 'TEAM', href: '#team', page: 'team' },
    { label: 'CONTACTS', href: '#contacts', page: 'home' },
  ];

  const handleNavClick = (e, link) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(link.page, link.href);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 px-4 sm:px-6 md:px-12 lg:px-16 print:hidden ${
        isScrolled
          ? 'py-3 sm:py-3.5 bg-black/90 backdrop-blur-md border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)]'
          : 'pt-5 sm:pt-7 pb-3 sm:pb-4 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
        
        {/* Left: Brand Logo */}
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, navLinks[0])}
          className="flex items-center group cursor-pointer"
        >
          <img
            src="/tarang-text-logo.png"
            alt="TARANG"
            className="h-6 sm:h-8 md:h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </a>

        {/* Desktop Navigation (HOME, EVENTS, TEAM, CONTACTS) */}
        <nav className="hidden md:flex items-center space-x-8">
          <div className="flex items-center space-x-6 text-[13px] tracking-[0.24em] font-space font-semibold uppercase text-neutral-300">
            {navLinks.map((link, idx) => {
              const isActive =
                link.page === 'team'
                  ? currentPage === 'team'
                  : currentPage === 'home' && link.label === 'HOME';

              return (
                <React.Fragment key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link)}
                    className={`relative py-1 transition-colors duration-200 group ${
                      isActive ? 'text-amber-400 font-bold' : 'hover:text-amber-400'
                    }`}
                  >
                    {link.label}
                    <span
                      className={`absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-orange-500 to-amber-300 transition-all duration-300 ${
                        isActive ? 'w-full' : 'w-0 group-hover:w-full'
                      }`}
                    />
                  </a>
                  {idx < navLinks.length - 1 && (
                    <span className="text-neutral-700 select-none font-light">/</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Participant Login / Passes CTA */}
          <div className="pl-2 border-l border-white/10">
            {participantUser ? (
              <button
                onClick={onOpenParticipantPortal}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-space font-bold uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_15px_rgba(255,140,0,0.15)] hover:scale-105"
              >
                <User className="w-3.5 h-3.5 text-amber-400" />
                <span className="max-w-[110px] truncate">{participantUser.name.split(' ')[0]}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/25 text-amber-300 font-mono">
                  PASSES
                </span>
              </button>
            ) : (
              <button
                onClick={onOpenParticipantPortal}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 hover:border-amber-500/50 text-neutral-300 hover:text-white text-xs font-space font-semibold uppercase tracking-wider transition-all cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-amber-400" />
                <span>PARTICIPANT LOGIN</span>
              </button>
            )}
          </div>
        </nav>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-neutral-300 hover:text-white"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-3 p-4 sm:p-5 glass-panel rounded-2xl border border-orange-500/30 space-y-4 animate-in fade-in slide-in-from-top-4 duration-200 bg-black/95 max-h-[80vh] overflow-y-auto shadow-2xl">
          <div className="flex flex-col space-y-2 text-center font-space tracking-widest text-sm">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link)}
                className={`py-3 border-b border-white/5 uppercase font-semibold transition-colors active:scale-95 ${
                  link.page === 'team' && currentPage === 'team'
                    ? 'text-amber-400 font-bold'
                    : 'text-neutral-200 hover:text-amber-400'
                }`}
              >
                {link.label}
              </a>
            ))}

            <div className="pt-2">
              {participantUser ? (
                <button
                  onClick={() => { setMobileMenuOpen(false); onOpenParticipantPortal(); }}
                  className="w-full py-3 px-3 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-300 font-space font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 active:scale-95 transition-transform"
                >
                  <User className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="truncate">{participantUser.name} • MY PASSES</span>
                </button>
              ) : (
                <button
                  onClick={() => { setMobileMenuOpen(false); onOpenParticipantPortal(); }}
                  className="w-full py-3 px-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-black font-space font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform"
                >
                  <User className="w-4 h-4 shrink-0" />
                  <span>PARTICIPANT LOGIN / REGISTER</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
