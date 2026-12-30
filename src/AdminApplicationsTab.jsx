import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Download, Trash2, Phone, Mail } from 'lucide-react';
import { adminFetch, adminJson } from './adminFetch.js';

const formatDate = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const AdminApplicationsTab = ({ token, showToast, refreshKey }) => {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const handleError = useCallback(
    (err) => {
      setError(err.message || 'Something went wrong.');
    },
    []
  );

  const loadApps = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setApps(await adminJson(token, '/api/applications'));
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [token, handleError]);

  useEffect(() => {
    loadApps();
  }, [loadApps, refreshKey]);

  // The resume comes from the admin-only endpoint, so it is fetched with the login token
  // and saved from a temporary in-memory link (never a public URL).
  const handleDownload = async (app) => {
    setBusyId(app.id);
    setError('');
    try {
      const res = await adminFetch(token, `/api/applications?id=${app.id}&download=1`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not download the resume.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = app.resumeFilename || 'resume.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      handleError(err);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (app) => {
    if (!window.confirm(`Delete the application from ${app.fullName}? Their resume will be deleted too. This cannot be undone.`)) return;
    setBusyId(app.id);
    setError('');
    try {
      await adminJson(token, `/api/applications?id=${app.id}`, { method: 'DELETE' });
      setApps((list) => list.filter((a) => a.id !== app.id));
      showToast('Application deleted');
    } catch (err) {
      handleError(err);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-white">Applications</h2>
        <p className="text-xs text-slate-400 mt-0.5">Job applications submitted from the Careers page, newest first.</p>
      </div>

      {error && (
        <div role="alert" className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl p-3">{error}</div>
      )}

      {loading ? (
        <div className="flex flex-col justify-center items-center h-48 bg-slate-900/40 rounded-2xl border border-white/5">
          <Loader2 className="w-8 h-8 text-amber-400 animate-spin mb-3" />
          <p className="text-xs text-slate-400">Loading applications...</p>
        </div>
      ) : (
        <div className="bg-slate-900 rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-slate-300">
              <thead className="bg-slate-950 text-slate-400 border-b border-white/5 text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-4 font-bold">Date</th>
                  <th className="px-5 py-4 font-bold">Applied for</th>
                  <th className="px-5 py-4 font-bold">Name</th>
                  <th className="px-5 py-4 font-bold">Contact</th>
                  <th className="px-5 py-4 font-bold">Details</th>
                  <th className="px-5 py-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {apps.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-slate-400">No applications yet.</td>
                  </tr>
                ) : (
                  apps.map((app) => (
                    <tr key={app.id} className="align-top hover:bg-slate-800/30 transition-colors">
                      <td className="px-5 py-4 whitespace-nowrap text-slate-400">{formatDate(app.createdAt)}</td>
                      <td className="px-5 py-4 font-semibold text-white min-w-[140px]">
                        {app.jobTitle || <span className="text-slate-500 font-normal italic">Not specified</span>}
                      </td>
                      <td className="px-5 py-4 font-semibold text-white min-w-[120px]">{app.fullName}</td>
                      <td className="px-5 py-4 space-y-1 min-w-[180px]">
                        <a href={`tel:${app.phone}`} className="flex items-center gap-1.5 hover:text-amber-500">
                          <Phone className="w-3.5 h-3.5 shrink-0" /> {app.phone}
                        </a>
                        <a href={`mailto:${app.email}`} className="flex items-center gap-1.5 hover:text-amber-500 break-all">
                          <Mail className="w-3.5 h-3.5 shrink-0" /> {app.email}
                        </a>
                      </td>
                      <td className="px-5 py-4 space-y-1 min-w-[220px] max-w-[360px]">
                        <div><span className="text-slate-500">Qualification:</span> {app.qualification}</div>
                        <div><span className="text-slate-500">Experience:</span> {app.experience}</div>
                        {app.city && <div><span className="text-slate-500">City:</span> {app.city}</div>}
                        {app.message && (
                          <div className="text-slate-400 whitespace-pre-line break-words">
                            <span className="text-slate-500">Message:</span> {app.message}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col items-end gap-2">
                          {app.resumeFilename ? (
                            <button type="button" disabled={busyId === app.id} onClick={() => handleDownload(app)}
                              title={app.resumeFilename}
                              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50">
                              {busyId === app.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                              Download resume
                            </button>
                          ) : (
                            <span className="text-slate-500 text-[11px]">No resume</span>
                          )}
                          <button type="button" disabled={busyId === app.id} onClick={() => handleDelete(app)}
                            className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 text-xs font-semibold rounded-lg border border-rose-500/20 transition-all flex items-center gap-1.5 disabled:opacity-50">
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminApplicationsTab;
