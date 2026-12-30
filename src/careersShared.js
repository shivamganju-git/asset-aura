// Shared by the Careers page (browser) and the careers/applications APIs (server),
// so both sides apply exactly the same limits and error messages.

export const COMPANY_NAME = 'Asset Aura';

// 3 MB raw becomes ~4 MB as base64, which still fits Vercel's 4.5 MB request body limit.
export const MAX_RESUME_BYTES = 3 * 1024 * 1024;

export const EXPERIENCE_OPTIONS = [
  'Fresher',
  'Less than 1 year',
  '1–3 years',
  'More than 3 years',
];

export const LIMITS = {
  jobTitle: 150,
  fullName: 100,
  email: 150,
  city: 100,
  qualification: 150,
  message: 2000,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const str = (v) => (typeof v === 'string' ? v.trim() : '');

// Returns { error } or { value } with cleaned fields. Resume is checked separately.
export function validateApplicationFields(input = {}) {
  const value = {
    jobTitle: str(input.jobTitle),
    fullName: str(input.fullName),
    phone: str(input.phone).replace(/\D/g, ''),
    email: str(input.email),
    city: str(input.city),
    qualification: str(input.qualification),
    experience: str(input.experience),
    message: str(input.message),
  };

  if (value.jobTitle.length > LIMITS.jobTitle) return { error: `Job title must be ${LIMITS.jobTitle} characters or fewer.` };
  if (!value.fullName) return { error: 'Please enter your full name.' };
  if (value.fullName.length > LIMITS.fullName) return { error: `Full name must be ${LIMITS.fullName} characters or fewer.` };
  if (value.phone.length < 10 || value.phone.length > 13) return { error: 'Please enter a valid phone number (10 to 13 digits).' };
  if (!value.email) return { error: 'Please enter your email address.' };
  if (value.email.length > LIMITS.email || !EMAIL_RE.test(value.email)) return { error: 'Please enter a valid email address.' };
  if (value.city.length > LIMITS.city) return { error: `City must be ${LIMITS.city} characters or fewer.` };
  if (!value.qualification) return { error: 'Please enter your highest qualification.' };
  if (value.qualification.length > LIMITS.qualification) return { error: `Qualification must be ${LIMITS.qualification} characters or fewer.` };
  if (!EXPERIENCE_OPTIONS.includes(value.experience)) return { error: 'Please select your experience.' };
  if (value.message.length > LIMITS.message) return { error: `Your message must be ${LIMITS.message} characters or fewer.` };

  return { value };
}

// Safe characters only, always ending in .pdf.
export function cleanResumeFilename(name) {
  let base = String(name || '')
    .split(/[\\/]/)
    .pop()
    .replace(/\.pdf$/i, '')
    .normalize('NFKD')
    .replace(/[^A-Za-z0-9._-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^[._-]+|[._-]+$/g, '')
    .slice(0, 80);
  if (!base) base = 'resume';
  return `${base}.pdf`;
}
