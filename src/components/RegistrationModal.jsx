import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Trophy, Flame, CheckCircle, ArrowRight, ShieldCheck, MapPin, Calendar, Lock, AlertCircle } from 'lucide-react';
import { useSiteSettings } from '../utils/useSiteSettings';

export default function RegistrationModal({
  isOpen,
  onClose,
  initialTab = 'REGISTER',
  initialSport = 'Cricket',
}) {
  const { settings } = useSiteSettings();
  const [activeTab, setActiveTab] = useState(
    initialTab === 'COMPETE' ? 'SPORTS' : initialTab === 'CONNECT' ? 'CONTACT' : 'REGISTER'
  );
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    category: 'Boys',
    shirtSize: 'L',
    sport: initialSport || 'Cricket',
  });

  useEffect(() => {
    if (initialSport) {
      setFormData((prev) => ({ ...prev, sport: initialSport }));
    }
  }, [initialSport]);

  // Lock body scroll and listen for Escape key when modal is open
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sportsList = [
    { name: 'Cricket', category: 'Boys & Faculty', icon: '🏏', slots: '11+4 Squad' },
    { name: 'Volleyball', category: 'Boys, Girls & Faculty', icon: '🏐', slots: '6+3 Squad' },
    { name: 'Badminton', category: 'Boys, Girls & Faculty', icon: '🏸', slots: 'Team (Leader Registers)' },
    { name: 'Table Tennis', category: 'Boys, Girls & Faculty', icon: '🏓', slots: 'Team (Leader Registers)' },
    { name: 'Kabaddi', category: 'Boys & Girls', icon: '🤼', slots: '7+3 Squad' },
    { name: 'Chess', category: 'Boys, Girls & Faculty', icon: '♟️', slots: 'Swiss Rapid' },
    { name: 'Carrom', category: 'Boys, Girls & Faculty', icon: '🎯', slots: 'Singles & Doubles' },
    { name: 'Athletics (Sprints & Throws)', category: 'Boys & Girls', icon: '🏃‍♂️', slots: 'Track & Field' },
    { name: 'Basketball', category: 'Boys & Girls', icon: '🏀', slots: '5+5 Squad' },
    { name: 'Weightlifting', category: 'Boys, Girls & Faculty', icon: '🏋️‍♂️', slots: 'Weight Classes' },
    { name: 'Tug of War', category: 'Boys & Girls', icon: '🪢', slots: '8 Pullers' },
    { name: 'Push-Ups', category: 'Boys, Girls & Faculty', icon: '💪', slots: 'Max Reps' },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!settings.eventRegistration) {
      alert('Event registrations are currently paused by the Sports Council.');
      return;
    }
    setSubmitted(true);
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Modal Dialog */}
      <div
        className="relative w-full max-w-2xl bg-[#0b0c10] border border-orange-500/30 rounded-2xl shadow-[0_0_60px_rgba(255,100,0,0.3)] overflow-hidden my-auto text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow Header Accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-500" />

        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-white/10">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/30 flex items-center justify-center shrink-0">
              <Flame className="w-4 h-4 text-orange-400" />
            </div>
            <div className="min-w-0">
              <h3 className="font-space font-bold tracking-wider text-base sm:text-lg text-white truncate">TARANG 4.0 REGISTRATION</h3>
              <p className="font-outfit text-[11px] sm:text-xs text-neutral-400 tracking-wide truncate">Government Engineering College, Vaishali</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0 ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/10 px-4 sm:px-6 gap-4 sm:gap-6 font-space text-[11px] sm:text-xs tracking-widest uppercase overflow-x-auto">
          {['REGISTER', 'SPORTS', 'EVENT INFO'].map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setSubmitted(false); }}
              className={`py-3 sm:py-3.5 border-b-2 font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab
                  ? 'border-orange-500 text-orange-400'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-6 md:p-8 max-h-[70vh] overflow-y-auto">
          {activeTab === 'REGISTER' && (
            <div>
              {submitted ? (
                <div className="text-center py-8 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto">
                    <CheckCircle className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h4 className="font-space text-xl font-bold text-white tracking-wider">
                    ENTRY REGISTERED SUCCESSFULLY!
                  </h4>
                  <p className="font-outfit text-sm text-neutral-300 max-w-md mx-auto">
                    Confirmation has been logged for <span className="text-orange-400 font-semibold">{formData.name}</span> in <span className="text-amber-300 font-semibold">{formData.sport}</span> ({formData.category}). Bring your college ID and report to the sports ground desk.
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-4 px-6 py-2.5 rounded-full bg-orange-500 text-black font-space font-bold text-xs tracking-widest uppercase hover:bg-orange-400 shadow-[0_0_20px_rgba(255,140,0,0.4)]"
                  >
                    RETURN TO ARENA
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-space tracking-wider uppercase text-neutral-300 mb-1.5">
                        Participant / Captain Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Aryan Kumar"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg bg-black/50 border border-white/10 text-white placeholder-neutral-500 focus:border-orange-500 focus:outline-none font-outfit text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-space tracking-wider uppercase text-neutral-300 mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="athlete@gecvaishali.ac.in"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg bg-black/50 border border-white/10 text-white placeholder-neutral-500 focus:border-orange-500 focus:outline-none font-outfit text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-space tracking-wider uppercase text-neutral-300 mb-1.5">
                        Select Sport / Discipline
                      </label>
                      <select
                        value={formData.sport}
                        onChange={(e) => setFormData({ ...formData, sport: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg bg-black/50 border border-white/10 text-white focus:border-orange-500 focus:outline-none font-outfit text-sm"
                      >
                        {sportsList.map((s) => (
                          <option key={s.name} value={s.name} className="bg-neutral-900 text-white">
                            {s.icon} {s.name} ({s.category})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-space tracking-wider uppercase text-neutral-300 mb-1.5">
                        Participation Category
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg bg-black/50 border border-white/10 text-white focus:border-orange-500 focus:outline-none font-outfit text-sm"
                      >
                        <option value="Boys" className="bg-neutral-900 text-white">Boys (Student)</option>
                        <option value="Girls" className="bg-neutral-900 text-white">Girls (Student)</option>
                        <option value="Faculty" className="bg-neutral-900 text-white">Faculty Member</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-space tracking-wider uppercase text-neutral-300 mb-1.5 flex items-center justify-between">
                      <span>Shirt / Jersey Size</span>
                      <span className="text-[11px] text-amber-400 font-mono">Selected: {formData.shirtSize}</span>
                    </label>
                    <div className="grid grid-cols-5 gap-2">
                      {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setFormData({ ...formData, shirtSize: sz })}
                          className={`py-2 rounded-lg border text-center font-space text-xs font-bold transition-all cursor-pointer ${
                            formData.shirtSize === sz
                              ? 'border-amber-400 bg-amber-400 text-black font-extrabold shadow-sm'
                              : 'border-white/10 bg-black/50 text-neutral-300 hover:border-amber-500/40 hover:text-white'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2">
                    {settings.eventRegistration ? (
                      <button
                        type="submit"
                        className="w-full py-3.5 rounded-xl font-space font-bold text-sm tracking-widest uppercase text-black bg-amber-400 hover:bg-amber-300 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>CONFIRM PARTICIPATION</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <div className="space-y-2">
                        <button
                          type="button"
                          disabled
                          className="w-full py-3.5 rounded-xl font-space font-bold text-sm tracking-widest uppercase text-red-400 bg-neutral-900 border border-red-500/40 flex items-center justify-center gap-2 cursor-not-allowed opacity-80"
                        >
                          <Lock className="w-4 h-4" />
                          <span>REGISTRATIONS PAUSED</span>
                        </button>
                        <p className="text-[11px] text-center text-red-400 font-outfit">
                          Online registrations are currently paused by the Sports Council.
                        </p>
                      </div>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}

          {activeTab === 'SPORTS' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sportsList.map((s) => (
                <div
                  key={s.name}
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, sport: s.name }));
                    setActiveTab('REGISTER');
                  }}
                  className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-orange-500/50 hover:bg-orange-500/5 transition-all cursor-pointer flex items-center gap-3.5 group"
                >
                  <span className="text-2xl group-hover:scale-110 transition-transform">{s.icon}</span>
                  <div>
                    <h5 className="font-space font-bold text-white text-sm group-hover:text-amber-300 transition-colors">
                      {s.name}
                    </h5>
                    <p className="font-outfit text-xs text-neutral-400">
                      {s.category} • <span className="text-orange-400">{s.slots}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'EVENT INFO' && (
            <div className="space-y-4 font-outfit text-neutral-300 text-sm">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                <Calendar className="w-5 h-5 text-orange-400 mt-0.5" />
                <div>
                  <h5 className="font-space font-bold text-white uppercase text-xs tracking-wider">Tournament Schedule</h5>
                  <p className="text-neutral-400 text-xs mt-0.5">Annual Carnival • 4 Days of Non-stop Campus Matches</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                <MapPin className="w-5 h-5 text-orange-400 mt-0.5" />
                <div>
                  <h5 className="font-space font-bold text-white uppercase text-xs tracking-wider">Venue</h5>
                  <p className="text-neutral-400 text-xs mt-0.5">Government Engineering College, Vaishali Grounds & SAC Arenas</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                <ShieldCheck className="w-5 h-5 text-orange-400 mt-0.5" />
                <div>
                  <h5 className="font-space font-bold text-white uppercase text-xs tracking-wider">Eligibility & Rules</h5>
                  <p className="text-neutral-400 text-xs mt-0.5">Open to all enrolled students and faculty members with valid institutional ID.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null;
}
