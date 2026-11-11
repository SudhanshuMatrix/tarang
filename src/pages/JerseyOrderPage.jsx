import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  QrCode,
  Upload,
  CheckCircle,
  AlertCircle,
  Shirt,
  Hash,
  User,
  Phone,
  Mail,
  BookOpen,
  GraduationCap,
  CreditCard,
  Smartphone,
  X,
  Flame,
  ChevronRight,
  Loader2,
  ImageIcon,
  ShieldCheck,
  Lock
} from 'lucide-react';
import { useSiteSettings } from '../utils/useSiteSettings';
import { getNowInIST, formatJerseyTime } from '../utils/timeFormat';

const JERSEY_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
const DEPARTMENTS = [
  'Computer Science & Engineering (CSE)',
  'CSE (Internet of Things)',
  'Electronics & Communication Engineering (ECE)',
  'ECE (Advanced Communication Technology)',
  'Electrical Engineering (EE)',
  'Mechanical Engineering',
  'Civil Engineering',
  'Mathematics & Computing (MNC)',
  'Food Technology & Management (FTM)',
  'Faculty / Staff',
];
const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Faculty / Staff'];
const CATEGORIES = ['Men (Boys)', 'Women (Girls)', 'Faculty / Discipline'];

const STEPS = ['Scan & Pay', 'Fill Details', 'Confirmed'];

