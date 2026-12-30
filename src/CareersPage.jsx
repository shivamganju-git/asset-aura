import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Briefcase,
  ChevronDown,
  CheckCircle2,
  Check,
  Upload,
  FileText,
  X,
  Loader2,
} from 'lucide-react';
import {
  COMPANY_NAME,
  MAX_RESUME_BYTES,
  EXPERIENCE_OPTIONS,
  LIMITS,
  validateApplicationFields,
} from './careersShared.js';

const INPUT_CLASS =
  'w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all text-xs';
const LABEL_CLASS = 'text-xs font-semibold text-slate-300';

const EMPTY_FORM = {
  jobTitle: '',
  fullName: '',
  phone: '',
  email: '',
  city: '',
  qualification: '',
  experience: '',
  message: '',
};

const Required = () => <span className="text-red-500 font-bold">*</span>;

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the file.'));
    reader.readAsDataURL(file);
  });
}

async function startsWithPdfSignature(file) {
  const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  return String.fromCharCode(...head) === '%PDF-';
}

// How many bullet points each card shows before "View full details".
const PREVIEW_POINTS = 3;

const PointList = ({ points }) => (
  <ul className="space-y-2.5">
    {points.map((point, j) => (
      <li key={j} className="flex gap-3 items-start text-slate-400 text-xs md:text-sm leading-relaxed">
        <span className="w-5 h-5 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center shrink-0 mt-0.5">
          <Check className="w-3 h-3 text-gold" aria-hidden="true" />
        </span>
        <span>{point}</span>
      </li>
    ))}
  </ul>
);

