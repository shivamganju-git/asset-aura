import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  MapPin,
  Briefcase,
  ExternalLink,
  Lock,
  Unlock,
  X,
} from 'lucide-react';
import { adminJson } from './adminFetch.js';

const INPUT_CLASS =
  'w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 transition-colors';
const LABEL_CLASS = 'text-xs font-semibold text-slate-300 block mb-1.5';

const emptyEditor = () => ({
  title: '',
  location: '',
  jobType: '',
  intro: '',
  sections: [{ title: 'Roles & Responsibilities', points: '' }],
  closing: '',
  isActive: true,
});

const jobToEditor = (job) => ({
  title: job.title,
  location: job.location,
  jobType: job.jobType,
  intro: job.intro.join('\n'),
  sections: job.sections.length
    ? job.sections.map((s) => ({ title: s.title, points: s.points.join('\n') }))
    : [{ title: '', points: '' }],
  closing: job.closing,
  isActive: job.isActive,
});

const lines = (text) => text.split('\n').map((s) => s.trim()).filter(Boolean);

const JobEditor = ({ initial, isNew, saving, error, onSave, onCancel }) => {
  const [form, setForm] = useState(initial);
  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));
  const setSection = (i, field, value) =>
    setForm((f) => ({ ...f, sections: f.sections.map((s, j) => (j === i ? { ...s, [field]: value } : s)) }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      title: form.title.trim(),
      location: form.location.trim(),
      jobType: form.jobType.trim(),
      intro: lines(form.intro),
      sections: form.sections
        .map((s) => ({ title: s.title.trim(), points: lines(s.points) }))
        .filter((s) => s.title || s.points.length),
      closing: form.closing.trim(),
      isActive: form.isActive,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900 rounded-2xl border border-white/10 p-6 shadow-xl space-y-5">
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h3 className="text-base font-bold text-white">{isNew ? 'Add a New Job' : `Edit Job: ${initial.title}`}</h3>
          <p className="text-xs text-slate-400 mt-0.5">Open jobs appear on the Careers page straight away.</p>
        </div>
        <button type="button" onClick={onCancel} title="Cancel"
          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      {error && (
        <div role="alert" className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl p-3">{error}</div>
      )}

      <div>
        <label htmlFor="job-title" className={LABEL_CLASS}>Job Title <span className="text-rose-400">*</span></label>
        <input id="job-title" required maxLength={150} value={form.title} onChange={(e) => set('title', e.target.value)}
          placeholder="e.g. Financial Services Executive" className={INPUT_CLASS} />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="job-location" className={LABEL_CLASS}>Location</label>
          <input id="job-location" maxLength={150} value={form.location} onChange={(e) => set('location', e.target.value)}
            placeholder="e.g. Mohali" className={INPUT_CLASS} />
        </div>
        <div>
          <label htmlFor="job-type" className={LABEL_CLASS}>Job Type</label>
          <input id="job-type" maxLength={100} value={form.jobType} onChange={(e) => set('jobType', e.target.value)}
            placeholder="e.g. Full-Time | On-Site" className={INPUT_CLASS} />
        </div>
      </div>

      <div>
        <label htmlFor="job-intro" className={LABEL_CLASS}>About the Role</label>
        <textarea id="job-intro" rows={3} value={form.intro} onChange={(e) => set('intro', e.target.value)}
          placeholder="One paragraph per line. Always visible on the job card."
          className={`${INPUT_CLASS} resize-y`} />
      </div>

      <fieldset className="space-y-3">
        <legend className="text-xs font-semibold text-slate-300 mb-1.5">Job details sections</legend>
        {form.sections.map((section, i) => (
          <div key={i} className="bg-slate-950 border border-white/10 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <label htmlFor={`section-title-${i}`} className="sr-only">Section {i + 1} heading</label>
              <input id={`section-title-${i}`} maxLength={150} value={section.title}
                onChange={(e) => setSection(i, 'title', e.target.value)}
                placeholder="Section heading, e.g. Required Skills" className={INPUT_CLASS} />
              <button type="button" title="Remove section"
                onClick={() => setForm((f) => ({ ...f, sections: f.sections.filter((_, j) => j !== i) }))}
                className="p-2.5 text-slate-400 hover:text-rose-400 rounded-xl hover:bg-slate-800 transition-colors shrink-0">
                <Trash2 className="w-4 h-4" />
                <span className="sr-only">Remove section {i + 1}</span>
              </button>
            </div>
            <label htmlFor={`section-points-${i}`} className="sr-only">Section {i + 1} bullet points</label>
            <textarea id={`section-points-${i}`} rows={5} value={section.points}
              onChange={(e) => setSection(i, 'points', e.target.value)}
              placeholder="One bullet point per line" className={`${INPUT_CLASS} resize-y`} />
          </div>
        ))}
        <button type="button"
          onClick={() => setForm((f) => ({ ...f, sections: [...f.sections, { title: '', points: '' }] }))}
          className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-white/5 transition-all flex items-center gap-1.5">
          <Plus className="w-3.5 h-3.5" /> Add section
        </button>
      </fieldset>

      <div>
        <label htmlFor="job-closing" className={LABEL_CLASS}>Closing line (optional)</label>
        <input id="job-closing" maxLength={1000} value={form.closing} onChange={(e) => set('closing', e.target.value)}
          placeholder="e.g. Immediate joiners preferred." className={INPUT_CLASS} />
      </div>

      <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer select-none">
        <input type="checkbox" checked={form.isActive} onChange={(e) => set('isActive', e.target.checked)}
          className="w-4 h-4 accent-amber-500" />
        Job is open (visible on the Careers page)
      </label>

      <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/5">
        <button type="button" onClick={onCancel}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-white/5 transition-all">
          Cancel
        </button>
        <button type="submit" disabled={saving}
          className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-lg shadow-amber-500/15 flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
};

const AdminCareersTab = ({ token, showToast, refreshKey }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | { isNew, job? }
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const handleError = useCallback(
    (err, setter) => {
      setter(err.message || 'Something went wrong.');
    },
    []
  );

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setJobs(await adminJson(token, '/api/careers?all=1'));
    } catch (err) {
      handleError(err, setError);
    } finally {
      setLoading(false);
    }
  }, [token, handleError]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs, refreshKey]);

  const handleSave = async (payload) => {
    if (!payload.title) return setSaveError('Job title is required.');
    setSaving(true);
    setSaveError('');
    try {
      if (editing.isNew) {
        await adminJson(token, '/api/careers', { method: 'POST', body: payload });
      } else {
        await adminJson(token, `/api/careers?id=${editing.job.id}`, { method: 'PUT', body: payload });
      }
      showToast(editing.isNew ? 'Job added' : 'Job updated');
      setEditing(null);
      await loadJobs();
    } catch (err) {
      handleError(err, setSaveError);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (job) => {
    setBusyId(job.id);
    try {
      const updated = await adminJson(token, `/api/careers?id=${job.id}`, {
        method: 'PATCH',
        body: { isActive: !job.isActive },
      });
      setJobs((list) => list.map((j) => (j.id === job.id ? updated : j)));
      showToast(updated.isActive ? `Reopened "${job.title}"` : `Closed "${job.title}"`);
    } catch (err) {
      handleError(err, setError);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (job) => {
    if (!window.confirm(`Delete '${job.title}'? This cannot be undone. Applications already received are kept.`)) return;
    setBusyId(job.id);
    try {
      await adminJson(token, `/api/careers?id=${job.id}`, { method: 'DELETE' });
      setJobs((list) => list.filter((j) => j.id !== job.id));
      showToast(`Deleted "${job.title}"`);
    } catch (err) {
      handleError(err, setError);
    } finally {
      setBusyId(null);
    }
  };

  if (editing) {
    return (
      <JobEditor
        initial={editing.isNew ? emptyEditor() : jobToEditor(editing.job)}
        isNew={editing.isNew}
        saving={saving}
        error={saveError}
        onSave={handleSave}
        onCancel={() => {
          setEditing(null);
          setSaveError('');
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Careers</h2>
          <p className="text-xs text-slate-400 mt-0.5">Open jobs are listed on the website's Careers page.</p>
        </div>
        <div className="flex items-center gap-2">
          <a href="/careers" target="_blank" rel="noopener noreferrer"
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-white/5 transition-all flex items-center gap-1.5">
            <ExternalLink className="w-3.5 h-3.5" /> View page
          </a>
          <button type="button" onClick={() => { setSaveError(''); setEditing({ isNew: true }); }}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-lg shadow-amber-500/15 flex items-center gap-1.5">
            <Plus className="w-4 h-4" /> Add job
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl p-3">{error}</div>
      )}

      {loading ? (
        <div className="flex flex-col justify-center items-center h-48 bg-slate-900/40 rounded-2xl border border-white/5">
          <Loader2 className="w-8 h-8 text-amber-400 animate-spin mb-3" />
          <p className="text-xs text-slate-400">Loading jobs...</p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-slate-900 rounded-2xl border border-white/10 p-10 text-center text-sm text-slate-400">
          No jobs yet. Click "Add job" to create one.
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div key={job.id}
              className="bg-slate-900 rounded-2xl border border-white/10 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-sm font-bold text-white">{job.title}</h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                    job.isActive
                      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                      : 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                  }`}>
                    {job.isActive ? 'Open' : 'Closed'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-400">
                  {job.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.location}</span>}
                  {job.jobType && <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />{job.jobType}</span>}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button type="button" disabled={busyId === job.id} onClick={() => handleToggle(job)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg border border-white/5 transition-all flex items-center gap-1.5 disabled:opacity-50">
                  {job.isActive ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  {job.isActive ? 'Close job' : 'Reopen job'}
                </button>
                <button type="button" disabled={busyId === job.id} onClick={() => { setSaveError(''); setEditing({ isNew: false, job }); }}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg border border-white/5 transition-all flex items-center gap-1.5 disabled:opacity-50">
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button type="button" disabled={busyId === job.id} onClick={() => handleDelete(job)}
                  className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 text-xs font-semibold rounded-lg border border-rose-500/20 transition-all flex items-center gap-1.5 disabled:opacity-50">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCareersTab;
