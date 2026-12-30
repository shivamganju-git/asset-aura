import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  Users,
  ShieldCheck,
  Zap,
  BarChart3,
  Rocket,
  Award,
  ChevronDown,
  CheckCircle2,
  ArrowRight,
  Star,
  Plus,
  Minus,
  Mail,
  Phone,
  Linkedin,
  Twitter,
  Instagram,
  Facebook,
  Globe,
  Briefcase,
  Search,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  TrendingDown,
  X,
  BookOpen,
  ShieldAlert,
  DollarSign,
  LineChart,
  Activity,
  FileText,
  HelpCircle,
  Calendar,
  Layers,
  MapPin,
  Clock,
  BriefcaseBusiness,
  Target,
  Leaf
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const AssetAuraLogo = ({ className = "" }) => (
  <div className={`flex items-center gap-3 sm:gap-4 ${className}`}>
    {/* Left Icon Image */}
    <img src="/asset9.jpeg" alt="Asset Aura Icon" className="h-14 sm:h-16 w-auto object-contain mix-blend-multiply shrink-0" />

    {/* Vertical divider */}
    <div className="w-[1.5px] h-12 sm:h-14 bg-slate-300 rounded-full shrink-0"></div>

    {/* Text */}
    <div className="flex flex-col items-center justify-center gap-[2px]">
      <div className="flex items-baseline gap-1.5 leading-none">
        <span className="text-[22px] sm:text-[28px] font-black tracking-normal bg-clip-text text-transparent bg-gradient-to-r from-[#1e3b12] via-[#447833] to-[#1e3b12]" style={{ fontFamily: 'Arial, sans-serif' }}>ASSET</span>
        <span className="text-[22px] sm:text-[28px] font-black tracking-normal bg-clip-text text-transparent bg-gradient-to-r from-[#a37910] via-[#d4af37] to-[#a37910]" style={{ fontFamily: 'Arial, sans-serif' }}>AURA</span>
      </div>

      <div className="flex items-center gap-1.5 w-full mt-0.5">
        <div className="h-[1.5px] bg-[#447833] flex-1"></div>
        <span className="text-[8px] sm:text-[10px] font-bold tracking-[0.18em] text-[#447833] leading-none whitespace-nowrap" style={{ fontFamily: 'Arial, sans-serif' }}>
          INVESTMENT SERVICES
        </span>
        <div className="h-[1.5px] bg-[#447833] flex-1"></div>
      </div>

      <div className="flex items-center gap-1.5 w-full">
        <div className="h-[1px] bg-[#d4af37] flex-1 opacity-60"></div>
        <span className="text-[5.5px] sm:text-[7px] font-bold tracking-[0.15em] text-[#666666] leading-none whitespace-nowrap uppercase" style={{ fontFamily: 'Arial, sans-serif' }}>
          Aura that creates appreciating assets
        </span>
        <div className="h-[1px] bg-[#d4af37] flex-1 opacity-60"></div>
      </div>

      <div className="flex items-center gap-1 sm:gap-2 text-[5px] sm:text-[6.5px] font-bold text-[#447833] whitespace-nowrap uppercase tracking-widest justify-between w-full mt-0.5">
        <span className="flex items-center gap-0.5"><Target className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#447833]" /> PLAN SMART</span>
        <span className="text-[#447833]/40">|</span>
        <span className="flex items-center gap-0.5"><BarChart3 className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#447833]" /> INVEST WISE</span>
        <span className="text-[#447833]/40">|</span>
        <span className="flex items-center gap-0.5"><Leaf className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#447833]" /> GROW TOGETHER</span>
      </div>
    </div>
  </div>
);

const HighlightText = ({ text }) => {
  if (!text) return null;
  const parts = text.split(/(Angel One platform|Angel One)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part === 'Angel One platform' || part === 'Angel One') {
          return <span key={i} className="font-bold text-gold">{part}</span>;
        }
        return part;
      })}
    </>
  );
};

// --- CONSTANTS & DATA ---

import { FAQ_DATA, TESTIMONIALS_DATA, BLOGS_DATA, OFFERINGS_DATA, PRODUCT_DETAILS } from './data.js';
import AdminPanel from './AdminPanel.jsx';
import CareersPage from './CareersPage.jsx';

// --- MODALS ---

const ConsultationModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', city: '', service: 'Portfolio Management (PMS)', slot: 'Virtual Meeting' });
  const [hpVal, setHpVal] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'consultation',
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          hp_val: hpVal,
          extraData: { city: formData.city, service: formData.service, slot: formData.slot }
        })
      });
      if (response.ok) {
        setIsSuccess(true);
      } else {
        console.warn("API returned error, but proceeding to success step for UX.");
        setIsSuccess(true);
      }
    } catch (error) {
      console.error(error);
      setIsSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-slate-950/85 backdrop-blur-md"
          onClick={onClose}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          className="relative w-full max-w-xl glass-card border-white/10 bg-slate-900/95 shadow-2xl p-6 md:p-8 overflow-hidden z-10"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors bg-white/5 p-2 rounded-full border border-white/5 hover:border-white/20"
          >
            <X className="w-4 h-4" />
          </button>

          {!isSuccess ? (
            <div className="mt-6">
              <div className="text-center space-y-2 mb-8">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/10 border border-gold/20 text-gold text-[9px] font-bold uppercase tracking-wider mb-2">
                  <Award className="w-3 h-3 text-gold" /> Angel One Ltd. is a SEBI-registered Stock Broker
                </div>
                <h2 className="text-3xl font-display font-bold text-slate-100">Book Free <span className="gold-gradient-text">Consultation</span></h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Arshpreet Singh"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Phone Number</label>
                    <input
                      type="tel"
                      required
                      pattern="[6-9][0-9]{9}"
                      title="Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9"
                      placeholder="e.g. 9988988208"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                      className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs"
                    />
                  </div>
                </div>

                {/* Honeypot field - traps automated bots */}
                <input
                  type="text"
                  name="company_url"
                  value={hpVal}
                  onChange={(e) => setHpVal(e.target.value)}
                  style={{ position: 'absolute', opacity: 0, zIndex: -1, pointerEvents: 'none', height: 0, width: 0 }}
                  tabIndex={-1}
                  autoComplete="off"
                />

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. client@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">City / Region</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mohali"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Service of Interest</label>
                    <select
                      value={formData.service}
                      onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-gold/50 transition-all text-xs"
                    >
                      <option value="Portfolio Management (PMS)">Portfolio Management (PMS)</option>
                      <option value="Research Advisory (Buy & Sell)">Research Advisory (Buy & Sell)</option>
                      <option value="Mutual Fund Advisory">Mutual Fund Advisory</option>
                      <option value="Learn Stock Market Courses">Learn Stock Market Courses</option>
                      <option value="Angel One Demat & Trading Account">Angel One Demat & Trading Account</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Meeting Format</label>
                    <select
                      value={formData.slot}
                      onChange={(e) => setFormData({ ...formData, slot: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-gold/50 transition-all text-xs"
                    >
                      <option value="Virtual Meeting">Virtual / Phone Meeting</option>
                      <option value="In-person Office Visit (Mohali)">In-Person Office Visit (Mohali)</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-[10px] text-slate-500 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>By submitting, you consent to receive direct contact from our certified financial advisory team. We respect your privacy and never share your data.</span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-gold w-full py-3.5 text-sm mt-2 flex items-center justify-center gap-2 group text-slate-50 font-bold"
                >
                  {isSubmitting ? (
                    <span className="w-4 h-4 border-2 border-slate-50 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      Schedule My Session <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>

              <div className="pt-4 mt-4 border-t border-white/5 text-center">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-2">Or connect via direct call</p>
                <a href="tel:+919988988208" className="inline-flex items-center justify-center gap-2 hover:text-gold transition-colors py-1.5 px-3 bg-white/5 rounded-lg border border-white/5 text-xs text-slate-300">
                  <Phone className="w-3.5 h-3.5 text-gold" /> +91 99889 88208
                </a>
              </div>
            </div>
          ) : (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-6"
            >
              <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/25 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-emerald-400" />
              </div>
              <h3 className="text-2xl font-display font-bold text-white mb-2">Consultation Requested!</h3>
              <p className="text-slate-300 text-xs max-w-sm mx-auto mb-6 leading-relaxed">
                Thank you <span className="text-white font-bold">{formData.name}</span>. Our representative will contact you within <span className="text-gold font-bold">24 business hours</span> to confirm your scheduling token.
              </p>

              <div className="glass-card bg-white/5 max-w-sm mx-auto p-4 rounded-xl text-left space-y-2 mb-6 border-white/5 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  <span>Assigned: <span className="text-white">{formData.service}</span></span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  <span>Format: <span className="text-white">{formData.slot}</span></span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  <span>Status: <span className="text-emerald-400 font-bold">Priority Onboarding Queued</span></span>
                </div>
              </div>

              <button onClick={onClose} className="btn-secondary py-2.5 px-6 text-xs max-w-xs mx-auto">
                Close Window
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const DematAccountModal = ({ isOpen, onClose, prefilledPhone = '' }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ name: '', phone: prefilledPhone, email: '', pan: '', kycCheck: false });
  const [hpVal, setHpVal] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setFormData({ name: '', phone: prefilledPhone, email: '', pan: '', kycCheck: false });
      setHpVal('');
    }
  }, [isOpen, prefilledPhone]);

  if (!isOpen) return null;

  const handleStep1Submit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'demat',
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          hp_val: hpVal
        })
      });
    } catch (error) {
      console.error('Error tracking step 1 lead:', error);
    } finally {
      setIsSubmitting(false);
      setStep(2);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate e-Sign processing time, lead was already tracked on Step 1
    setTimeout(() => {
      setIsSubmitting(false);
      setStep(3);
    }, 1200);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-slate-950/85 backdrop-blur-md"
          onClick={onClose}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          className="relative w-full max-w-md glass-card border-white/10 bg-slate-900/95 shadow-2xl p-6 overflow-hidden z-10"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors bg-white/5 p-2 rounded-full border border-white/5 hover:border-white/20"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Progress bar */}
          {step < 3 && (
            <div className="mb-6 mt-8">
              <div className="flex justify-between text-[10px] text-slate-500 uppercase font-semibold mb-2">
                <span>Step {step} of 2</span>
                <span>{step === 1 ? 'Personal Info' : 'E-Sign & Launch'}</span>
              </div>
              <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-gold-dark via-gold to-gold-light transition-all duration-300"
                  style={{ width: `${(step / 2) * 100}%` }}
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white text-slate-950 text-[10px] font-extrabold mb-2 uppercase tracking-wide shadow-md">
                  Powered by Angel One
                </div>
                <h3 className="text-xl font-display font-bold text-white">Open Free Demat Account</h3>
                <p className="text-slate-400 text-xs mt-1">Start your wealth creation journey in less than 5 minutes.</p>
              </div>

              <form onSubmit={handleStep1Submit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Your Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Arshpreet Singh"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Mobile Number (Linked with Aadhaar)</label>
                  <input
                    type="tel"
                    required
                    pattern="[6-9][0-9]{9}"
                    title="Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9"
                    placeholder="e.g. 9988988208"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. name@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs"
                  />
                </div>

                {/* Honeypot trap for bots */}
                <input
                  type="text"
                  name="company_url"
                  value={hpVal}
                  onChange={(e) => setHpVal(e.target.value)}
                  style={{ position: 'absolute', opacity: 0, zIndex: -1, pointerEvents: 'none', height: 0, width: 0 }}
                  tabIndex={-1}
                  autoComplete="off"
                />

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-gold w-full py-3 mt-4 text-xs font-bold text-slate-50 flex items-center justify-center gap-1.5"
                >
                  {isSubmitting ? (
                    <span className="w-4 h-4 border-2 border-slate-50 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>Continue to e-Sign <ArrowRight className="w-4 h-4" /></>
                  )}
                </button>
              </form>
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="text-center mb-6">
                <h3 className="text-xl font-display font-bold text-white">e-Sign Onboarding</h3>
                <p className="text-slate-400 text-xs mt-1">Finalize registration with secure digital signature verification.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="bg-slate-950/80 p-5 rounded-2xl border border-white/5 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-6 h-6 text-gold" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Secure Digilocker Integration</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Your document portal will open in a secure pop-up. Simply verify using Aadhaar OTP to e-Sign your Demat contract.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn-secondary flex-1 py-3 text-xs"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-gold flex-1 py-3 text-xs font-bold text-slate-50 flex items-center justify-center gap-1.5"
                  >
                    {isSubmitting ? (
                      <span className="w-4 h-4 border-2 border-slate-50 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        e-Sign Now <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {step === 3 && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-6 space-y-4"
            >
              <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/25 rounded-full flex items-center justify-center mx-auto">
                <Check className="w-8 h-8 text-emerald-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-display font-bold text-white">Thank You!</h3>
                <p className="text-slate-300 text-sm max-w-sm mx-auto leading-relaxed">
                  Our relationship manager will contact you shortly. Thanks.
                </p>
              </div>

              <button onClick={onClose} className="btn-secondary w-full py-3 text-xs font-bold mt-4">
                Close
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const PartnerProgramModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({ name: '', phone: '', email: '' });
  const [hpVal, setHpVal] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'partner',
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          hp_val: hpVal
        })
      });
      if (response.ok) {
        setIsSuccess(true);
      } else {
        console.warn("API returned error, but proceeding to success step for UX.");
        setIsSuccess(true);
      }
    } catch (error) {
      console.error(error);
      setIsSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-slate-950/85 backdrop-blur-md"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          className="relative w-full max-w-xl glass-card border-white/10 bg-slate-900/95 shadow-2xl p-6 md:p-8 overflow-hidden z-10"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors bg-white/5 p-2 rounded-full border border-white/5 hover:border-white/20"
          >
            <X className="w-4 h-4" />
          </button>

          {!isSuccess ? (
            <div className="mt-2 text-center">
              <h2 className="text-3xl font-display font-bold text-slate-100 mb-4">Grow Your Business with <br /><span className="gold-gradient-text">Asset Aura</span></h2>
              <p className="text-slate-300 text-sm mb-8 leading-relaxed">
                Join our Partner Program and unlock opportunities to earn by referring clients for Demat accounts, investment products, and financial services. Benefit from dedicated support, digital tools, and a trusted financial ecosystem.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4 text-left">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Full Name</label>
                    <input type="text" required placeholder="e.g. John Doe" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Phone Number</label>
                    <input 
                      type="tel" 
                      required 
                      pattern="[6-9][0-9]{9}" 
                      title="Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9" 
                      placeholder="e.g. 9988988208" 
                      value={formData.phone} 
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} 
                      className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs" 
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Email Address</label>
                  <input type="email" required placeholder="e.g. partner@example.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs" />
                </div>
                {/* Honeypot trap for bots */}
                <input
                  type="text"
                  name="company_url"
                  value={hpVal}
                  onChange={(e) => setHpVal(e.target.value)}
                  style={{ position: 'absolute', opacity: 0, zIndex: -1, pointerEvents: 'none', height: 0, width: 0 }}
                  tabIndex={-1}
                  autoComplete="off"
                />
                <button type="submit" disabled={isSubmitting} className="w-full bg-gold hover:bg-gold-dark text-slate-50 py-3.5 mt-2 rounded-xl font-bold uppercase tracking-wider text-xs shadow-lg shadow-gold/20 flex items-center justify-center gap-2">
                  {isSubmitting ? 'Submitting...' : 'Become a Partner'}
                </button>
              </form>
            </div>
          ) : (
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-8 space-y-4">
              <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              </div>
              <h3 className="text-2xl font-display font-bold text-white">Application Received!</h3>
              <p className="text-slate-300 text-sm max-w-sm mx-auto leading-relaxed">
                Thank you for your interest in the Asset Aura Partner Program, <span className="text-white font-bold">{formData.name}</span>. Our team will contact you shortly.
              </p>
              <button onClick={onClose} className="border border-slate-700 text-slate-200 hover:text-white hover:bg-slate-800 w-full py-3 mt-4 text-xs font-bold rounded-xl transition-all">Close</button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const ProductDetailView = ({ offeringKey, setIsDematModalOpen, setIsModalOpen, setPrefilledPhone }) => {
  const product = PRODUCT_DETAILS[offeringKey] || PRODUCT_DETAILS.default;
  const [phone, setPhone] = useState('');

  const [heroImageIdx, setHeroImageIdx] = useState(0);
  const heroImages = [
    '/3.jpeg',
    '/5.jpeg',
    '/6.jpeg'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroImageIdx((prev) => (prev + 1) % heroImages.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (phone.length === 10 && /^[6-9]\d{9}$/.test(phone)) {
      setPrefilledPhone(phone);
      setIsDematModalOpen(true);
    } else {
      alert("Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.");
    }
  };

  return (
    <div className="relative pt-24 pb-16 px-6 md:px-12 bg-slate-950 text-slate-200 z-10">
      <div className="max-w-7xl mx-auto">


        {/* Hero Grid */}
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center pt-6">
          {/* Left: Content */}
          <div className="lg:col-span-7 text-left space-y-6">
            <div className="space-y-6 mb-8 relative">
              <div className="absolute -left-6 top-0 w-1 h-full bg-gradient-to-b from-gold via-gold/50 to-transparent rounded-r-full hidden md:block"></div>

              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/10 border border-gold/20 text-gold text-[10px] sm:text-xs font-bold uppercase tracking-wider">
                <Star className="w-3.5 h-3.5" /> {product.name}
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-black leading-tight tracking-tight">
                {product.title.split(' ').map((word, i) => (
                  i < 2 ? <span key={i} className="gold-gradient-text">{word} </span> : <span key={i} className="text-white font-black">{word} </span>
                ))}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 font-sans leading-relaxed">
                {product.sub}
              </p>
            </div>

            {/* Mobile form card */}
            <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-xl shadow-xs max-w-md">
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="space-y-0.5">
                  <label className="text-xs font-bold text-slate-200 flex items-center gap-1">
                    Enter Your Mobile <span className="text-red-500 font-bold">*</span>
                  </label>
                  <p className="text-[10px] text-slate-500">Fields marked with * are required</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="tel"
                    required
                    pattern="[6-9][0-9]{9}"
                    title="Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9"
                    placeholder="Enter your mobile"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/30 transition-all text-xs"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-gold hover:bg-gold-dark text-slate-50 rounded-lg text-xs font-bold uppercase tracking-wider shadow-sm transition-all"
                  >
                    {product.ctaText || "Start Investing"}
                  </button>
                </div>
              </form>
            </div>

            {product.hasKnowMore && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-6 py-3 bg-gold hover:bg-gold-dark text-slate-50 text-xs font-bold uppercase tracking-wider rounded-md"
              >
                Know More
              </button>
            )}

            {/* Stats */}
            {product.stats && product.stats.length > 0 && (
              <div className="grid grid-cols-3 gap-4 border-t border-slate-800 pt-8 mt-8">
                {product.stats.map((stat, i) => (
                  <div key={i} className="text-left border-r border-slate-800 last:border-none pr-4">
                    <div className="text-lg sm:text-xl md:text-2xl font-display font-black text-gold leading-none">{stat.value}</div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1.5 leading-tight">{stat.label}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Value propositions */}
            <div className="border-t border-slate-800 pt-8 space-y-4">
              <h2 className="text-lg font-display font-bold text-slate-200">
                {product.whyTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {product.whyDesc}
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                {product.points.map((point, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-gold font-extrabold text-base leading-none">•</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Graphic and QR Code */}
          <div className="lg:col-span-5 relative mt-8 lg:mt-0 flex justify-center items-center">
            <div className="relative mx-auto max-w-md lg:max-w-none flex flex-col items-center sm:flex-row lg:flex-col xl:flex-row gap-6 justify-center w-full">
              {/* Hero Image Slider */}
              <div className="relative overflow-hidden shadow-2xl shadow-slate-950/80 rounded-2xl w-full max-w-[450px] sm:max-w-[550px] md:max-w-[650px] lg:max-w-[750px] xl:max-w-[850px] shrink-0 aspect-[4/5] sm:aspect-[4/3] bg-slate-900 border border-slate-800">
                <AnimatePresence>
                  <motion.img
                    key={heroImageIdx}
                    src={heroImages[heroImageIdx]}
                    alt="Asset Aura Features"
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1, ease: "easeInOut" }}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Common Section: Why Asset Aura? */}
        <div className="border-t border-slate-800/80 pt-16 mt-8">
          <div className="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto items-center">
            <div className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-display font-bold text-slate-100">Why Choose Asset Aura?</h2>
              <p className="text-sm md:text-base text-slate-400 leading-relaxed">
                As an Authorized Person/Sub-Broker of Angel One, Asset Aura provides seamless access to investment products available through the Angel One platform. Our team assists with account opening, digital onboarding, platform navigation, and customer support, helping you invest with confidence.
              </p>
            </div>
            <div className="space-y-5 bg-slate-900/50 p-6 md:p-8 rounded-2xl border border-slate-800">
              <ul className="grid grid-cols-1 gap-4 text-sm font-medium text-slate-300">
                <li className="flex items-start gap-2.5"><Check className="w-4 h-4 text-gold shrink-0 mt-0.5" /> <span>Authorized Person/Sub-Broker of Angel One</span></li>
                <li className="flex items-start gap-2.5"><Check className="w-4 h-4 text-gold shrink-0 mt-0.5" /> <span>Quick Digital Demat & Trading Account Opening</span></li>
                <li className="flex items-start gap-2.5"><Check className="w-4 h-4 text-gold shrink-0 mt-0.5" /> <span>Secure Angel One Platform Access</span></li>
                <li className="flex items-start gap-2.5"><Check className="w-4 h-4 text-gold shrink-0 mt-0.5" /> <span>Dedicated Onboarding Assistance</span></li>
                <li className="flex items-start gap-2.5"><Check className="w-4 h-4 text-gold shrink-0 mt-0.5" /> <span>Investor Education & Platform Guidance</span></li>
                <li className="flex items-start gap-2.5"><Check className="w-4 h-4 text-gold shrink-0 mt-0.5" /> <span>Trusted Customer Support</span></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Common CTA */}
        <div className="mt-16 bg-slate-900 border border-slate-800 rounded-3xl p-8 md:p-12 text-center max-w-4xl mx-auto space-y-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-gold-dark via-gold to-gold-light" />
          <h2 className="text-2xl md:text-4xl font-display font-bold text-white">Start Your Investment Journey Today</h2>
          <p className="text-sm md:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Open your Demat & Trading Account through the Angel One platform with assistance from Asset Aura and explore investment opportunities designed to support your financial goals.
          </p>
          <button
            onClick={() => setIsDematModalOpen(true)}
            className="inline-flex items-center justify-center px-8 py-4 bg-gold hover:bg-gold-dark text-slate-950 rounded-full font-bold text-sm shadow-lg shadow-gold/20 transition-all hover:scale-105 active:scale-95 gap-2 mt-4"
          >
            Open Demat Account
          </button>
        </div>
      </div>
    </div>
  );
};

const FAQItem = ({ faq, index, isInitiallyOpen }) => {
  const [isOpen, setIsOpen] = useState(isInitiallyOpen);

  useEffect(() => {
    setIsOpen(isInitiallyOpen);
  }, [isInitiallyOpen]);

  // Strip hardcoded number like "1. ", "10. " from the beginning
  const cleanQuestion = faq.question.replace(/^\d+\.\s*/, '');
  const displayQuestion = index !== undefined ? `${index + 1}. ${cleanQuestion}` : cleanQuestion;

  return (
    <div className="border-b border-white/5 last:border-none pb-2 last:pb-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-3 text-left hover:text-gold transition-colors group"
      >
        <span className="text-xs md:text-sm font-bold text-slate-200 group-hover:text-white transition-colors">{displayQuestion}</span>
        <div className="w-6 h-6 bg-white/5 border border-white/5 rounded-full flex items-center justify-center shrink-0 ml-4 group-hover:border-white/20 transition-all">
          {isOpen ? <Minus className="text-gold w-3.5 h-3.5" /> : <Plus className="text-gold w-3.5 h-3.5" />}
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p className="pb-3 pt-0.5 text-slate-400 text-xs leading-relaxed max-w-2xl">
              {faq.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const BlogDetail = ({ blog, onBack }) => {
  const [pdfViewUrl, setPdfViewUrl] = useState(null);

  useEffect(() => {
    if (!blog?.pdfUrl) {
      setPdfViewUrl(null);
      return;
    }

    if (!blog.pdfUrl.startsWith('data:')) {
      setPdfViewUrl(blog.pdfUrl);
      return;
    }

    let objectUrl = null;
    try {
      const [meta, base64] = blog.pdfUrl.split(',');
      const mimeMatch = meta.match(/data:([^;]+)/);
      const mime = mimeMatch ? mimeMatch[1] : 'application/pdf';
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: mime });
      objectUrl = URL.createObjectURL(blob);
      setPdfViewUrl(objectUrl);
    } catch (err) {
      console.error('Failed to prepare PDF preview:', err);
      setPdfViewUrl(blog.pdfUrl);
    }

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [blog?.pdfUrl]);

  return (
    <div className="pt-24 min-h-screen bg-slate-950 text-white">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-gold transition-colors mb-8 text-sm font-semibold"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Blogs
        </button>

        <div className="space-y-6">
          <h1 className="text-3xl md:text-5xl font-display font-bold leading-tight">
            {blog.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-400">
            <span className="px-3 py-1 bg-gold/10 border border-gold/20 text-gold rounded-full uppercase tracking-wider">
              {blog.category}
            </span>
            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {blog.date}</span>
            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {blog.readTime}</span>
            {blog.pdfUrl && (
              <span className="px-3 py-1 bg-amber-500/15 border border-amber-500/30 text-gold rounded-full uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> PDF Attached
              </span>
            )}
          </div>

          <div className="w-full h-[400px] md:h-[500px] rounded-3xl overflow-hidden mt-8 mb-12">
            <img
              src={blog.imageUrl || '/Beginner Investing.png'}
              alt={blog.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/Beginner Investing.png';
              }}
              className="w-full h-full object-cover"
            />
          </div>

          {blog.content ? (
            <div className="blog-content-html prose prose-invert prose-lg max-w-none prose-headings:font-display prose-headings:text-gold prose-a:text-gold">
              <div dangerouslySetInnerHTML={{ __html: blog.content }} />
            </div>
          ) : (
            !blog.pdfUrl && <p className="text-slate-300 leading-relaxed mb-6">{blog.excerpt}</p>
          )}

          {blog.pdfUrl && pdfViewUrl && (
            <div className="mt-8 rounded-3xl border border-white/10 bg-slate-900/60 overflow-hidden shadow-xl">
              <div className="px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-5 h-5 text-gold shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-white">{blog.pdfName || 'Attached PDF Document'}</p>
                    <p className="text-[11px] text-slate-400">Read inline below or download a copy</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={pdfViewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-white/10 transition-all"
                  >
                    Open in New Tab
                  </a>
                  <a
                    href={pdfViewUrl}
                    download={blog.pdfName || 'asset-aura-article.pdf'}
                    className="px-4 py-2 rounded-xl bg-gold hover:bg-gold-light text-realwhite text-xs font-bold transition-all shadow-md"
                  >
                    Download PDF
                  </a>
                </div>
              </div>
              <iframe
                src={pdfViewUrl}
                title={blog.pdfName || blog.title}
                className="w-full h-[75vh] min-h-[560px] bg-white"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


const BlogsPage = () => {
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [blogs, setBlogs] = useState(BLOGS_DATA);

  useEffect(() => {
    let cancelled = false;
    const loadBlogs = async () => {
      try {
        const res = await fetch('/api/blogs');
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const data = await res.json();
          if (!cancelled && Array.isArray(data)) {
            setBlogs(data);
          }
        }
      } catch (err) {
        console.error('Error loading blogs:', err);
      }
    };
    loadBlogs();
    return () => {
      cancelled = true;
    };
  }, []);

  if (selectedBlog) {
    return <BlogDetail blog={selectedBlog} onBack={() => setSelectedBlog(null)} />;
  }

  return (
    <div className="pt-24 min-h-screen">
      <div className="text-center space-y-4 pt-12 pb-8 px-6">
        <h1 className="text-4xl md:text-6xl font-display font-black text-white">Market <span className="gold-gradient-text">Insights</span></h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
          Stay updated with the latest trends, strategies, and financial knowledge to make informed investment decisions.
        </p>
      </div>

      <section className="py-12 px-6 bg-slate-950/40 relative z-10 border-t border-white/5">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogs.map((blog) => (
            <div key={blog.id} onClick={() => setSelectedBlog(blog)} className="glass-card glass-card-hover border-white/10 bg-slate-900/40 rounded-3xl overflow-hidden flex flex-col group cursor-pointer">
              <div className="h-48 overflow-hidden relative">
                <div className="absolute inset-0 bg-slate-900/20 group-hover:bg-transparent transition-colors z-10" />
                <img
                  src={blog.imageUrl || '/Beginner Investing.png'}
                  alt={blog.title}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/Beginner Investing.png';
                  }}
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
                  <span className="px-3 py-1 bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-full text-[10px] font-bold text-gold uppercase tracking-wider">
                    {blog.category}
                  </span>
                  {blog.pdfUrl && (
                    <span className="px-2.5 py-1 bg-gold text-realwhite rounded-full text-[10px] font-extrabold uppercase tracking-wider shadow">
                      PDF
                    </span>
                  )}
                </div>
              </div>
              <div className="p-6 flex flex-col flex-grow space-y-4">
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  <span>{blog.date}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {blog.readTime}</span>
                </div>
                <h3 className="text-xl font-display font-bold text-white group-hover:text-gold transition-colors leading-tight">
                  {blog.title}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed flex-grow">
                  {blog.excerpt}
                </p>
                <div className="pt-4 border-t border-white/5">
                  <button className="text-xs font-bold text-gold hover:text-gold-light uppercase tracking-wider flex items-center gap-2 group-hover:gap-3 transition-all">
                    Read Article <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const FAQPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFAQCategory, setActiveFAQCategory] = useState("All");

  const faqCategories = ["All", "Regulatory", "Advisory", "Trading", "Onboarding", "Education"];

  const filteredFAQs = FAQ_DATA.filter(faq => {
    const matchesCategory = activeFAQCategory === "All" || faq.category === activeFAQCategory;
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="pt-24 min-h-screen pb-16">
      <section id="faqs" className="py-24 px-6 relative z-10">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-xs font-bold uppercase tracking-wider">
              FREQUENTLY ASKED QUESTIONS
            </div>
            <h2 className="text-3xl md:text-5xl font-display font-bold">
              Everything You Need to Know <br className="hidden md:block" />
              <span className="gold-gradient-text text-2xl md:text-4xl mt-2 block">About the Angel One Platform</span>
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
              Find answers to common questions about Demat & Trading Account opening, the Angel One platform, investment products, onboarding, account support, and investor education.
            </p>
          </div>

          <div className="space-y-4 mb-8 text-left">
            <div className="relative">
              <Search className="absolute left-4 top-3 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search questions or keywords (e.g. SEBI, Demat, PMS)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900/60 border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-3 text-[10px] text-slate-500 hover:text-slate-300 underline font-semibold"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 justify-center pt-2">
              {faqCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveFAQCategory(cat)}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all duration-300",
                    activeFAQCategory === cat
                      ? "bg-gold text-slate-50 border-gold shadow-lg shadow-gold/15"
                      : "bg-slate-900/40 border-white/5 text-slate-400 hover:text-white"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card border-white/10 bg-slate-900/60 p-6 shadow-xl space-y-2 text-left">
            {filteredFAQs.length > 0 ? (
              filteredFAQs.map((faq, index) => (
                <FAQItem
                  key={index}
                  index={index}
                  faq={faq}
                  isInitiallyOpen={index === 0 && !searchQuery}
                />
              ))
            ) : (
              <div className="text-center py-8 text-slate-500 space-y-2">
                <HelpCircle className="w-8 h-8 mx-auto text-slate-600" />
                <p className="text-xs font-semibold">No questions found matching your search.</p>
                <button
                  onClick={() => { setSearchQuery(""); setActiveFAQCategory("All"); }}
                  className="text-xs text-gold underline font-bold"
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

const ContactUsPage = ({ setIsModalOpen }) => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [status, setStatus] = useState('idle');

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus('submitting');
    setTimeout(() => {
      setStatus('success');
      setFormData({ name: '', email: '', phone: '', message: '' });
    }, 1500);
  };

  return (
    <div className="pt-24 min-h-screen">
      <section id="contact-us" className="py-24 px-6 relative z-10 max-w-7xl mx-auto border-t border-white/5">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5 text-left space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-xs font-bold uppercase tracking-wider">
                Get in Touch
              </div>
              <h2 className="text-3xl md:text-5xl font-display font-black text-white">
                Contact <span className="gold-gradient-text">Our Team</span>
              </h2>
              <p className="text-slate-400 text-xs md:text-sm leading-relaxed">
                Have questions or want to schedule an appointment? Reach out to us using the contact details below or send us a message directly.
              </p>
            </div>

            <div className="space-y-6">
              {[
                {
                  title: "Phone",
                  desc: "9988988208",
                  sub: "Call for support or bookings",
                  icon: Phone,
                  href: "tel:9988988208"
                },
                {
                  title: "Email",
                  desc: "sardararshpreetsingh@gmail.com",
                  sub: "For general inquiries",
                  icon: Mail,
                  href: "mailto:sardararshpreetsingh@gmail.com"
                },
                {
                  title: "Address",
                  desc: "D235 A, Starkedge Towers, 2nd floor near Hindustan Times, Phase 8B, Industrial Area, Sector 74, Sahibzada Ajit Singh Nagar, Punjab 160074",
                  sub: "Headquarters",
                  icon: MapPin,
                  href: "https://maps.google.com/?q=Asset+Aura+Mohali"
                }
              ].map((item, idx) => {
                const ItemIcon = item.icon;
                return (
                  <a key={idx} href={item.href} target={item.title === 'Address' ? "_blank" : undefined} rel="noreferrer" className="flex gap-4 items-start group cursor-pointer block">
                    <div className="w-10 h-10 rounded-xl bg-gold/10 border border-gold/20 flex items-center justify-center shrink-0 group-hover:bg-gold transition-colors">
                      <ItemIcon className="text-gold w-5 h-5 group-hover:text-slate-950 transition-colors" />
                    </div>
                    <div>
                      <h4 className="text-xs text-slate-500 font-bold uppercase tracking-widest">{item.title}</h4>
                      <div className="text-sm font-bold text-white mt-0.5 group-hover:text-gold transition-colors">{item.desc}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5 font-medium">{item.sub}</div>
                    </div>
                  </a>
                );
              })}
            </div>

            <div className="pt-4 border-t border-white/5">
              <button
                onClick={() => setIsModalOpen(true)}
                className="btn-gold py-3 px-6 text-xs md:text-sm font-bold text-slate-50 w-full sm:w-auto"
              >
                Schedule Office Visit
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="glass-card border-white/10 bg-slate-900/60 p-6 md:p-8 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gold-dark via-gold to-gold-light" />

              {status === 'success' ? (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center border border-emerald-500/30">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h3 className="text-2xl font-display font-bold text-white">Message Sent!</h3>
                  <p className="text-slate-400 text-sm max-w-sm">
                    Thank you for reaching out. A member of our team will get back to you shortly.
                  </p>
                  <button
                    onClick={() => setStatus('idle')}
                    className="mt-4 px-6 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-bold text-white transition-all uppercase tracking-wider"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-8">
                    <h3 className="text-2xl font-bold text-white mb-2">Send us a Message</h3>
                    <p className="text-slate-400 text-xs md:text-sm">
                      Fill out the form below and we'll get back to you as soon as possible.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-300">Your Name</label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="e.g. Arshpreet Singh"
                          className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-300">Email Address</label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="e.g. example@email.com"
                          className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300">Phone Number</label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="e.g. 9988988208"
                        className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300">Message</label>
                      <textarea
                        required
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="How can we help you?"
                        className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="btn-gold w-full py-3.5 text-sm mt-4 flex items-center justify-center gap-2 group text-slate-50 font-bold"
                    >
                      {status === 'submitting' ? (
                        <span className="w-4 h-4 border-2 border-slate-50 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          Send Message <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const AboutUsPage = () => {
  return (
    <div className="pt-24 min-h-screen">
      <div className="text-center space-y-4 pt-12 pb-8 px-6">
        <h1 className="text-4xl md:text-6xl font-display font-black text-white">About <span className="gold-gradient-text">Asset Aura</span></h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
          Your Trusted Partner in Wealth Creation, providing seamless access to the Angel One platform.
        </p>
      </div>
      <section className="py-12 px-6 bg-slate-950/40 relative z-10 border-t border-white/5">
        <div className="max-w-7xl mx-auto text-center space-y-16">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/25 text-gold text-xs font-bold uppercase tracking-wider">
              WHY CHOOSE US
            </div>
            <h2 className="text-3xl md:text-5xl font-display font-bold text-white">
              Invest with Confidence <br className="hidden md:block" />
              <span className="gold-gradient-text text-2xl md:text-4xl mt-2 block">Through the Angel One Platform</span>
            </h2>
            <p className="text-slate-400 max-w-3xl mx-auto text-sm md:text-base leading-relaxed">
              <HighlightText text="As an Authorized Person/Sub-Broker of Angel One, Asset Aura provides seamless access to the Angel One platform with dedicated account opening assistance, platform support, investor education, and access to a wide range of financial products—all within a secure and regulated ecosystem." />
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 pt-4">
            {[
              {
                title: "Secure & Trusted Platform",
                desc: "Trade and invest through the Angel One platform, one of India's leading SEBI-registered stockbroking platforms. Your investments remain in your own Demat and trading account.",
                icon: ShieldCheck,
                color: "text-emerald-400"
              },
              {
                title: "Authorized Partner",
                desc: "Asset Aura is an Authorized Person/Sub-Broker of Angel One, helping clients with account opening, onboarding, platform access, and customer support throughout their investment journey.",
                icon: Award,
                color: "text-gold"
              },
              {
                title: "Investor Education",
                desc: "We help you understand the Angel One platform, stocks, mutual funds, SIPs, ETFs, IPOs, and other financial products so you can make informed investment decisions with confidence.",
                icon: BookOpen,
                color: "text-gold"
              },
              {
                title: "Dedicated Customer Support",
                desc: "Receive assistance with Demat account opening, KYC, platform navigation, account-related queries, and access to the financial products available through the Angel One platform.",
                icon: Users,
                color: "text-slate-300"
              }
            ].map((item, idx) => {
              const WhyIcon = item.icon;
              return (
                <div key={idx} className="glass-card glass-card-hover p-6 flex flex-col items-start text-left space-y-4 border-white/5 bg-slate-900/20">
                  <div className={cn("w-12 h-12 rounded-2xl bg-slate-950 border border-white/5 flex items-center justify-center", item.color)}>
                    <WhyIcon className="w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-white"><HighlightText text={item.title} /></h3>
                    <p className="text-slate-400 text-xs md:text-sm leading-relaxed"><HighlightText text={item.desc} /></p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-10 border-t border-white/5 space-y-6">
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-500">PLATFORM BENEFITS</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { title: "Trusted Angel One Platform", desc: "Access equities, derivatives, mutual funds, ETFs, IPOs, bonds, and more through a secure and reliable trading platform." },
                { title: "Easy Digital Account Opening", desc: "Fast online Demat & Trading Account opening with a simple and paperless KYC process." },
                { title: "Advanced Trading Technology", desc: "Experience fast order execution, live market data, powerful charting tools, and mobile & web trading." },
                { title: "Dedicated Support", desc: "Our team assists you with onboarding, platform usage, and account-related support whenever you need it." }
              ].map((p, i) => (
                <div key={i} className="flex items-start gap-2 text-left">
                  <Check className="w-4 h-4 text-emerald-400 mt-1 shrink-0" />
                  <div>
                    <span className="text-xs font-bold text-white block mb-0.5"><HighlightText text={p.title} /></span>
                    <span className="text-[10px] text-slate-500 font-semibold leading-relaxed block"><HighlightText text={p.desc} /></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

// --- MAIN PORTAL ---

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDematModalOpen, setIsDematModalOpen] = useState(false);
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);

  useEffect(() => {
    if (window.location.pathname === '/admin') {
      setCurrentPage('admin');
    } else if (window.location.pathname === '/blogs' || window.location.hash === '#blogs') {
      setCurrentPage('blogs');
    } else if (window.location.pathname === '/careers' || window.location.hash === '#careers') {
      setCurrentPage('careers');
    }
  }, []);

  const [activeOffering, setActiveOffering] = useState(null);
  const [isOfferingsOpen, setIsOfferingsOpen] = useState(false);
  const [offeringsTab, setOfferingsTab] = useState('product');

  const offeringsRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (offeringsRef.current && !offeringsRef.current.contains(event.target)) {
        setIsOfferingsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const [heroPhone, setHeroPhone] = useState('');
  const [prefilledPhone, setPrefilledPhone] = useState('');

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    if (heroPhone.length === 10 && /^[6-9]\d{9}$/.test(heroPhone)) {
      setPrefilledPhone(heroPhone);
      setIsDematModalOpen(true);
    } else {
      alert("Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.");
    }
  };

  // Interactive Services Tab State
  const [activeTab, setActiveTab] = useState('advisory');

  // Interactive Wealth Calculator State
  const [calcType, setCalcType] = useState('sip');

  // SIP states
  const [sipMonthly, setSipMonthly] = useState(5000);
  const [sipRate, setSipRate] = useState(12);
  const [sipYears, setSipYears] = useState(10);

  // PMS states
  const [pmsLumpSum, setPmsLumpSum] = useState(500000);
  const [pmsRate, setPmsRate] = useState(15);
  const [pmsYears, setPmsYears] = useState(5);

  // Testimonials Carousel state
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  // Hero Image Slider state
  const [heroImageIdx, setHeroImageIdx] = useState(0);
  const heroImages = [
    '/3.jpeg',
    '/5.jpeg',
    '/6.jpeg'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroImageIdx((prev) => (prev + 1) % heroImages.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  // Calculator computations

  // 1. SIP Formulas
  const P_sip = sipMonthly;
  const i_sip = (sipRate / 100) / 12;
  const n_sip = sipYears * 12;
  const sipFutureValue = P_sip * ((Math.pow(1 + i_sip, n_sip) - 1) / i_sip) * (1 + i_sip);
  const sipTotalInvested = P_sip * n_sip;
  const sipEstReturns = sipFutureValue - sipTotalInvested;

  // 2. PMS / Lump Sum Formulas
  const P_pms = pmsLumpSum;
  const r_pms = pmsRate / 100;
  const t_pms = pmsYears;
  const pmsFutureValue = P_pms * Math.pow(1 + r_pms, t_pms);
  const pmsTotalInvested = P_pms;
  const pmsEstReturns = pmsFutureValue - pmsTotalInvested;

  // Formatting utility
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const nextTestimonial = () => {
    setTestimonialIdx((prev) => (prev + 1) % TESTIMONIALS_DATA.length);
  };

  const prevTestimonial = () => {
    setTestimonialIdx((prev) => (prev - 1 + TESTIMONIALS_DATA.length) % TESTIMONIALS_DATA.length);
  };

  if (currentPage === 'admin') {
    return <AdminPanel />;
  }

  return (
    <div className="min-h-screen bg-background text-slate-200 relative font-sans">
      {/* Background glowing gradients */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-15%] w-[60%] h-[60%] bg-gold/5 rounded-full blur-[130px] opacity-40 animate-pulse-glow" />
        <div className="absolute top-[40%] right-[-10%] w-[50%] h-[50%] bg-gold/3 rounded-full blur-[130px] opacity-30" />
        <div className="absolute bottom-[-10%] left-[20%] w-[60%] h-[60%] bg-gold/3 rounded-full blur-[130px] opacity-30" />
      </div>

      <ConsultationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <DematAccountModal isOpen={isDematModalOpen} onClose={() => { setIsDematModalOpen(false); setPrefilledPhone(''); }} prefilledPhone={prefilledPhone} />
      <PartnerProgramModal isOpen={isPartnerModalOpen} onClose={() => setIsPartnerModalOpen(false)} />

      {/* Redesigned Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950/95 backdrop-blur-md border-b border-slate-700/70 transition-all duration-300 px-4 md:px-6 xl:px-12 py-3.5 flex items-center justify-between gap-4 shadow-sm">
        {/* Left: Brand Logo */}
        <div className="flex-1 flex items-center justify-start">
          <a href="#" onClick={(e) => { e.preventDefault(); setActiveOffering(null); setIsOfferingsOpen(false); setCurrentPage('home'); window.scrollTo(0, 0); }} className="flex items-center select-none shrink-0 group">
            <div className="origin-left">
              <AssetAuraLogo />
            </div>
          </a>
        </div>

        {/* Center: Navigation Links */}
        <nav className="max-lg:hidden flex items-center justify-center gap-4 xl:gap-10 relative">
          <button onClick={() => { setActiveOffering(null); setIsOfferingsOpen(false); setCurrentPage('home'); window.scrollTo(0, 0); }} className={cn("hover:text-gold transition-colors text-xs font-bold uppercase tracking-wider flex items-center gap-1 shrink-0", currentPage === 'home' && !activeOffering ? "text-gold" : "text-slate-200")}>
            Home
          </button>
          <button onClick={() => { setActiveOffering(null); setIsOfferingsOpen(false); setCurrentPage('about'); window.scrollTo(0, 0); }} className={cn("hover:text-gold transition-colors text-xs font-bold uppercase tracking-wider flex items-center gap-1 shrink-0", currentPage === 'about' && !activeOffering ? "text-gold" : "text-slate-200")}>
            About Us
          </button>
          <button onClick={() => { setActiveOffering(null); setIsOfferingsOpen(false); setCurrentPage('blogs'); window.scrollTo(0, 0); }} className={cn("hover:text-gold transition-colors text-xs font-bold uppercase tracking-wider flex items-center gap-1 shrink-0", currentPage === 'blogs' && !activeOffering ? "text-gold" : "text-slate-200")}>
            Blogs
          </button>
          <button onClick={() => { setActiveOffering(null); setIsOfferingsOpen(false); setCurrentPage('faq'); window.scrollTo(0, 0); }} className={cn("hover:text-gold transition-colors text-xs font-bold uppercase tracking-wider flex items-center gap-1 shrink-0", currentPage === 'faq' && !activeOffering ? "text-gold" : "text-slate-200")}>
            FAQ
          </button>
          <button onClick={() => { setActiveOffering(null); setIsOfferingsOpen(false); setCurrentPage('contact'); window.scrollTo(0, 0); }} className={cn("hover:text-gold transition-colors text-xs font-bold uppercase tracking-wider flex items-center gap-1 shrink-0", currentPage === 'contact' && !activeOffering ? "text-gold" : "text-slate-200")}>
            Contact Us
          </button>

          {/* Services Menu Link */}
          <div className="relative" ref={offeringsRef}>
            <button
              onClick={() => setIsOfferingsOpen(!isOfferingsOpen)}
              className={cn(
                "hover:text-gold transition-colors text-xs font-bold uppercase tracking-wider flex items-center gap-1 shrink-0 py-2",
                (isOfferingsOpen || activeOffering) ? "text-gold" : "text-slate-200"
              )}
            >
              Services <ChevronDown className={cn("w-3.5 h-3.5 transition-transform duration-300", isOfferingsOpen && "rotate-180")} />
            </button>

            {/* Offerings Mega Dropdown Panel */}
            {isOfferingsOpen && (
              <>
                <div className="fixed inset-0 z-40 bg-slate-900/5 backdrop-blur-[2px]" onClick={() => setIsOfferingsOpen(false)} />
                <div className="absolute left-0 top-[100%] mt-2 w-[550px] bg-slate-950 border border-slate-700 rounded-xl shadow-2xl z-50 p-6 text-left mega-menu-enter">
                  {/* Mega dropdown tabs */}
                  <div className="flex gap-2 border-b border-slate-100 pb-3 mb-4">
                    {[
                      { id: 'product', label: 'Product' },
                      { id: 'plan', label: 'Plan' }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setOfferingsTab(tab.id)}
                        className={cn(
                          "px-4 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all",
                          offeringsTab === tab.id
                            ? "bg-gold text-slate-50 shadow-sm"
                            : "bg-slate-900 hover:bg-slate-800 text-slate-200"
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Mega dropdown columns */}
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      {OFFERINGS_DATA[offeringsTab].column1.map((item) => (
                        <button
                          key={item.key}
                          onClick={() => {
                            setActiveOffering(item.key);
                            setIsOfferingsOpen(false);
                            window.scrollTo(0, 0);
                          }}
                          className="w-full text-left text-xs font-semibold text-slate-200 hover:text-gold transition-colors py-0.5 block"
                        >
                          {item.name}
                        </button>
                      ))}
                    </div>
                    <div className="space-y-2">
                      {OFFERINGS_DATA[offeringsTab].column2.map((item) => (
                        <button
                          key={item.key}
                          onClick={() => {
                            setActiveOffering(item.key);
                            setIsOfferingsOpen(false);
                            window.scrollTo(0, 0);
                          }}
                          className="w-full text-left text-xs font-semibold text-slate-200 hover:text-gold transition-colors py-0.5 block"
                        >
                          {item.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </nav>

        {/* Right: Actions */}
        <div className="flex-1 flex items-center justify-end gap-1.5">
          {/* Search */}
          <button className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center text-gold hover:bg-gold hover:text-slate-50 transition-all shrink-0">
            <Search className="w-4 h-4" />
          </button>

          {/* Open Demat A/C */}
          <button
            onClick={() => setIsDematModalOpen(true)}
            className="max-sm:hidden inline-block px-4 py-2 bg-gold hover:bg-gold-dark text-slate-50 rounded-md text-[10px] font-bold uppercase tracking-wider shadow-sm transition-all shrink-0 whitespace-nowrap"
          >
            Open Demat A/C
          </button>

          {/* Open MF A/C */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="max-sm:hidden inline-block px-4 py-2 bg-slate-950 border border-slate-700 hover:border-slate-650 text-slate-200 rounded-md text-[10px] font-bold uppercase tracking-wider shadow-sm transition-all shrink-0 whitespace-nowrap"
          >
            Open MF A/C
          </button>

          {/* Partner Program Button */}
          <button
            onClick={() => setIsPartnerModalOpen(true)}
            className="max-sm:hidden inline-block px-4 py-2 bg-slate-950 border border-slate-700 hover:border-slate-650 text-slate-200 rounded-md text-[10px] font-bold uppercase tracking-wider shadow-sm transition-all shrink-0 whitespace-nowrap"
          >
            Partner Program
          </button>
        </div>
      </header>

      {activeOffering ? (
        <ProductDetailView
          offeringKey={activeOffering}
          setIsDematModalOpen={setIsDematModalOpen}
          setIsModalOpen={setIsModalOpen}
          setPrefilledPhone={setPrefilledPhone}
        />
      ) : currentPage === 'about' ? (
        <AboutUsPage />
      ) : currentPage === 'blogs' ? (
        <BlogsPage />
      ) : currentPage === 'careers' ? (
        <CareersPage />
      ) : currentPage === 'faq' ? (
        <FAQPage />
      ) : currentPage === 'contact' ? (
        <ContactUsPage setIsModalOpen={setIsModalOpen} />
      ) : (
        <>
          {/* --- HERO SECTION --- */}
          <section className="relative pt-32 pb-16 md:pt-40 md:pb-24 px-6 overflow-hidden border-b border-slate-700/50">
            <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 lg:gap-8 items-center relative z-10">

              {/* Left Column: Heading and info */}
              <div className="lg:col-span-7 text-left space-y-4 md:space-y-5">
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950 border border-gold/30 text-gold-dark text-[10px] sm:text-xs font-bold tracking-wide shadow-lg"
                >
                  <Award className="w-3.5 h-3.5 text-gold-dark shrink-0 animate-pulse" />
                  <span className="font-extrabold text-gold-dark">Angel One Ltd. is a SEBI-registered Stock Broker</span>
                </motion.div>

                {/* Anand Rathi styled Heading */}
                <div className="space-y-2 md:space-y-3">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.1 }}
                    className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-gold mb-2"
                  >
                    INVESTMENT OPPORTUNITY
                  </motion.div>
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.1 }}
                    className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-black leading-[1.1] tracking-tight text-white"
                  >
                    Asset Aura <br />
                    <span className="gold-gradient-text">Empower Your Finances</span>
                  </motion.h1>
                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.15 }}
                    className="text-base sm:text-lg md:text-xl font-sans font-light leading-normal text-slate-300 mt-2"
                  >
                    Your Trusted Partner in Wealth Creation
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-xl mt-3"
                  >
                    Asset Aura, a trusted Sub Broker of Angel One, is committed to helping individuals achieve their financial goals through smart investing and expert market guidance. Whether you're a beginner or an experienced investor, we provide the right tools, research, and support to help you make informed financial decisions.
                  </motion.p>
                </div>

                {/* Mobile number intake card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.25 }}
                  className="glass-card border-white/10 bg-slate-900/60 p-4 md:p-5 shadow-2xl max-w-md text-left space-y-3 rounded-2xl"
                >
                  <form onSubmit={handleHeroSubmit} className="space-y-2.5">
                    <div className="space-y-0.5">
                      <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                        Enter Your Mobile <span className="text-red-500 font-bold">*</span>
                      </label>
                      <p className="text-[10px] text-slate-500">Fields marked with * are required</p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="tel"
                        required
                        pattern="[6-9][0-9]{9}"
                        title="Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9"
                        placeholder="Enter your mobile"
                        value={heroPhone}
                        onChange={(e) => setHeroPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        className="flex-1 bg-slate-950/80 border border-white/15 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs"
                      />
                      <button
                        type="submit"
                        className="btn-gold py-2.5 px-5 text-xs font-bold text-slate-50 rounded-xl flex items-center justify-center gap-1.5 shrink-0 shadow-lg shadow-gold/15"
                      >
                        Start Investing <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </form>
                </motion.div>

                {/* Quick alert badge */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.28 }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] sm:text-xs"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0 animate-none" />
                  <span>We never ask for your OTPs, passwords, or direct cash transfers. Your capital remains safe in your account.</span>
                </motion.div>

                {/* Quick trust metrics structured with vertical dividers */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1, delay: 0.3 }}
                  className="pt-4 border-t border-white/5 flex flex-wrap items-center gap-x-6 gap-y-3"
                >
                  <div className="flex items-center">
                    <div className="pl-3 border-l-2 border-gold/45">
                      <div className="text-xs sm:text-sm md:text-base font-display font-extrabold text-white">
                        Authorized Person

                      </div>
                      <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest"> Angel One</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="pl-3 border-l-2 border-gold/45">
                      <div className="text-xs sm:text-sm md:text-base font-display font-extrabold text-white">
                        Platform Support

                      </div>
                      <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">  Account Opening & Onboarding</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="pl-3 border-l-2 border-gold/45">
                      <div className="text-xs sm:text-sm md:text-base font-display font-extrabold text-white">
                        Mohali Office

                      </div>
                      <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Client Assistance Centre</div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Right Column: Handshake Partners & Glowing QR Code */}
              <div className="lg:col-span-5 relative mt-8 lg:mt-0">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1, delay: 0.2 }}
                  className="relative mx-auto max-w-md lg:max-w-none flex flex-col items-center sm:flex-row lg:flex-col xl:flex-row gap-6 justify-center"
                >
                  {/* Hero Image Slider */}
                  <div className="relative overflow-hidden shadow-2xl shadow-slate-950/80 rounded-2xl w-full max-w-[450px] sm:max-w-[550px] md:max-w-[650px] lg:max-w-[750px] xl:max-w-[850px] shrink-0 aspect-[4/5] sm:aspect-[4/3]">
                    <AnimatePresence>
                      <motion.img
                        key={heroImageIdx}
                        src={heroImages[heroImageIdx]}
                        alt="Asset Aura Hero"
                        initial={{ opacity: 0, y: -80 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 80 }}
                        transition={{ duration: 0.8, ease: "easeInOut" }}
                        className="absolute inset-0 w-full h-full object-cover rounded-2xl"
                      />
                    </AnimatePresence>
                  </div>



                </motion.div>
              </div>
            </div>
          </section>

          {/* --- SERVICES / OFFERINGS SECTION --- */}
          <section id="offerings" className="py-24 px-6 relative z-10 max-w-7xl mx-auto">
            <div className="text-center mb-16 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-xs font-bold uppercase tracking-wider">
                Angel One Platform Services
              </div>
              <h2 className="text-3xl md:text-5xl font-display font-bold">
                Comprehensive <span className="gold-gradient-text">Financial Services</span>
              </h2>
              <h3 className="text-xl md:text-2xl text-white font-medium">Through the Angel One Platform</h3>
              <p className="text-slate-400 max-w-3xl mx-auto text-sm md:text-base leading-relaxed">
                As an Authorized Person/Sub-Broker of Angel One, Asset Aura provides access to a wide range of financial products and investment solutions through the Angel One platform. We assist clients with Demat account opening, account onboarding, platform support, and seamless access to investment opportunities. Our experienced team helps you understand the platform's features and available financial products, enabling you to invest with confidence while ensuring compliance with applicable regulatory guidelines.
              </p>
            </div>

            {/* Offerings Grid Content */}
            <div className="mt-12 grid md:grid-cols-2 gap-6 lg:gap-8">
              {/* Card 1: PMS */}
              <div
                onClick={() => { setActiveOffering('pms'); window.scrollTo(0, 0); }}
                className="glass-card glass-card-hover p-6 md:p-8 flex flex-col justify-between space-y-6 text-left border-white/5 bg-slate-900/30 cursor-pointer group"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-gold/10 border border-gold/20 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                    <Briefcase className="text-gold w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl md:text-2xl font-bold text-white group-hover:text-gold transition-colors">Portfolio Management Services (PMS)</h3>
                    <p className="text-slate-400 text-xs md:text-sm leading-relaxed">
                      Access professionally managed Portfolio Management Services (PMS) through the Angel One platform. These portfolios are managed by SEBI-registered Portfolio Managers and are customized according to your financial goals and risk profile. Your investments remain in your own Demat and bank accounts, and all services are delivered in accordance with applicable SEBI regulations.
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 2: Mutual Funds */}
              <div
                onClick={() => { setActiveOffering('mutual_funds'); window.scrollTo(0, 0); }}
                className="glass-card glass-card-hover p-6 md:p-8 flex flex-col justify-between space-y-6 text-left border-white/5 bg-slate-900/30 cursor-pointer group"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-gold/10 border border-gold/20 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                    <Activity className="text-gold w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl md:text-2xl font-bold text-white group-hover:text-gold transition-colors">Mutual Funds, SIPs, SWPs & STPs</h3>
                    <p className="text-slate-400 text-xs md:text-sm leading-relaxed">
                      Invest in a comprehensive range of Mutual Funds, SIPs, SWPs, and STPs through the Angel One platform. We help you understand various fund categories—including Equity, Debt, Hybrid, Index, and Thematic Funds—and assist you in selecting investment options that align with your financial objectives. Mutual Fund investments are subject to market risks. Please read all scheme-related documents carefully before investing.
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 3: Stocks */}
              <div
                onClick={() => { setActiveOffering('equity'); window.scrollTo(0, 0); }}
                className="glass-card glass-card-hover p-6 md:p-8 flex flex-col justify-between space-y-6 text-left border-white/5 bg-slate-900/30 cursor-pointer group"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-gold/10 border border-gold/20 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                    <LineChart className="text-gold w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl md:text-2xl font-bold text-white group-hover:text-gold transition-colors">Stocks & Equity Markets</h3>
                    <p className="text-slate-400 text-xs md:text-sm leading-relaxed">
                      Trade and invest in equities through the Angel One platform, with access to the NSE and BSE. We assist you with Demat account opening, onboarding, and platform guidance, while Angel One provides the trading infrastructure, research tools, and order execution. Investments in the stock market are subject to market risks.
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 4: Insurance */}
              <div
                onClick={() => { setActiveOffering('insurance'); window.scrollTo(0, 0); }}
                className="glass-card glass-card-hover p-6 md:p-8 flex flex-col justify-between space-y-6 text-left border-white/5 bg-slate-900/30 cursor-pointer group"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-gold/10 border border-gold/20 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                    <ShieldCheck className="text-gold w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl md:text-2xl font-bold text-white group-hover:text-gold transition-colors">Insurance Solutions</h3>
                    <p className="text-slate-400 text-xs md:text-sm leading-relaxed">
                      Access a range of Life and Health Insurance products through the Angel One platform. We help you understand policy features, benefits, coverage, and documentation, enabling you to make informed insurance decisions as part of your overall financial planning. Insurance products are regulated by IRDAI and are subject to the terms and conditions of the respective insurers.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="mt-12 p-6 rounded-2xl bg-slate-900/50 border border-white/5 text-left space-y-2">
              <h4 className="text-white font-bold text-sm">Disclaimer</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Asset Aura is an Authorized Person/Sub-Broker of Angel One. We facilitate access to financial products and services through the Angel One platform. Trading, investment, mutual fund, PMS, and insurance products are offered by their respective regulated entities. All investments are subject to market risks and applicable regulatory guidelines. Please read all relevant documents carefully before investing.
              </p>
            </div>
          </section>

          {/* --- WHY ASSET AURA SECTION --- */}
          <section id="why-us" className="py-24 px-6 bg-slate-950/40 border-y border-white/5 relative z-10">
            <div className="max-w-7xl mx-auto text-center space-y-16">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/25 text-gold text-xs font-bold uppercase tracking-wider">
                  WHY CHOOSE US
                </div>
                <h2 className="text-3xl md:text-5xl font-display font-bold">
                  Invest with Confidence <br className="hidden md:block" />
                  <span className="gold-gradient-text text-2xl md:text-4xl mt-2 block">Through the Angel One Platform</span>
                </h2>
                <p className="text-slate-400 max-w-3xl mx-auto text-sm md:text-base leading-relaxed">
                  <HighlightText text="As an Authorized Person/Sub-Broker of Angel One, Asset Aura provides seamless access to the Angel One platform with dedicated account opening assistance, platform support, investor education, and access to a wide range of financial products—all within a secure and regulated ecosystem." />
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 pt-4">
                {[
                  {
                    title: "Secure & Trusted Platform",
                    desc: "Trade and invest through the Angel One platform, one of India's leading SEBI-registered stockbroking platforms. Your investments remain in your own Demat and trading account.",
                    icon: ShieldCheck,
                    color: "text-emerald-400"
                  },
                  {
                    title: "Authorized Partner",
                    desc: "Asset Aura is an Authorized Person/Sub-Broker of Angel One, helping clients with account opening, onboarding, platform access, and customer support throughout their investment journey.",
                    icon: Award,
                    color: "text-gold"
                  },
                  {
                    title: "Investor Education",
                    desc: "We help you understand the Angel One platform, stocks, mutual funds, SIPs, ETFs, IPOs, and other financial products so you can make informed investment decisions with confidence.",
                    icon: BookOpen,
                    color: "text-gold"
                  },
                  {
                    title: "Dedicated Customer Support",
                    desc: "Receive assistance with Demat account opening, KYC, platform navigation, account-related queries, and access to the financial products available through the Angel One platform.",
                    icon: Users,
                    color: "text-slate-300"
                  }
                ].map((item, idx) => {
                  const WhyIcon = item.icon;
                  return (
                    <div key={idx} className="glass-card glass-card-hover p-6 flex flex-col items-start text-left space-y-4 border-white/5 bg-slate-900/20">
                      <div className={cn("w-12 h-12 rounded-2xl bg-slate-950 border border-white/5 flex items-center justify-center", item.color)}>
                        <WhyIcon className="w-6 h-6" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-lg font-bold text-white"><HighlightText text={item.title} /></h3>
                        <p className="text-slate-400 text-xs md:text-sm leading-relaxed"><HighlightText text={item.desc} /></p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Platform Benefits */}
              <div className="pt-10 border-t border-white/5 space-y-6">
                <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-500">PLATFORM BENEFITS</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {[
                    { title: "Trusted Angel One Platform", desc: "Access equities, derivatives, mutual funds, ETFs, IPOs, bonds, and more through a secure and reliable trading platform." },
                    { title: "Easy Digital Account Opening", desc: "Fast online Demat & Trading Account opening with a simple and paperless KYC process." },
                    { title: "Advanced Trading Technology", desc: "Experience fast order execution, live market data, powerful charting tools, and mobile & web trading." },
                    { title: "Dedicated Support", desc: "Our team assists you with onboarding, platform usage, and account-related support whenever you need it." }
                  ].map((p, i) => (
                    <div key={i} className="flex items-start gap-2 text-left">
                      <Check className="w-4 h-4 text-emerald-400 mt-1 shrink-0" />
                      <div>
                        <span className="text-xs font-bold text-white block mb-0.5"><HighlightText text={p.title} /></span>
                        <span className="text-[10px] text-slate-500 font-semibold leading-relaxed block"><HighlightText text={p.desc} /></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* --- INTERACTIVE WEALTH CALCULATOR --- */}
          <section id="calculator" className="py-24 px-6 relative z-10 max-w-7xl mx-auto">
            <div className="text-center mb-16 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-xs font-bold uppercase tracking-wider">
                Wealth Projection
              </div>
              <h2 className="text-3xl md:text-5xl font-display font-bold">
                Interactive <span className="gold-gradient-text">Compounding Calculator</span>
              </h2>
              <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
                See the mathematical power of systematic investing and professional portfolio advisory compounding over time.
              </p>

              <div className="flex justify-center pt-6">
                <div className="bg-slate-950 border border-white/5 rounded-full p-1 flex shadow-inner">
                  <button
                    onClick={() => setCalcType('sip')}
                    className={cn(
                      "px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5",
                      calcType === 'sip' ? "bg-gold text-slate-50 font-black shadow" : "text-slate-400 hover:text-white"
                    )}
                  >
                    <Calculator className="w-3.5 h-3.5" /> SIP Calculator
                  </button>
                  <button
                    onClick={() => setCalcType('pms')}
                    className={cn(
                      "px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5",
                      calcType === 'pms' ? "bg-gold text-slate-50 font-black shadow" : "text-slate-400 hover:text-white"
                    )}
                  >
                    <BriefcaseBusiness className="w-3.5 h-3.5" /> PMS Lump Sum Projector
                  </button>
                </div>
              </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 items-stretch">
              {/* Controls Panel */}
              <div className="lg:col-span-7 glass-card p-6 md:p-8 flex flex-col justify-between space-y-8 border-white/10 bg-slate-900/60 shadow-xl text-left">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-gold" />
                    <span>{calcType === 'sip' ? 'Systematic Investment Plan (SIP) Parameters' : 'PMS Lump Sum Growth Projections'}</span>
                  </h3>
                  <p className="text-slate-400 text-xs mt-1">
                    Drag the sliders below to estimate the potential growth of your financial portfolio.
                  </p>
                </div>

                <div className="space-y-6">
                  {calcType === 'sip' ? (
                    <>
                      {/* SIP Amount */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-semibold text-slate-300">
                          <span>Monthly SIP Amount:</span>
                          <span className="text-gold font-bold text-sm">{formatCurrency(sipMonthly)}</span>
                        </div>
                        <input
                          type="range"
                          min="500"
                          max="100000"
                          step="500"
                          value={sipMonthly}
                          onChange={(e) => setSipMonthly(parseInt(e.target.value))}
                          className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-gold border border-white/5"
                        />
                        <div className="flex justify-between text-[9px] text-slate-500 font-bold uppercase">
                          <span>₹500</span>
                          <span>₹10,000</span>
                          <span>₹50,000</span>
                          <span>₹1,00,000</span>
                        </div>
                      </div>

                      {/* SIP Rate */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-semibold text-slate-300">
                          <span>Expected Annual Return (p.a.):</span>
                          <span className="text-gold font-bold text-sm">{sipRate}%</span>
                        </div>
                        <input
                          type="range"
                          min="5"
                          max="30"
                          step="0.5"
                          value={sipRate}
                          onChange={(e) => setSipRate(parseFloat(e.target.value))}
                          className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-gold border border-white/5"
                        />
                        <div className="flex justify-between text-[9px] text-slate-500 font-bold uppercase">
                          <span>5%</span>
                          <span>12% (Equity Avg)</span>
                          <span>20% (High Growth)</span>
                          <span>30%</span>
                        </div>
                      </div>

                      {/* SIP Years */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-semibold text-slate-300">
                          <span>Duration / Time Period:</span>
                          <span className="text-gold font-bold text-sm">{sipYears} Years</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="40"
                          value={sipYears}
                          onChange={(e) => setSipYears(parseInt(e.target.value))}
                          className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-gold border border-white/5"
                        />
                        <div className="flex justify-between text-[9px] text-slate-500 font-bold uppercase">
                          <span>1 Year</span>
                          <span>10 Years</span>
                          <span>25 Years</span>
                          <span>40 Years</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* PMS Lump Sum Amount */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-semibold text-slate-300">
                          <span>Lump Sum PMS Investment:</span>
                          <span className="text-gold font-bold text-sm">{formatCurrency(pmsLumpSum)}</span>
                        </div>
                        <input
                          type="range"
                          min="50000"
                          max="5000000"
                          step="50000"
                          value={pmsLumpSum}
                          onChange={(e) => setPmsLumpSum(parseInt(e.target.value))}
                          className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-gold border border-white/5"
                        />
                        <div className="flex justify-between text-[9px] text-slate-500 font-bold uppercase">
                          <span>₹50,000</span>
                          <span>₹5,00,000</span>
                          <span>₹25,00,000</span>
                          <span>₹50,00,000</span>
                        </div>
                      </div>

                      {/* PMS Rate */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-semibold text-slate-300">
                          <span>Expected Advisory Growth Rate (p.a.):</span>
                          <span className="text-gold font-bold text-sm">{pmsRate}%</span>
                        </div>
                        <input
                          type="range"
                          min="5"
                          max="30"
                          step="0.5"
                          value={pmsRate}
                          onChange={(e) => setPmsRate(parseFloat(e.target.value))}
                          className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-gold border border-white/5"
                        />
                        <div className="flex justify-between text-[9px] text-slate-500 font-bold uppercase">
                          <span>5%</span>
                          <span>15% (PMS Target)</span>
                          <span>22% (Active Advisor)</span>
                          <span>30%</span>
                        </div>
                      </div>

                      {/* PMS Years */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-semibold text-slate-300">
                          <span>Advisory Horizon:</span>
                          <span className="text-gold font-bold text-sm">{pmsYears} Years</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="30"
                          value={pmsYears}
                          onChange={(e) => setPmsYears(parseInt(e.target.value))}
                          className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-gold border border-white/5"
                        />
                        <div className="flex justify-between text-[9px] text-slate-500 font-bold uppercase">
                          <span>1 Year</span>
                          <span>5 Years</span>
                          <span>15 Years</span>
                          <span>30 Years</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="pt-4 border-t border-white/5 text-[10px] text-slate-500">
                  Disclaimer: Projections are computed based on compound interest equations. Actual returns are subject to market volatility and performance ratios. Past record is not guaranteed of future outcomes.
                </div>
              </div>

              {/* Results Display Panel */}
              <div className="lg:col-span-5 glass-card border-white/10 bg-gradient-to-b from-slate-900/30 via-slate-950/40 to-slate-950/80 p-6 md:p-8 flex flex-col justify-between text-center relative overflow-hidden shadow-xl">
                <div className="absolute top-4 right-4 bg-slate-950 border border-white/5 rounded-full px-3 py-1 text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                  Compound Projection
                </div>

                <div className="space-y-6 pt-6 text-left">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Total Principal Invested</span>
                    <div className="text-xl font-bold text-white">
                      {calcType === 'sip' ? formatCurrency(sipTotalInvested) : formatCurrency(pmsTotalInvested)}
                    </div>
                  </div>

                  <div className="space-y-1 py-4 border-y border-white/5">
                    <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Estimated Returns Share</span>
                    <div className="text-xl font-bold text-emerald-400">
                      + {calcType === 'sip' ? formatCurrency(sipEstReturns) : formatCurrency(pmsEstReturns)}
                    </div>
                  </div>

                  <div className="space-y-1 bg-slate-950/60 p-4 rounded-2xl border border-white/5">
                    <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Future Portfolio Value</span>
                    <div className="text-3xl font-display font-black text-gold mt-1">
                      {calcType === 'sip' ? formatCurrency(sipFutureValue) : formatCurrency(pmsFutureValue)}
                    </div>
                  </div>
                </div>

                <div className="mt-8 space-y-3">
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="btn-gold w-full py-4 text-xs font-black text-slate-50 uppercase tracking-wider flex items-center justify-center gap-1 shadow-lg shadow-gold/10 hover:shadow-gold/20"
                  >
                    Inquire Investment Plan <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* --- THE PROCESS SECTION --- */}
          <section id="methodology" className="py-24 px-6 relative z-10">
            <div className="max-w-7xl mx-auto text-center space-y-16">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-xs font-bold uppercase tracking-wider">
                  THE PROCESS
                </div>
                <h2 className="text-3xl md:text-5xl font-display font-bold">
                  How We Assist You <br className="hidden md:block" />
                  <span className="gold-gradient-text text-2xl md:text-4xl mt-2 block">Through the Angel One Platform</span>
                </h2>
                <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
                  Getting started with Asset Aura is simple and seamless. As an Authorized Person/Sub-Broker of Angel One, we guide you through every step of the account opening process and help you access financial products and services available on the Angel One platform.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  {
                    step: "01",
                    title: "Schedule a Consultation",
                    desc: "Contact us to book an appointment at our Mohali office or connect with us virtually. Our team will understand your requirements and explain the account opening process and the services available through the Angel One platform."
                  },
                  {
                    step: "02",
                    title: "Complete Your Onboarding",
                    desc: "We assist you with Demat and Trading Account opening, KYC verification, documentation, and platform activation, ensuring a smooth and hassle-free onboarding experience."
                  },
                  {
                    step: "03",
                    title: "Access the Angel One Platform",
                    desc: "Once your account is activated, you can access the Angel One platform to invest and trade across Equities, Mutual Funds, SIPs, ETFs, IPOs, Derivatives, PMS (where applicable), and other financial products offered through the platform."
                  },
                  {
                    step: "04",
                    title: "Ongoing Support",
                    desc: "Our relationship doesn't end after account activation. We continue to assist you with platform navigation, account-related support, and help you understand the available investment products so you can use the platform confidently."
                  }
                ].map((item, idx) => (
                  <div key={idx} className="glass-card border-white/5 bg-slate-900/30 p-6 md:p-8 flex flex-col justify-between space-y-6 relative hover:border-white/10 hover:bg-slate-900/50 transition-all">
                    <div className="space-y-4 text-left">
                      <div className="w-10 h-10 rounded-xl bg-gold/10 border border-gold/30 flex items-center justify-center text-gold font-bold text-sm shrink-0">
                        {item.step}
                      </div>
                      <h3 className="text-lg font-bold text-white">{item.title}</h3>
                      <p className="text-slate-400 text-xs leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* --- FINANCIAL EDUCATION SECTION --- */}
          <section id="education" className="py-24 px-6 relative z-10 max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-12 gap-16 items-center">

              <div className="lg:col-span-5 space-y-6 text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/25 text-gold text-xs font-bold uppercase tracking-wider">
                  FINANCIAL EDUCATION
                </div>
                <h2 className="text-3xl md:text-5xl font-display font-black leading-tight text-white">
                  Learn, Understand &<br />
                  <span className="gold-gradient-text">Invest with Confidence</span>
                </h2>
                <p className="text-slate-400 text-xs md:text-sm leading-relaxed">
                  At Asset Aura, we believe informed investors make better financial decisions. As an Authorized Person/Sub-Broker of Angel One, we provide educational support to help clients understand financial markets and the investment products available through the Angel One platform. Our objective is to improve financial awareness—not to provide guaranteed returns or personalized investment advice.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="btn-gold py-3 px-6 text-xs font-bold shadow-lg shadow-gold/15"
                  >
                    Inquire Education Schedule
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
                {[
                  {
                    title: "Market Fundamentals",
                    desc: "Learn the basics of the Indian stock market, stock exchanges, market participants, and the factors that influence market movements."
                  },
                  {
                    title: "Trading Platform Guidance",
                    desc: "Understand how to use the Angel One platform, including account management, watchlists, order placement, portfolio tracking, market research tools, and other platform features."
                  },
                  {
                    title: "Mutual Funds, SIPs, SWPs & STPs",
                    desc: "Learn how Mutual Funds, SIPs, SWPs, and STPs work, their benefits, associated risks, and how they can support long-term financial planning."
                  },
                  {
                    title: "Stocks & Equity Markets",
                    desc: "Understand equity investing, company fundamentals, market risks, and the trading process through the Angel One platform."
                  },
                  {
                    title: "Insurance & Financial Awareness",
                    desc: "Gain knowledge about Life and Health Insurance products available through the Angel One platform, including their features, benefits, and the importance of financial protection as part of overall financial planning."
                  }
                ].map((point, index) => (
                  <div key={index} className="glass-card border-white/5 bg-slate-900/20 p-6 text-left space-y-3">
                    <div className="w-8 h-8 rounded-lg bg-gold/10 border border-gold/20 flex items-center justify-center text-gold font-bold text-xs shrink-0">
                      {index + 1}
                    </div>
                    <h4 className="text-sm font-bold text-white">{point.title}</h4>
                    <p className="text-slate-400 text-[11px] leading-relaxed">{point.desc}</p>
                  </div>
                ))}
              </div>

            </div>
          </section>

          {/* --- DEMAT ONBOARDING SECTION --- */}
          <section id="demat-onboarding" className="py-24 px-6 bg-slate-950/40 border-y border-white/5 relative z-10">
            <div className="max-w-7xl mx-auto">

              <div className="text-center mb-16 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-xs font-bold uppercase tracking-wider">
                  SECTION 1 – ONBOARDING ROADMAP
                </div>
                <h2 className="text-3xl md:text-5xl font-display font-bold">
                  OPEN YOUR ACCOUNT <br className="hidden md:block" />
                  <span className="gold-gradient-text text-2xl md:text-3xl mt-2 block">Start Investing Through the Angel One Platform</span>
                </h2>
                <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
                  Open your Demat and Trading Account through the trusted Angel One platform with assistance from Asset Aura. Our team helps you complete the onboarding process quickly and securely.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
                {[
                  {
                    step: "01",
                    title: "Register Online",
                    desc: "Submit your basic details to begin your Demat and Trading Account opening through the Angel One platform.",
                    perk: "Simple Online Registration"
                  },
                  {
                    step: "02",
                    title: "Complete KYC",
                    desc: "Upload your PAN, Aadhaar, and other required documents to complete the digital KYC process as per regulatory requirements.",
                    perk: "Paperless Verification"
                  },
                  {
                    step: "03",
                    title: "Account Verification",
                    desc: "Your details are verified and your Demat and Trading Account is activated through the Angel One platform.",
                    perk: "Secure & SEBI-Compliant Process"
                  },
                  {
                    step: "04",
                    title: "Start Investing",
                    desc: "Access equities, mutual funds, ETFs, IPOs, derivatives, and other financial products available through the Angel One platform.",
                    perk: "Platform Ready"
                  }
                ].map((item, idx) => (
                  <div key={idx} className="glass-card border-white/5 bg-slate-900/30 p-6 flex flex-col justify-between space-y-6 hover:border-white/10 hover:bg-slate-900/50 transition-all">
                    <div className="space-y-3">
                      <span className="text-[10px] text-gold uppercase tracking-widest font-extrabold">Step {item.step}</span>
                      <h3 className="text-base font-bold text-white">{item.title}</h3>
                      <p className="text-slate-400 text-xs leading-relaxed">{item.desc}</p>
                    </div>
                    <div className="pt-3 border-t border-white/5 flex items-center gap-1.5 text-[10px] text-slate-500 font-semibold uppercase">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{item.perk}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-12 text-center">
                <button
                  onClick={() => setIsDematModalOpen(true)}
                  className="px-8 py-3.5 bg-gold hover:bg-gold-dark text-slate-50 rounded-full font-bold text-xs shadow-lg shadow-gold/15 transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center mx-auto gap-2"
                >
                  Open Your Angel One Demat Account <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          </section>

          {/* --- TESTIMONIALS SLIDER SECTION --- */}
          <section className="py-24 px-6 relative z-10">
            <div className="max-w-5xl mx-auto">

              <div className="text-center mb-16 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/25 text-gold text-xs font-bold uppercase tracking-wider">
                  SECTION 2 – WHY CLIENTS CHOOSE US
                </div>
                <h2 className="text-3xl md:text-5xl font-display font-bold">
                  CLIENT EXPERIENCES <br className="hidden md:block" />
                  <span className="gold-gradient-text text-2xl md:text-4xl mt-2 block">Why Investors Choose Asset Aura</span>
                </h2>
                <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
                  Asset Aura helps clients access the Angel One platform with a smooth onboarding experience, dedicated support, and investor education designed to simplify investing.
                </p>
              </div>

              {/* Testimonial Box */}
              <div className="relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={testimonialIdx}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4 }}
                    className="glass-card border-white/10 bg-slate-900/60 p-8 md:p-12 shadow-2xl relative overflow-hidden text-left"
                  >
                    <div className="absolute right-8 top-4 text-white/[0.02] text-[180px] font-serif select-none pointer-events-none font-bold">
                      “
                    </div>

                    <div className="flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
                      <div className="space-y-6 max-w-2xl">
                        <div className="flex items-center gap-1 text-gold">
                          {[1, 2, 3, 4, 5].map(s => <Star key={s} className="w-3.5 h-3.5 fill-gold text-gold" />)}
                        </div>

                        <p className="text-slate-200 text-sm md:text-base italic font-medium leading-relaxed">
                          "{TESTIMONIALS_DATA[testimonialIdx].quote}"
                        </p>

                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-full bg-gradient-to-tr flex items-center justify-center font-display font-black text-white shadow-md shrink-0 text-xs",
                            TESTIMONIALS_DATA[testimonialIdx].avatarGrad
                          )}>
                            {TESTIMONIALS_DATA[testimonialIdx].name.charAt(0)}
                          </div>

                          <div className="space-y-0.5">
                            <h4 className="font-bold text-white text-sm">{TESTIMONIALS_DATA[testimonialIdx].name}</h4>
                            <p className="text-slate-500 text-[10px] font-semibold">{TESTIMONIALS_DATA[testimonialIdx].role} &bull; {TESTIMONIALS_DATA[testimonialIdx].location}</p>
                          </div>
                        </div>
                      </div>

                      {/* Payout highlight card */}
                      <div className="w-full md:w-auto shrink-0 bg-slate-950/60 p-4 rounded-xl border border-white/5 text-center md:text-left space-y-1 max-w-[200px] mx-auto md:mx-0">
                        <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Client Profile</span>
                        <div className="text-lg font-display font-black text-gold-light">{TESTIMONIALS_DATA[testimonialIdx].stats}</div>
                        <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-white text-[9px] font-bold uppercase tracking-wide">
                          <Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" /> {TESTIMONIALS_DATA[testimonialIdx].badge}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Slide Arrows */}
                <div className="flex justify-center md:justify-end gap-3 mt-6">
                  <button
                    onClick={prevTestimonial}
                    className="w-10 h-10 rounded-full border border-white/10 hover:border-white/20 bg-slate-900/60 flex items-center justify-center text-slate-400 hover:text-white transition-all active:scale-95 animate-none"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextTestimonial}
                    className="w-10 h-10 rounded-full border border-white/10 hover:border-white/20 bg-slate-900/60 flex items-center justify-center text-slate-400 hover:text-white transition-all active:scale-95 animate-none"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="mt-12 p-6 rounded-2xl bg-slate-900/50 border border-white/5 text-center space-y-3">
                <div className="text-gold font-bold text-sm tracking-wider uppercase">Trusted Support • Secure Onboarding • Angel One Platform Access</div>
                <p className="text-slate-400 text-xs leading-relaxed max-w-3xl mx-auto">
                  Asset Aura is an Authorized Person/Sub-Broker of Angel One, helping clients open Demat and Trading Accounts and access financial products available through the Angel One platform.
                </p>
              </div>

            </div>
          </section>
        </>
      )}

      {/* --- FOOTER --- */}
      <footer className="pt-20 pb-10 px-6 border-t border-white/5 bg-slate-950/80 relative z-10 text-left">
        <div className="max-w-7xl mx-auto space-y-12">

          <div className="grid md:grid-cols-2 lg:grid-cols-12 gap-8 items-start">

            {/* Column 1: Info */}
            <div className="lg:col-span-5 space-y-4">
              <div className="origin-left mb-6">
                <AssetAuraLogo className="scale-110 sm:scale-125 origin-left" />
              </div>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-sm mt-4">
                <strong className="text-slate-400">About Asset Aura</strong><br />
                Asset Aura is an Authorized Person/Sub-Broker of Angel One, providing seamless access to the Angel One platform. We assist clients with Demat & Trading Account opening, onboarding, platform support, and access to a wide range of financial products, including Equities, Mutual Funds, ETFs, IPOs, Derivatives, Insurance, and other investment solutions available through the Angel One platform.
              </p>
              <div className="flex gap-2">
                {[
                  { Icon: Facebook, link: "https://www.facebook.com/share/1DTQufEsoD/?mibextid=wwXIfr" },
                  { Icon: Linkedin, link: "https://www.linkedin.com/in/asset-aura-84267b411/?trk=public-profile-join-page" },
                  { Icon: Instagram, link: "https://www.instagram.com/assetaura_?igsh=MTZkc2ZhMGhzbnNzag%3D%3D&utm_source=qr" }
                ].map((item, i) => (
                  <a
                    key={i}
                    href={item.link}
                    className="w-8 h-8 rounded-full bg-white/5 border border-white/5 flex items-center justify-center hover:bg-gold/15 hover:border-gold/30 hover:text-gold transition-all text-slate-400"
                  >
                    <item.Icon className="w-3.5 h-3.5 animate-none" />
                  </a>
                ))}
              </div>
            </div>

            {/* Column 2: Links */}
            <div className="lg:col-span-2 space-y-4 relative z-20">
              <h4 className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400">Offerings</h4>
              <ul className="space-y-2.5 text-xs text-slate-500 font-semibold">
                <li><button onClick={() => { setActiveOffering('equity'); setCurrentPage('home'); window.scrollTo(0, 0); }} className="hover:text-gold transition-colors text-left cursor-pointer w-full">Equity Trading</button></li>
                <li><button onClick={() => { setActiveOffering('mutual_funds'); setCurrentPage('home'); window.scrollTo(0, 0); }} className="hover:text-gold transition-colors text-left cursor-pointer w-full">Mutual Funds</button></li>
                <li><button onClick={() => { setActiveOffering('ipos'); setCurrentPage('home'); window.scrollTo(0, 0); }} className="hover:text-gold transition-colors text-left cursor-pointer w-full">ETFs & IPOs</button></li>
                <li><button onClick={() => { setActiveOffering('derivatives'); setCurrentPage('home'); window.scrollTo(0, 0); }} className="hover:text-gold transition-colors text-left cursor-pointer w-full">Futures & Options</button></li>
                <li><button onClick={() => { setActiveOffering('insurance'); setCurrentPage('home'); window.scrollTo(0, 0); }} className="hover:text-gold transition-colors text-left cursor-pointer w-full">Insurance Solutions</button></li>
                <li><button onClick={() => { setActiveOffering('fixed_income'); setCurrentPage('home'); window.scrollTo(0, 0); }} className="hover:text-gold transition-colors text-left cursor-pointer w-full">Bonds & Fixed Income</button></li>
                <li><button onClick={() => { setActiveOffering(null); setCurrentPage('home'); setTimeout(() => document.getElementById('demat-onboarding')?.scrollIntoView({ behavior: 'smooth' }), 100); }} className="hover:text-gold transition-colors text-left cursor-pointer w-full">Demat & Trading Account</button></li>
                <li><button onClick={() => { setActiveOffering(null); setCurrentPage('home'); setTimeout(() => document.getElementById('education')?.scrollIntoView({ behavior: 'smooth' }), 100); }} className="hover:text-gold transition-colors text-left cursor-pointer w-full">Investor Education</button></li>
              </ul>
            </div>

            {/* Column 3: Legal */}
            <div className="lg:col-span-2 space-y-4 relative z-20">
              <h4 className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400">Company</h4>
              <ul className="space-y-2.5 text-xs text-slate-500 font-semibold">
                <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('about'); window.scrollTo(0, 0); }} className="hover:text-gold transition-colors">About Asset Aura</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setTimeout(() => document.getElementById('why-us')?.scrollIntoView({ behavior: 'smooth' }), 100); }} className="hover:text-gold transition-colors">Why Choose Asset Aura</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setTimeout(() => document.getElementById('methodology')?.scrollIntoView({ behavior: 'smooth' }), 100); }} className="hover:text-gold transition-colors">How It Works</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setTimeout(() => document.getElementById('demat-onboarding')?.scrollIntoView({ behavior: 'smooth' }), 100); }} className="hover:text-gold transition-colors">Angel One Platform</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); setActiveOffering(null); setCurrentPage('careers'); window.scrollTo(0, 0); }} className="hover:text-gold transition-colors">Careers</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('faq'); window.scrollTo(0, 0); }} className="hover:text-gold transition-colors">FAQs</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('contact'); window.scrollTo(0, 0); }} className="hover:text-gold transition-colors">Contact Us</a></li>
              </ul>
            </div>

            {/* Column 4: Contact */}
            <div className="lg:col-span-3 space-y-4 relative z-20">
              <h4 className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400">Contact</h4>
              <ul className="space-y-2 text-xs text-slate-500 font-semibold">
                <li className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-gold shrink-0" />
                  <a href="mailto:sardararshpreetsingh@gmail.com" className="text-slate-400 hover:text-gold transition-colors">sardararshpreetsingh@gmail.com</a>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-gold shrink-0" />
                  <a href="tel:+919988988208" className="text-slate-400 hover:text-gold transition-colors">+91 99889 88208</a>
                </li>
                <li className="flex items-start gap-2">
                  <Globe className="w-3.5 h-3.5 text-gold shrink-0 mt-0.5" />
                  <span className="text-slate-400 leading-normal">
                    D235 A, Starkedge Towers, 2nd floor near Hindustan Times,<br />
                    Phase 8B, Industrial Area, Sector 74, Sahibzada Ajit Singh Nagar, Punjab 160074
                  </span>
                </li>
              </ul>
            </div>

          </div>

          {/* Detailed compliance regulatory disclosures */}
          <div className="pt-8 border-t border-white/5 space-y-4 text-[10px] text-slate-600 leading-relaxed">
            <p>
              <strong className="text-slate-400">Common Disclaimer:</strong><br />
              Investments in securities market are subject to market risk, read all the related documents carefully before investing. We collect, retain, and use your contact information for legitimate business purposes only, to contact you and to provide you information & latest updates regarding our products & services. We do not sell or rent your contact information to third parties. Please note that by submitting the above-mentioned details, you are authorizing us to Call/SMS you even though you may be registered under DND. We shall Call/SMS you for a period of 12 months. Brokerage will not exceed the SEBI prescribed limit.
            </p>
          </div>

          <div className="pt-4 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] text-slate-700">
            <p>&copy; {new Date().getFullYear()} Asset Aura Financial Services. All rights reserved.</p>
            <div className="flex gap-4 font-bold uppercase tracking-wider">
              <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-slate-800" /> SEBI COMPLIANT</span>
              <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-slate-800" /> ANGEL ONE PARTNER</span>
            </div>
          </div>

        </div>
      </footer>
    </div>
  );
}