function ProgressBar({ step }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-8 select-none">
      {STEPS.map((s, i) => (
        <React.Fragment key={s}>
          <div className="flex flex-col items-center gap-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-space font-black text-xs border-2 transition-all duration-300
              ${i < step ? 'bg-emerald-500 border-emerald-500 text-black' :
                i === step ? 'bg-amber-400 border-amber-400 text-black' :
                'bg-transparent border-white/20 text-neutral-500'}`}>
              {i < step ? <CheckCircle className="w-4 h-4" /> : i + 1}
            </div>
            <span className={`text-[10px] font-space uppercase tracking-wide whitespace-nowrap
              ${i === step ? 'text-amber-300' : i < step ? 'text-emerald-400' : 'text-neutral-600'}`}>
              {s}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div className={`h-[2px] w-10 sm:w-16 mx-1 mt-[-12px] transition-all duration-500
              ${i < step ? 'bg-emerald-500' : 'bg-white/10'}`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

export default function JerseyOrderPage({ onBack = () => {} }) {
  const { settings } = useSiteSettings();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '',
    rollNo: '',
    department: '',
    year: '',
    category: '',
    phone: '',
    email: '',
    jerseySize: '',
    jerseyName: '',
    jerseyNumber: '',
    transactionId: '',
    paymentApp: 'PhonePe',
    screenshotFile: null,
    screenshotPreview: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const fileRef = useRef(null);

  const setField = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    setErrors(e => ({ ...e, [key]: '' }));
  };

  const handleFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors(e => ({ ...e, screenshotFile: 'Only image files are allowed (JPG, PNG, WEBP).' }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors(e => ({ ...e, screenshotFile: 'Image too large (max 5MB). Please compress and re-upload.' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setForm(f => ({ ...f, screenshotFile: file, screenshotPreview: ev.target.result }));
      setErrors(e => ({ ...e, screenshotFile: '' }));
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required.';
    if (!form.rollNo.trim()) e.rollNo = 'College Roll Number / Staff ID is required.';
    if (!form.department) e.department = 'Please select your department.';
    if (!form.year) e.year = 'Please select your year.';
    if (!form.category) e.category = 'Please select your category.';
    if (!form.phone.trim() || !/^[6-9]\d{9}$/.test(form.phone.trim())) e.phone = 'Enter a valid 10-digit Indian mobile number.';
    if (!form.jerseySize) e.jerseySize = 'Please select a jersey size.';
    if (!form.jerseyName.trim()) e.jerseyName = 'Enter the name to print on jersey (max 12 chars).';
    else if (form.jerseyName.trim().length > 12) e.jerseyName = 'Max 12 characters allowed for jersey print.';
    if (!form.jerseyNumber.trim()) e.jerseyNumber = 'Enter your preferred jersey number (1–99).';
    if (!form.transactionId.trim()) e.transactionId = 'UPI Transaction ID / Reference number is required.';
    if (!form.screenshotFile) e.screenshotFile = 'Please upload your payment screenshot.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!settings.jerseyPurchase) {
      setSubmitError('Official jersey purchases are currently closed by the tournament organizers.');
      return;
    }
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstKey = Object.keys(errs)[0];
      document.getElementById(`field-${firstKey}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    try {
      // 1. Upload screenshot to Supabase Storage if available, fallback to compressed preview URL
      let screenshotUrl = form.screenshotPreview || '';
      try {
        if (form.screenshotFile) {
          const imgData = new FormData();
          imgData.append('file', form.screenshotFile);
          imgData.append('folder', 'jersey-screenshots');

          const uploadRes = await fetch('/api/upload', {
            method: 'POST',
            body: imgData,
          });
          if (uploadRes.ok) {
            const uploadJson = await uploadRes.json();
            if (uploadJson.url) {
              screenshotUrl = uploadJson.url;
            }
          }
        }
      } catch (uploadErr) {
        console.warn('Upload to storage endpoint failed, using base64 storage fallback:', uploadErr);
      }

      // 2. Submit order
      const payload = {
        name: form.name.trim(),
        rollNo: form.rollNo.trim(),
        department: form.department,
        year: form.year,
        category: form.category,
        phone: form.phone.trim(),
        email: form.email.trim(),
        jerseySize: form.jerseySize,
        jerseyName: form.jerseyName.trim().toUpperCase(),
        jerseyNumber: form.jerseyNumber.trim(),
        transactionId: form.transactionId.trim(),
        paymentApp: form.paymentApp,
        screenshotUrl,
        amount: 399,
        timestamp: getNowInIST(),
        createdAt: new Date().toISOString(),
      };

      const res = await fetch('/api/jersey-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Submission failed. Please try again.');
      }

      // Store in localStorage as backup
      try {
        const local = JSON.parse(localStorage.getItem('tarang_jersey_orders') || '[]');
        local.unshift(data.order);
        localStorage.setItem('tarang_jersey_orders', JSON.stringify(local));
      } catch (e) {}

      setSubmitted(data.order);
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err.message || 'Something went wrong. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls = (key) =>
    `w-full px-4 py-3 rounded-xl bg-black/60 border text-white text-sm font-space placeholder-neutral-500 focus:outline-none transition-colors ${
      errors[key] ? 'border-red-500/70 focus:border-red-400' : 'border-white/15 focus:border-amber-400'
    }`;

  const labelCls = 'block text-[11px] sm:text-xs font-space font-bold uppercase tracking-wider text-neutral-300 mb-1.5';

  // ── STEP 0: QR Code + Scan & Pay ──
  if (step === 0) {
    return (
      <div className="min-h-screen bg-[#030305] text-white flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-30 bg-black/90 border-b border-amber-500/20 backdrop-blur-xl px-4 py-3 flex items-center gap-3">
          <button onClick={onBack} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 transition-all cursor-pointer">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-space font-black text-sm sm:text-base uppercase tracking-tight text-white">
              Jersey <span className="text-amber-400">Order & Payment</span>
            </h1>
            <p className="text-[10px] font-outfit text-neutral-500">Official TARANG 4.0 Sports Jersey — ₹399</p>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-start py-10 px-4">
          <div className="w-full max-w-sm">
            <ProgressBar step={step} />

            {!settings.jerseyPurchase && (
              <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/40 flex items-start gap-3 mb-5">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-space font-bold text-xs uppercase tracking-wider text-red-300">
                    Jersey Orders Currently Closed
                  </h3>
                  <p className="font-outfit text-xs text-neutral-300 mt-1">
                    Official tournament jersey purchases are temporarily paused by the Sports Council.
                  </p>
                </div>
              </div>
            )}

            {/* QR Card */}
            <div className="relative rounded-3xl overflow-hidden border border-amber-500/40 bg-[#0c0d16] shadow-[0_0_60px_rgba(255,140,0,0.2)] mb-6">
              <div className="h-1 w-full bg-gradient-to-r from-orange-600 via-amber-400 to-yellow-400" />

              <div className="p-6 text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30">
                  <QrCode className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-[11px] font-space font-bold uppercase tracking-wider text-amber-300">Scan to Pay ₹399</span>
                </div>

                {/* QR Image */}
                <div className="flex items-center justify-center">
                  <div className="relative rounded-2xl overflow-hidden border-2 border-amber-500/30 shadow-[0_0_30px_rgba(255,140,0,0.15)] bg-white p-2">
                    <img
                      src="/jersey-payment-qr.jpg"
                      alt="PhonePe UPI QR Code — Gautam Singh — Scan to pay ₹399"
                      className="w-56 h-auto object-contain"
                      draggable={false}
                    />
                  </div>
                </div>

                {/* Payee Info */}
                <div className="space-y-1">
                  <p className="font-space font-black text-lg text-white">Gautam Singh</p>
                  <p className="font-outfit text-xs text-neutral-400">PhonePe / BHIM UPI • Terminal 1-Q22595662</p>
                  <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/25">
                    <Smartphone className="w-3.5 h-3.5 text-orange-400" />
                    <span className="text-[11px] font-space text-orange-200">Any UPI App: PhonePe, GPay, Paytm, BHIM</span>
                  </div>
                </div>

                {/* Amount Badge */}
                <div className="flex items-center justify-center gap-3">
                  <div className="px-5 py-2 rounded-xl bg-amber-400/10 border border-amber-400/30">
                    <span className="font-space font-black text-2xl text-amber-300">₹399</span>
                    <span className="text-xs text-neutral-400 font-outfit ml-2">/ jersey</span>
                  </div>
                </div>

                {/* Instructions */}
                <div className="text-left space-y-2 text-xs font-outfit text-neutral-300 p-3 rounded-xl bg-white/[0.03] border border-white/10">
                  {[
                    'Open any UPI app and scan the QR code above.',
                    'Enter amount ₹399 exactly and complete payment.',
                    'Note down / screenshot the Transaction ID shown after payment.',
                    'Click "I\'ve Paid — Fill Details" button below.',
                  ].map((t, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center font-space font-bold text-[10px]">{i + 1}</span>
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* CTA */}
            {settings.jerseyPurchase ? (
              <button
                onClick={() => { setStep(1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 hover:from-orange-400 hover:to-amber-300 text-black font-space font-black text-sm uppercase tracking-wider shadow-[0_0_30px_rgba(255,140,0,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Flame className="w-4 h-4 text-black shrink-0" />
                <span>I've Paid — Fill Details</span>
                <ChevronRight className="w-4 h-4 text-black shrink-0" />
              </button>
            ) : (
              <div className="space-y-3">
                <button
                  type="button"
                  disabled
                  className="w-full py-4 rounded-xl bg-neutral-900 border border-red-500/40 text-red-400 font-space font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-not-allowed opacity-80"
                >
                  <Lock className="w-4 h-4" />
                  <span>Jersey Orders Closed</span>
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 font-space font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Home</span>
                </button>
              </div>
            )}
            <p className="text-center text-[10px] font-outfit text-neutral-500 mt-3">
              Payment screenshot + Transaction ID will be verified by the Sports Desk.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ── STEP 2: Confirmed ──
  if (step === 2 && submitted) {
    return (
      <div className="min-h-screen bg-[#030305] text-white flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-6">
          <div className="relative rounded-3xl overflow-hidden border border-emerald-500/40 bg-[#0c0d16] shadow-[0_0_60px_rgba(16,185,129,0.2)]">
            <div className="h-1 w-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-teal-400" />
            <div className="p-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle className="w-8 h-8" />
              </div>
              <div>
                <h2 className="font-space font-black text-xl uppercase text-white">Order Submitted!</h2>
                <p className="font-outfit text-sm text-neutral-400 mt-1">Your jersey order is pending verification by the Sports Desk.</p>
              </div>
              <div className="p-4 rounded-xl bg-black/60 border border-white/10 text-left space-y-2 text-xs font-outfit">
                <div className="flex justify-between">
                  <span className="text-neutral-400">Order ID</span>
                  <span className="font-space font-bold text-amber-300">{submitted.orderId}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-neutral-400">Order Placed</span>
                  <span className="text-neutral-300 font-mono text-[11px]">
                    {formatJerseyTime(submitted.timestamp, submitted.createdAt, 'Asia/Kolkata')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Name</span>
                  <span className="text-white">{submitted.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Jersey Name</span>
                  <span className="text-white font-bold">{submitted.jerseyName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Jersey No.</span>
                  <span className="text-white font-bold">#{submitted.jerseyNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Size</span>
                  <span className="text-white">{submitted.jerseySize}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Amount</span>
                  <span className="text-emerald-400 font-bold">₹{submitted.amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Status</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-space font-bold uppercase">
                    {submitted.paymentStatus}
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs font-outfit text-amber-200">
                <ShieldCheck className="w-4 h-4 inline mr-1.5 text-amber-400" />
                Collect your jersey at the <strong>GECV Sports Council Desk</strong> after verification confirmation.
              </div>
            </div>
          </div>
          <button
            onClick={onBack}
            className="w-full py-3 rounded-xl bg-white/5 border border-white/15 text-neutral-300 font-space text-xs uppercase tracking-wider hover:bg-white/10 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  // ── STEP 1: Fill Details Form ──
  return (
    <div className="min-h-screen bg-[#030305] text-white flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-black/90 border-b border-amber-500/20 backdrop-blur-xl px-4 py-3 flex items-center gap-3">
        <button onClick={() => setStep(0)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 transition-all cursor-pointer">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="font-space font-black text-sm sm:text-base uppercase tracking-tight text-white">
            Jersey <span className="text-amber-400">Order Form</span>
          </h1>
          <p className="text-[10px] font-outfit text-neutral-500">Complete all fields to submit your payment</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center py-8 px-4">
        <div className="w-full max-w-lg">
          <ProgressBar step={step} />

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* ── Personal Info Section ── */}
            <div className="rounded-2xl bg-black/40 border border-white/10 p-5 space-y-4">
              <h3 className="font-space font-bold text-xs uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <User className="w-3.5 h-3.5" /> Personal Information
              </h3>

              {/* Name */}
              <div id="field-name">
                <label className={labelCls}>Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Rohit Kumar Singh"
                  value={form.name}
                  onChange={e => setField('name', e.target.value)}
                  className={inputCls('name')}
                  maxLength={60}
                />
                {errors.name && <p className="text-red-400 text-[11px] mt-1 font-outfit">{errors.name}</p>}
              </div>

              {/* Roll No */}
              <div id="field-rollNo">
                <label className={labelCls}>College Roll Number / Staff ID *</label>
                <input
                  type="text"
                  placeholder="e.g. 23105128014"
                  value={form.rollNo}
                  onChange={e => setField('rollNo', e.target.value)}
                  className={inputCls('rollNo')}
                  maxLength={20}
                />
                {errors.rollNo && <p className="text-red-400 text-[11px] mt-1 font-outfit">{errors.rollNo}</p>}
              </div>

              {/* Department */}
              <div id="field-department">
                <label className={labelCls}>Department / Branch *</label>
                <select
                  value={form.department}
                  onChange={e => setField('department', e.target.value)}
                  className={inputCls('department') + ' cursor-pointer'}
                >
                  <option value="">— Select Department —</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d} className="bg-neutral-900">{d}</option>)}
                </select>
                {errors.department && <p className="text-red-400 text-[11px] mt-1 font-outfit">{errors.department}</p>}
              </div>

              {/* Year + Category */}
              <div className="grid grid-cols-2 gap-3">
                <div id="field-year">
                  <label className={labelCls}>Year *</label>
                  <select
                    value={form.year}
                    onChange={e => setField('year', e.target.value)}
                    className={inputCls('year') + ' cursor-pointer'}
                  >
                    <option value="">— Select —</option>
                    {YEARS.map(y => <option key={y} value={y} className="bg-neutral-900">{y}</option>)}
                  </select>
                  {errors.year && <p className="text-red-400 text-[11px] mt-1 font-outfit">{errors.year}</p>}
                </div>
                <div id="field-category">
                  <label className={labelCls}>Category *</label>
                  <select
                    value={form.category}
                    onChange={e => setField('category', e.target.value)}
                    className={inputCls('category') + ' cursor-pointer'}
                  >
                    <option value="">— Select —</option>
                    {CATEGORIES.map(c => <option key={c} value={c} className="bg-neutral-900">{c}</option>)}
                  </select>
                  {errors.category && <p className="text-red-400 text-[11px] mt-1 font-outfit">{errors.category}</p>}
                </div>
              </div>

              {/* Phone + Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div id="field-phone">
                  <label className={labelCls}><Phone className="w-3 h-3 inline mr-1" />Phone *</label>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={form.phone}
                    onChange={e => setField('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className={inputCls('phone')}
                  />
                  {errors.phone && <p className="text-red-400 text-[11px] mt-1 font-outfit">{errors.phone}</p>}
                </div>
                <div>
                  <label className={labelCls}><Mail className="w-3 h-3 inline mr-1" />Email (optional)</label>
                  <input
                    type="email"
                    placeholder="your@email.com"
                    value={form.email}
                    onChange={e => setField('email', e.target.value)}
                    className={inputCls('email')}
                  />
                </div>
              </div>
            </div>

            {/* ── Jersey Customization Section ── */}
            <div className="rounded-2xl bg-black/40 border border-amber-500/20 p-5 space-y-4">
              <h3 className="font-space font-bold text-xs uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <Shirt className="w-3.5 h-3.5" /> Jersey Customization
              </h3>

              {/* Size */}
              <div id="field-jerseySize">
                <label className={labelCls}>Jersey Size *</label>
                <div className="flex flex-wrap gap-2">
                  {JERSEY_SIZES.map(sz => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setField('jerseySize', sz)}
                      className={`px-3.5 py-2 rounded-xl font-space font-bold text-xs uppercase tracking-wider border transition-all cursor-pointer
                        ${form.jerseySize === sz
                          ? 'bg-amber-400 border-amber-400 text-black shadow-[0_0_15px_rgba(255,180,0,0.4)]'
                          : 'bg-black/40 border-white/15 text-neutral-300 hover:border-amber-500/50'}`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
                {errors.jerseySize && <p className="text-red-400 text-[11px] mt-1 font-outfit">{errors.jerseySize}</p>}
              </div>

              {/* Jersey Name + Number */}
              <div className="grid grid-cols-2 gap-3">
                <div id="field-jerseyName">
                  <label className={labelCls}><User className="w-3 h-3 inline mr-1" />Name on Jersey * <span className="text-neutral-500 normal-case font-outfit font-normal">(max 12)</span></label>
                  <input
                    type="text"
                    placeholder="e.g. ROHIT"
                    value={form.jerseyName}
                    onChange={e => setField('jerseyName', e.target.value.toUpperCase().slice(0, 12))}
                    className={inputCls('jerseyName') + ' uppercase font-black tracking-widest'}
                    maxLength={12}
                  />
                  {errors.jerseyName && <p className="text-red-400 text-[11px] mt-1 font-outfit">{errors.jerseyName}</p>}
                  <p className="text-neutral-500 text-[10px] mt-1 font-outfit">{form.jerseyName.length}/12 chars</p>
                </div>
                <div id="field-jerseyNumber">
                  <label className={labelCls}><Hash className="w-3 h-3 inline mr-1" />Jersey Number *</label>
                  <input
                    type="number"
                    placeholder="e.g. 10"
                    min={1}
                    max={99}
                    value={form.jerseyNumber}
                    onChange={e => setField('jerseyNumber', e.target.value)}
                    className={inputCls('jerseyNumber')}
                  />
                  {errors.jerseyNumber && <p className="text-red-400 text-[11px] mt-1 font-outfit">{errors.jerseyNumber}</p>}
                </div>
              </div>
            </div>

            {/* ── Payment Details Section ── */}
            <div className="rounded-2xl bg-black/40 border border-emerald-500/20 p-5 space-y-4">
              <h3 className="font-space font-bold text-xs uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                <CreditCard className="w-3.5 h-3.5" /> Payment Verification
              </h3>

              {/* Amount notice */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <span className="text-xs font-outfit text-emerald-200">Amount Paid to Gautam Singh (PhonePe)</span>
                <span className="font-space font-black text-lg text-emerald-300">₹399</span>
              </div>

              {/* Payment App */}
              <div>
                <label className={labelCls}>Payment App Used *</label>
                <div className="flex flex-wrap gap-2">
                  {['PhonePe', 'Google Pay', 'Paytm', 'BHIM', 'Other UPI'].map(app => (
                    <button
                      key={app}
                      type="button"
                      onClick={() => setField('paymentApp', app)}
                      className={`px-3 py-2 rounded-xl font-space font-bold text-[11px] uppercase tracking-wider border transition-all cursor-pointer
                        ${form.paymentApp === app
                          ? 'bg-emerald-500/30 border-emerald-500/60 text-emerald-200'
                          : 'bg-black/40 border-white/15 text-neutral-300 hover:border-emerald-500/40'}`}
                    >
                      {app}
                    </button>
                  ))}
                </div>
              </div>

              {/* Transaction ID */}
              <div id="field-transactionId">
                <label className={labelCls}><CreditCard className="w-3 h-3 inline mr-1" />UPI Transaction ID / Reference No. *</label>
                <input
                  type="text"
                  placeholder="e.g. 405612345678 or T2026xxxx"
                  value={form.transactionId}
                  onChange={e => setField('transactionId', e.target.value.trim())}
                  className={inputCls('transactionId') + ' font-mono tracking-wider'}
                />
                {errors.transactionId && <p className="text-red-400 text-[11px] mt-1 font-outfit">{errors.transactionId}</p>}
                <p className="text-neutral-500 text-[10px] mt-1 font-outfit">Found in your UPI app after payment confirmation.</p>
              </div>

              {/* Screenshot Upload */}
              <div id="field-screenshotFile">
                <label className={labelCls}><ImageIcon className="w-3 h-3 inline mr-1" />Payment Screenshot *</label>

                {form.screenshotPreview ? (
                  <div className="relative rounded-xl overflow-hidden border border-emerald-500/40">
                    <img
                      src={form.screenshotPreview}
                      alt="Payment screenshot preview"
                      className="w-full max-h-56 object-contain bg-black/40"
                    />
                    <button
                      type="button"
                      onClick={() => setForm(f => ({ ...f, screenshotFile: null, screenshotPreview: '' }))}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 border border-white/20 flex items-center justify-center text-neutral-300 hover:text-red-400 cursor-pointer transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <div className="absolute bottom-0 inset-x-0 p-2 bg-black/70 text-center">
                      <span className="text-[10px] text-emerald-300 font-space">✓ Screenshot selected — {(form.screenshotFile.size / 1024).toFixed(0)} KB</span>
                    </div>
                  </div>
                ) : (
                  <label
                    htmlFor="screenshot-upload"
                    className={`flex flex-col items-center justify-center gap-3 p-6 rounded-xl border-2 border-dashed cursor-pointer transition-all
                      ${errors.screenshotFile ? 'border-red-500/50 bg-red-500/5' : 'border-white/15 bg-black/30 hover:border-amber-400/50 hover:bg-amber-500/5'}`}
                  >
                    <Upload className="w-8 h-8 text-neutral-500" />
                    <div className="text-center">
                      <p className="text-sm font-space text-neutral-300">Click to upload screenshot</p>
                      <p className="text-[11px] font-outfit text-neutral-500 mt-0.5">JPG, PNG, WEBP — max 5MB</p>
                    </div>
                    <input
                      id="screenshot-upload"
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => handleFile(e.target.files[0])}
                    />
                  </label>
                )}
                {errors.screenshotFile && <p className="text-red-400 text-[11px] mt-1 font-outfit">{errors.screenshotFile}</p>}
              </div>
            </div>

            {/* Submit Error */}
            {submitError && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-red-300 text-xs font-outfit">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Submit Button */}
            {settings.jerseyPurchase ? (
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 hover:from-orange-400 hover:to-amber-300 text-black font-space font-black text-sm uppercase tracking-wider shadow-[0_0_30px_rgba(255,140,0,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>Submitting Order...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <span>Submit Jersey Order</span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="w-full py-4 rounded-xl bg-neutral-900 border border-red-500/40 text-red-400 font-space font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-not-allowed opacity-80"
              >
                <Lock className="w-4 h-4" />
                <span>Jersey Purchases Paused by Admin</span>
              </button>
            )}

            <p className="text-center text-[10px] font-outfit text-neutral-500 pb-6">
              Your order will be verified by the Sports Desk. Collect jersey at GECV Sports Council Desk after confirmation.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
