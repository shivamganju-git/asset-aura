export function formatContentToHtml(rawContent) {
  const trimmed = (rawContent || '').trim();
  if (!trimmed) return '';
  const sanitized = trimmed.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
  if (/<(p|h[1-6]|ul|ol|li|div|blockquote)\b/i.test(sanitized)) {
    return sanitized;
  }
  return sanitized
    .split(/\n\s*\n/)
    .map((para) => `<p>${para.trim().replace(/\n/g, '<br />')}</p>`)
    .join('\n');
}

export function estimateReadTime(text, hasPdf = false) {
  const plain = (text || '').replace(/<[^>]+>/g, ' ').trim();
  const wordCount = plain ? plain.split(/\s+/).length : 0;
  if (wordCount === 0 && hasPdf) {
    return 'PDF Guide';
  }
  const minutes = Math.max(1, Math.ceil(wordCount / 200));
  return `${minutes} min read`;
}

export function generateExcerpt(content, providedExcerpt, pdfName = '') {
  if (providedExcerpt && providedExcerpt.trim()) {
    return providedExcerpt.trim();
  }
  const plain = (content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (plain) {
    return plain.length <= 160 ? plain : plain.slice(0, 157).trimEnd() + '...';
  }
  if (pdfName) {
    return `Read or download the full PDF guide: ${pdfName}`;
  }
  return 'Read the full article for detailed market insights.';
}

export function normalizeBlogPayload(body) {
  const { title, excerpt, category, readTime, date, imageUrl, pdfUrl, pdfName, content } = body || {};
  const cleanTitle = (title || '').trim();
  const cleanPdfUrl = (pdfUrl || '').trim();
  const cleanPdfName = (pdfName || '').trim();
  const formattedContent = formatContentToHtml(content || '');
  const cleanExcerpt = generateExcerpt(formattedContent, excerpt, cleanPdfName);
  const cleanCategory = (category && category.trim()) || 'Education';
  const cleanReadTime = (readTime && readTime.trim()) || estimateReadTime(formattedContent, Boolean(cleanPdfUrl));
  const cleanDate =
    (date && date.trim()) ||
    new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const cleanImageUrl = (imageUrl && imageUrl.trim()) || '/Beginner Investing.png';

  return {
    title: cleanTitle,
    excerpt: cleanExcerpt,
    category: cleanCategory,
    readTime: cleanReadTime,
    date: cleanDate,
    imageUrl: cleanImageUrl,
    pdfUrl: cleanPdfUrl || null,
    pdfName: cleanPdfName || (cleanPdfUrl ? 'document.pdf' : null),
    content: formattedContent,
  };
}
