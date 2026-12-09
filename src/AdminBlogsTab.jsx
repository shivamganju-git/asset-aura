import React, { useState, useRef } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Image as ImageIcon,
  Upload,
  FileText,
  Clock,
  Calendar,
  ExternalLink,
  X,
  Bold,
  Heading,
  List,
  Eye,
  FileUp
} from 'lucide-react';

const CATEGORY_OPTIONS = [
  'Education',
  'Insurance',
  'Wealth Management',
  'Market Insights',
  'Mutual Funds',
  'Tax Planning',
  'Trading'
];

const MAX_PDF_BYTES = 3.2 * 1024 * 1024; // ~3.2 MB raw (~4.2 MB base64, within Vercel 4.5 MB body limit)

const getTodayFormatted = () =>
  new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

const EMPTY_FORM = {
  title: '',
  category: 'Education',
  readTime: '',
  date: getTodayFormatted(),
  imageUrl: '',
  pdfUrl: '',
  pdfName: '',
  excerpt: '',
  content: ''
};

function compressImageToDataUrl(file, maxWidth = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read PDF file.'));
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const AdminBlogsTab = ({ token, blogs, setBlogs, blogsLoading, onRefresh, showToast }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_FORM, date: getTodayFormatted() });
  const [saving, setSaving] = useState(false);
  const [imageProcessing, setImageProcessing] = useState(false);
  const [pdfProcessing, setPdfProcessing] = useState(false);
  const [pdfSizeLabel, setPdfSizeLabel] = useState('');
  const [formError, setFormError] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const contentRef = useRef(null);

  const resetForm = () => {
    setEditingBlog(null);
    setForm({ ...EMPTY_FORM, date: getTodayFormatted() });
    setPdfSizeLabel('');
    setFormError('');
    setShowPreview(false);
  };

  const handleOpenNew = () => {
    resetForm();
    setShowForm(true);
  };

  const handleStartEdit = (blog) => {
    setEditingBlog(blog);
    setForm({
      title: blog.title || '',
      category: blog.category || 'Education',
      readTime: blog.readTime || '',
      date: blog.date || getTodayFormatted(),
      imageUrl: blog.imageUrl || '',
      pdfUrl: blog.pdfUrl || '',
      pdfName: blog.pdfName || '',
      excerpt: blog.excerpt || '',
      content: blog.content || ''
    });
    setPdfSizeLabel('');
    setFormError('');
    setShowPreview(false);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');
    setImageProcessing(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setForm((prev) => ({ ...prev, imageUrl: dataUrl }));
      showToast('Cover image uploaded and optimized');
    } catch (err) {
      setFormError(err.message || 'Could not process image.');
    } finally {
      setImageProcessing(false);
      e.target.value = '';
    }
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setFormError('Please select a valid PDF (.pdf) file.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_PDF_BYTES) {
      setFormError(
        `PDF is too large (${formatBytes(file.size)}). Please upload a PDF under 3.2 MB or paste a PDF link.`
      );
      e.target.value = '';
      return;
    }

    setPdfProcessing(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setForm((prev) => ({
        ...prev,
        pdfUrl: dataUrl,
        pdfName: file.name,
        title: prev.title || file.name.replace(/\.pdf$/i, '').replace(/[-_]+/g, ' ')
      }));
      setPdfSizeLabel(formatBytes(file.size));
      showToast(`PDF attached: ${file.name}`);
    } catch (err) {
      setFormError(err.message || 'Could not read PDF file.');
    } finally {
      setPdfProcessing(false);
      e.target.value = '';
    }
  };

  const insertFormatting = (type) => {
    const el = contentRef.current;
    if (!el) return;
    const start = el.selectionStart ?? form.content.length;
    const end = el.selectionEnd ?? form.content.length;
    const selected = form.content.slice(start, end);

    let snippet = '';
    if (type === 'h3') {
      snippet = `<h3><strong>${selected || 'Section Heading'}</strong></h3>\n`;
    } else if (type === 'bold') {
      snippet = `<strong>${selected || 'bold text'}</strong>`;
    } else if (type === 'ul') {
      const items = selected
        ? selected
            .split('\n')
            .filter(Boolean)
            .map((line) => `<li>${line.trim()}</li>`)
            .join('\n')
        : '<li>Key point 1</li>\n<li>Key point 2</li>';
      snippet = `<ul>\n${items}\n</ul>\n`;
    }

    const updated = form.content.slice(0, start) + snippet + form.content.slice(end);
    setForm((prev) => ({ ...prev, content: updated }));
    setTimeout(() => {
      el.focus();
      const cursor = start + snippet.length;
      el.setSelectionRange(cursor, cursor);
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.title.trim()) {
      setFormError('Please enter a blog title.');
      return;
    }
    if (!form.content.trim() && !form.pdfUrl.trim()) {
      setFormError('Please write blog content or upload a PDF file.');
      return;
    }

    setSaving(true);
    try {
      const isEditing = Boolean(editingBlog);
      const payload = {
        ...form,
        ...(isEditing ? { id: editingBlog.id, dbId: editingBlog.dbId } : {})
      };

      const response = await fetch('/api/blogs', {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('Blogs API did not return JSON. Check dev server or Vercel deployment.');
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to save blog post');
      }

      if (isEditing) {
        setBlogs((prev) => prev.map((b) => (b.id === editingBlog.id ? data : b)));
        showToast('Blog post updated and live on site');
      } else {
        setBlogs((prev) => [data, ...prev]);
        showToast('Blog post published and live on site');
      }

      resetForm();
      setShowForm(false);
    } catch (err) {
      setFormError(err.message || 'Error saving blog post.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBlog = async (blog) => {
    setDeletingId(blog.id);
    try {
      const response = await fetch('/api/blogs', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id: blog.id, dbId: blog.dbId })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to delete blog post');
      }

      setBlogs((prev) => prev.filter((b) => b.id !== blog.id));
      setDeleteConfirmId(null);
      if (editingBlog?.id === blog.id) {
        resetForm();
        setShowForm(false);
      }
      showToast('Blog post deleted');
    } catch (err) {
      alert(err.message || 'Error deleting blog post.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header action bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/60 p-5 rounded-2xl border border-white/10">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" />
            Blog Articles Manager
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Upload text or PDF blogs, edit existing articles, or delete any blog shown on the website ({blogs.length} live).
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <a
            href="/#blogs"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-white/5 transition-all flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Site
          </a>
          <button
            onClick={() => (showForm && !editingBlog ? setShowForm(false) : handleOpenNew())}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-lg shadow-amber-500/15 flex items-center gap-1.5"
          >
            {showForm && !editingBlog ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showForm && !editingBlog ? 'Close Editor' : 'Upload New Blog / PDF'}
          </button>
        </div>
      </div>

      {/* Create / Edit Blog Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-slate-900 rounded-2xl border border-white/10 p-6 shadow-xl space-y-5"
        >
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <div>
              <h3 className="text-base font-bold text-white">
                {editingBlog ? `Edit Blog: ${editingBlog.title}` : 'Publish a New Blog or PDF'}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Published articles appear immediately at the top of the Blogs section on the website.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPreview((p) => !p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                  showPreview
                    ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                    : 'bg-slate-800 text-slate-300 border-white/5 hover:bg-slate-700'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                {showPreview ? 'Edit Mode' : 'Preview'}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {formError && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl p-3">
              {formError}
            </div>
          )}

          {showPreview ? (
            <div className="bg-slate-950 border border-white/10 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-400">
                <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full uppercase tracking-wider">
                  {form.category || 'Education'}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {form.date || getTodayFormatted()}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {form.readTime || (form.pdfUrl && !form.content ? 'PDF Guide' : 'Auto read time')}
                </span>
                {form.pdfUrl && (
                  <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full">
                    PDF: {form.pdfName || 'Attached'}
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-bold text-white">{form.title || 'Untitled Blog Post'}</h2>
              {form.imageUrl && (
                <img
                  src={form.imageUrl}
                  alt={form.title || 'Preview'}
                  className="w-full h-64 object-cover rounded-2xl border border-white/10"
                />
              )}
              <div
                className="blog-content-html text-sm text-slate-300 leading-relaxed whitespace-pre-line"
                dangerouslySetInnerHTML={{
                  __html:
                    form.content ||
                    (form.pdfUrl
                      ? '<p>PDF document will be embedded directly on the article page.</p>'
                      : '<p>Your article content preview will appear here.</p>')
                }}
              />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    Blog Title <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., How to Build a Diversified Equity & Mutual Fund Portfolio"
                    value={form.title}
                    onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">Category</label>
                  <select
                    value={CATEGORY_OPTIONS.includes(form.category) ? form.category : 'Education'}
                    onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400 transition-colors"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">Publish Date</label>
                    <input
                      type="text"
                      placeholder={getTodayFormatted()}
                      value={form.date}
                      onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                      Read Time <span className="text-slate-500 font-normal">(optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Auto (e.g. 5 min read)"
                      value={form.readTime}
                      onChange={(e) => setForm((prev) => ({ ...prev, readTime: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                    />
                  </div>
                </div>

                {/* PDF Direct Uploader */}
                <div className="md:col-span-2 bg-slate-950/70 border border-white/10 rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <FileUp className="w-4 h-4 text-amber-400" />
                      Upload PDF Document <span className="text-slate-500 font-normal">(optional — max 3.2 MB, or paste PDF URL)</span>
                    </label>
                    {form.pdfUrl && (
                      <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                        {form.pdfName || 'PDF Attached'}{pdfSizeLabel ? ` (${pdfSizeLabel})` : ''}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                    <label className="px-4 py-2.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-bold rounded-xl border border-amber-500/30 cursor-pointer transition-all flex items-center justify-center gap-2 shrink-0">
                      {pdfProcessing ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <FileUp className="w-4 h-4" />
                      )}
                      {pdfProcessing ? 'Uploading PDF...' : 'Choose PDF File'}
                      <input
                        type="file"
                        accept="application/pdf,.pdf"
                        onChange={handlePdfUpload}
                        className="hidden"
                      />
                    </label>

                    <input
                      type="text"
                      placeholder="Or paste direct PDF URL (https://.../document.pdf)"
                      value={form.pdfUrl.startsWith('data:') ? `Uploaded PDF: ${form.pdfName || 'document.pdf'}` : form.pdfUrl}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          pdfUrl: e.target.value,
                          pdfName: e.target.value ? prev.pdfName || 'document.pdf' : ''
                        }))
                      }
                      readOnly={form.pdfUrl.startsWith('data:')}
                      className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                    />

                    {form.pdfUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({ ...prev, pdfUrl: '', pdfName: '' }));
                          setPdfSizeLabel('');
                        }}
                        className="px-3 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold rounded-xl border border-rose-500/20 transition-all shrink-0"
                      >
                        Remove PDF
                      </button>
                    )}
                  </div>
                </div>

                {/* Cover Image Upload or URL */}
                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    Cover Image <span className="text-slate-500 font-normal">(Upload file or paste image URL)</span>
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                    <label className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-white/10 cursor-pointer transition-all flex items-center justify-center gap-2 shrink-0">
                      {imageProcessing ? (
                        <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                      ) : (
                        <Upload className="w-4 h-4 text-amber-400" />
                      )}
                      {imageProcessing ? 'Processing...' : 'Upload Image'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>

                    <input
                      type="text"
                      placeholder="Or paste image URL (e.g., https://... or /Beginner Investing.png)"
                      value={form.imageUrl.startsWith('data:') ? 'Uploaded image ready' : form.imageUrl}
                      onChange={(e) => setForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
                      readOnly={form.imageUrl.startsWith('data:')}
                      className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
                    />

                    {form.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, imageUrl: '' }))}
                        className="px-3 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold rounded-xl border border-rose-500/20 transition-all shrink-0"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {form.imageUrl ? (
                    <div className="mt-3 relative w-full max-w-xs h-32 rounded-xl overflow-hidden border border-white/10">
                      <img src={form.imageUrl} alt="Cover preview" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 mt-1.5 flex items-center gap-1">
                      <ImageIcon className="w-3.5 h-3.5" />
                      If left blank, a default Asset Aura cover image will be used.
                    </p>
                  )}
                </div>

                {/* Short Excerpt */}
                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    Short Summary / Excerpt <span className="text-slate-500 font-normal">(optional — auto-generated if empty)</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="1–2 sentences summarizing the article for the Blogs grid card..."
                    value={form.excerpt}
                    onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 transition-colors resize-none"
                  />
                </div>

                {/* Full Content */}
                <div className="md:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="text-xs font-semibold text-slate-300">
                      Blog Content{' '}
                      {form.pdfUrl ? (
                        <span className="text-slate-500 font-normal">(optional since a PDF is attached)</span>
                      ) : (
                        <span className="text-rose-400">*</span>
                      )}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => insertFormatting('h3')}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold rounded-lg border border-white/5 flex items-center gap-1"
                        title="Insert heading"
                      >
                        <Heading className="w-3 h-3" /> Heading
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('bold')}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold rounded-lg border border-white/5 flex items-center gap-1"
                        title="Insert bold text"
                      >
                        <Bold className="w-3 h-3" /> Bold
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('ul')}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold rounded-lg border border-white/5 flex items-center gap-1"
                        title="Insert bullet list"
                      >
                        <List className="w-3 h-3" /> Bullets
                      </button>
                    </div>
                  </div>
                  <textarea
                    ref={contentRef}
                    rows={8}
                    required={!form.pdfUrl}
                    placeholder="Write your article here (or upload a PDF above). Separate paragraphs with a blank line..."
                    value={form.content}
                    onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400 transition-colors leading-relaxed"
                  />
                </div>
              </div>
            </>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/5">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || imageProcessing || pdfProcessing}
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-lg shadow-amber-500/15 flex items-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Publishing...' : editingBlog ? 'Save Changes' : 'Publish Blog'}
            </button>
          </div>
        </form>
      )}

      {/* All Blogs List (previous + newly uploaded) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">
            All Published Blogs ({blogs.length})
          </h3>
          <button
            type="button"
            onClick={onRefresh}
            disabled={blogsLoading}
            className="text-xs font-semibold text-slate-400 hover:text-amber-400 transition-colors"
          >
            {blogsLoading ? 'Refreshing...' : 'Refresh List'}
          </button>
        </div>

        {blogsLoading && blogs.length === 0 ? (
          <div className="flex flex-col justify-center items-center h-40 bg-slate-900/40 rounded-2xl border border-white/5">
            <Loader2 className="w-8 h-8 text-amber-400 animate-spin mb-2" />
            <p className="text-xs text-slate-400">Loading blogs...</p>
          </div>
        ) : blogs.length === 0 ? (
          <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-white">No blogs published</p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Click &quot;Upload New Blog / PDF&quot; above to publish a new article or PDF guide.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {blogs.map((blog) => {
              const isConfirming = deleteConfirmId === blog.id;
              return (
                <div
                  key={blog.id}
                  className="bg-slate-900 border border-white/10 rounded-2xl p-4 flex items-start gap-4 shadow-md"
                >
                  <div className="w-24 h-24 rounded-xl bg-slate-950 shrink-0 overflow-hidden relative border border-white/10">
                    <img
                      src={blog.imageUrl || '/Beginner Investing.png'}
                      alt={blog.title}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/Beginner Investing.png';
                      }}
                      className="w-full h-full object-cover"
                    />
                    {blog.pdfUrl && (
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[9px] font-extrabold uppercase tracking-wider shadow">
                        PDF
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col justify-between flex-1 min-w-0 space-y-2">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider">
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 truncate">
                          {blog.category}
                        </span>
                        <span className="text-slate-500 shrink-0">{blog.date}</span>
                      </div>
                      <h4 className="text-sm font-bold text-white leading-snug line-clamp-1">
                        {blog.title}
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-2">{blog.excerpt}</p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5">
                      <span className="text-[11px] text-slate-500 flex items-center gap-1 shrink-0">
                        <Clock className="w-3 h-3" /> {blog.readTime}
                      </span>

                      {isConfirming ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleDeleteBlog(blog)}
                            disabled={deletingId === blog.id}
                            className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-[11px] font-bold"
                          >
                            {deletingId === blog.id ? 'Deleting...' : 'Confirm Delete'}
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleStartEdit(blog)}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors"
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(blog.id)}
                            className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors"
                            title="Delete blog"
                          >
                            <Trash2 className="w-3 h-3" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBlogsTab;