const JobCard = ({ job, isOpen, onToggle, onApply }) => {
  const detailsId = `job-details-${job.id}`;
  const [first, ...otherSections] = job.sections;
  const previewPoints = first ? first.points.slice(0, PREVIEW_POINTS) : [];
  const morePoints = first ? first.points.slice(PREVIEW_POINTS) : [];
  const hasDetails = morePoints.length > 0 || otherSections.length > 0 || Boolean(job.closing);

  return (
    <article className="glass-card border-white/10 bg-slate-900/40 rounded-3xl p-6 md:p-8 text-left">
      <h3 className="text-xl md:text-2xl font-display font-black text-white">{job.title}</h3>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-3 text-xs font-semibold text-slate-400">
        {job.location && (
          <span className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-gold" aria-hidden="true" />
            {job.location}
          </span>
        )}
        {job.jobType && (
          <span className="flex items-center gap-1.5">
            <Briefcase className="w-4 h-4 text-gold" aria-hidden="true" />
            {job.jobType}
          </span>
        )}
      </div>

      {job.intro.length > 0 && (
        <div className="mt-5 space-y-2">
          <h4 className="text-[10px] uppercase font-extrabold tracking-widest text-slate-500">About the role</h4>
          {job.intro.map((p, i) => (
            <p key={i} className="text-slate-400 text-xs md:text-sm leading-relaxed">{p}</p>
          ))}
        </div>
      )}

      {/* Always visible: the first section's first few points */}
      {first && (first.title || previewPoints.length > 0) && (
        <div className="mt-5 space-y-3">
          {first.title && <h4 className="text-sm font-bold text-white">{first.title}</h4>}
          <PointList points={previewPoints} />
        </div>
      )}

      <AnimatePresence initial={false}>
        {isOpen && hasDetails && (
          <motion.div
            id={detailsId}
            key="details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="space-y-6">
              {morePoints.length > 0 && (
                <div className="pt-2.5">
                  <PointList points={morePoints} />
                </div>
              )}
              {otherSections.map((section, i) => (
                <div key={i} className={`space-y-3 ${i === 0 && morePoints.length === 0 ? 'pt-6' : ''}`}>
                  {section.title && <h4 className="text-sm font-bold text-white">{section.title}</h4>}
                  <PointList points={section.points} />
                </div>
              ))}
              {job.closing && <p className="text-slate-300 text-xs md:text-sm font-semibold pt-1">{job.closing}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-6 pt-6 border-t border-white/5">
        {hasDetails && (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            aria-controls={detailsId}
            className="px-5 py-3 rounded-xl border border-white/10 bg-slate-950/60 hover:border-gold/40 text-xs font-bold text-white transition-colors flex items-center justify-center gap-2"
          >
            {isOpen ? 'Hide details' : 'View full details'}
            <ChevronDown
              className={`w-4 h-4 text-gold transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        )}
        <button
          type="button"
          onClick={onApply}
          className="btn-gold py-3 px-6 text-xs font-bold text-slate-50 uppercase tracking-wider"
        >
          Apply Now →
        </button>
      </div>
    </article>
  );
};

const SuccessModal = ({ onClose }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    // Focus the dialog itself (not the ✕ button) so no focus ring appears on open.
    dialogRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    // Capture phase, so the site's accessibility widget can't swallow the key first.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-100/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-success-title"
        initial={{ scale: 0.95, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 10 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-slate-950 border border-white/10 rounded-3xl p-8 shadow-2xl text-center overflow-hidden outline-none"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gold-dark via-gold to-gold-light" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-900 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="w-16 h-16 mx-auto bg-emerald-500/20 rounded-full flex items-center justify-center border border-emerald-500/30">
          <CheckCircle2 className="w-8 h-8 text-emerald-400" aria-hidden="true" />
        </div>
        <h3 id="apply-success-title" className="mt-5 text-xl font-display font-black text-white">
          Thank you for applying to {COMPANY_NAME}!
        </h3>
        <p className="mt-3 text-slate-400 text-xs md:text-sm leading-relaxed">
          Our team will review your application and contact you if your profile is a match.
        </p>
        <div className="mt-6 flex justify-center">
          <button type="button" onClick={onClose} className="btn-gold py-3 px-10 text-xs font-bold text-slate-50">
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const CareersPage = () => {
  const [jobs, setJobs] = useState([]);
  const [jobsState, setJobsState] = useState('loading'); // loading | ready | error
  const [openJobId, setOpenJobId] = useState(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [resume, setResume] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const formRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/careers');
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) throw new Error('Failed to load jobs');
        const data = await res.json();
        if (!cancelled) {
          setJobs(Array.isArray(data) ? data : []);
          setJobsState('ready');
        }
      } catch (err) {
        console.error('Error loading jobs:', err);
        if (!cancelled) setJobsState('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleApply = (job) => {
    setForm((f) => ({ ...f, jobTitle: job.title.slice(0, LIMITS.jobTitle) }));
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const fields = validateApplicationFields(form);
    if (fields.error) return setFormError(fields.error);

    if (!resume) return setFormError('Please attach your resume (PDF).');
    const looksPdf = resume.type === 'application/pdf' || /\.pdf$/i.test(resume.name);
    if (!looksPdf || !(await startsWithPdfSignature(resume))) return setFormError('Resume must be a PDF file.');
    if (resume.size > MAX_RESUME_BYTES) return setFormError('Resume must be 3 MB or smaller.');

    setSubmitting(true);
    try {
      const dataUrl = await readFileAsDataUrl(resume);
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...fields.value,
          resume: { name: resume.name, data: dataUrl.split(',')[1] || '' },
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setForm(EMPTY_FORM);
        setResume(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        setShowSuccess(true);
      } else if ((res.status === 400 || res.status === 429) && data.error) {
        setFormError(data.error);
      } else {
        setFormError('Something went wrong while sending your application. Please try again.');
      }
    } catch (err) {
      console.error('Application submit failed:', err);
      setFormError('Could not reach the server. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-24 min-h-screen">
      <div className="text-center space-y-4 pt-12 pb-8 px-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-xs font-bold uppercase tracking-wider">
          Careers
        </div>
        <h1 className="text-4xl md:text-6xl font-display font-black text-white">
          Join <span className="gold-gradient-text">{COMPANY_NAME}</span>
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
          See our open positions and apply online.
        </p>
      </div>

      {/* Open positions */}
      <section className="py-12 px-6 bg-slate-950/40 relative z-10 border-t border-white/5" aria-label="Open positions">
        <div className="max-w-4xl mx-auto space-y-6">
          {jobsState === 'loading' && (
            <p className="text-center text-slate-400 text-sm flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-gold" aria-hidden="true" />
              Loading open positions...
            </p>
          )}
          {jobsState === 'error' && (
            <p className="text-center text-slate-400 text-sm">
              We couldn't load our open positions right now. You can still apply using the form below.
            </p>
          )}
          {jobsState === 'ready' && jobs.length === 0 && (
            <p className="text-center text-slate-400 text-sm">
              There are no open positions right now, but you can still apply using the form below.
            </p>
          )}
          {jobsState === 'ready' &&
            jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                isOpen={openJobId === job.id}
                onToggle={() => setOpenJobId((id) => (id === job.id ? null : job.id))}
                onApply={() => handleApply(job)}
              />
            ))}
        </div>
      </section>

      {/* Application form */}
      <section ref={formRef} id="apply" className="py-16 px-6 relative z-10 scroll-mt-24">
        <div className="max-w-3xl mx-auto">
          <div className="glass-card border-white/10 bg-slate-900/60 p-6 md:p-8 shadow-xl relative overflow-hidden text-left">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gold-dark via-gold to-gold-light" />
            <h2 className="text-2xl md:text-3xl font-display font-black text-white">
              Apply <span className="gold-gradient-text">Online</span>
            </h2>
            <p className="text-slate-400 text-xs md:text-sm mt-2">
              Fields marked <Required /> are required.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="apply-job" className={LABEL_CLASS}>Job you are interested in</label>
                <input
                  id="apply-job"
                  type="text"
                  maxLength={LIMITS.jobTitle}
                  value={form.jobTitle}
                  onChange={update('jobTitle')}
                  placeholder="Type any job role, or leave blank"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="apply-name" className={LABEL_CLASS}>Full Name <Required /></label>
                  <input id="apply-name" type="text" required maxLength={LIMITS.fullName} autoComplete="name"
                    value={form.fullName} onChange={update('fullName')} placeholder="Your full name" className={INPUT_CLASS} />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="apply-phone" className={LABEL_CLASS}>Phone Number <Required /></label>
                  <input id="apply-phone" type="tel" required maxLength={20} autoComplete="tel" inputMode="tel"
                    value={form.phone} onChange={update('phone')} placeholder="10-digit mobile number" className={INPUT_CLASS} />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="apply-email" className={LABEL_CLASS}>Email Address <Required /></label>
                  <input id="apply-email" type="email" required maxLength={LIMITS.email} autoComplete="email"
                    value={form.email} onChange={update('email')} placeholder="you@example.com" className={INPUT_CLASS} />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="apply-city" className={LABEL_CLASS}>Current City</label>
                  <input id="apply-city" type="text" maxLength={LIMITS.city} autoComplete="address-level2"
                    value={form.city} onChange={update('city')} placeholder="e.g. Mohali" className={INPUT_CLASS} />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="apply-qualification" className={LABEL_CLASS}>Highest Qualification <Required /></label>
                  <input id="apply-qualification" type="text" required maxLength={LIMITS.qualification}
                    value={form.qualification} onChange={update('qualification')} placeholder="e.g. B.Com, MBA" className={INPUT_CLASS} />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="apply-experience" className={LABEL_CLASS}>Experience <Required /></label>
                  <select id="apply-experience" required value={form.experience} onChange={update('experience')} className={INPUT_CLASS}>
                    <option value="" disabled>Select your experience</option>
                    {EXPERIENCE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <span id="apply-resume-label" className={LABEL_CLASS}>Resume <Required /></span>
                <label
                  htmlFor="apply-resume"
                  className="flex flex-col items-center justify-center gap-2 w-full border-2 border-dashed border-white/15 hover:border-gold/50 rounded-2xl px-4 py-6 cursor-pointer transition-colors bg-slate-950/40 text-center focus-within:border-gold/60"
                >
                  {resume ? (
                    <FileText className="w-6 h-6 text-gold" aria-hidden="true" />
                  ) : (
                    <Upload className="w-6 h-6 text-gold" aria-hidden="true" />
                  )}
                  <span className="text-xs font-bold text-white break-all">
                    {resume ? resume.name : 'Click to upload your resume'}
                  </span>
                  <span className="text-[10px] text-slate-500">PDF only, max 3 MB</span>
                  <input
                    ref={fileInputRef}
                    id="apply-resume"
                    type="file"
                    accept="application/pdf,.pdf"
                    aria-labelledby="apply-resume-label"
                    className="sr-only"
                    onChange={(e) => {
                      setResume(e.target.files?.[0] || null);
                      setFormError('');
                    }}
                  />
                </label>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="apply-message" className={LABEL_CLASS}>Why do you want to join us?</label>
                <textarea id="apply-message" rows={4} maxLength={LIMITS.message}
                  value={form.message} onChange={update('message')} placeholder="Tell us a little about yourself (optional)"
                  className={`${INPUT_CLASS} resize-none`} />
              </div>

              {formError && (
                <div role="alert" className="bg-red-500/10 border border-red-500/30 text-red-600 text-xs font-semibold rounded-xl p-3">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-gold w-full py-3.5 text-xs md:text-sm font-bold text-slate-50 uppercase tracking-wider disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          </div>
        </div>
      </section>

      <AnimatePresence>{showSuccess && <SuccessModal onClose={() => setShowSuccess(false)} />}</AnimatePresence>
    </div>
  );
};

export default CareersPage;
