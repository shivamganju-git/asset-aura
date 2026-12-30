import { getPool, parseId, withTransaction } from './_db.js';
import { isAdmin, sendUnauthorized } from './_adminAuth.js';
import { ensureCareersSchema } from './_careersDb.js';
import {
  MAX_RESUME_BYTES,
  validateApplicationFields,
  cleanResumeFilename,
} from '../src/careersShared.js';

// Light per-instance rate limit on public submissions.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const submissions = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (submissions.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    submissions.set(ip, recent);
    return true;
  }
  recent.push(now);
  submissions.set(ip, recent);
  return false;
}

// Checks the file's actual bytes, not its name: size limit and the "%PDF-" signature.
function decodeResume(resume) {
  if (!resume || typeof resume.data !== 'string' || !resume.data) {
    return { error: 'Please attach your resume (PDF).' };
  }
  const b64 = resume.data.replace(/^data:[^,]*,/, '').replace(/\s/g, '');
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) return { error: 'Resume file could not be read. Please try again.' };
  if (b64.length > Math.ceil(MAX_RESUME_BYTES / 3) * 4) return { error: 'Resume must be 3 MB or smaller.' };

  const buf = Buffer.from(b64, 'base64');
  if (buf.length > MAX_RESUME_BYTES) return { error: 'Resume must be 3 MB or smaller.' };
  if (buf.length < 5 || buf.subarray(0, 5).toString('latin1') !== '%PDF-') {
    return { error: 'Resume must be a PDF file.' };
  }
  return { buf, filename: cleanResumeFilename(resume.name) };
}

function mapApplication(row) {
  return {
    id: row.id,
    jobTitle: row.job_title || '',
    fullName: row.full_name,
    phone: row.phone,
    email: row.email,
    city: row.city || '',
    qualification: row.qualification,
    experience: row.experience,
    message: row.message || '',
    createdAt: row.created_at,
    resumeFilename: row.resume_filename || null,
    resumeSize: row.resume_size ?? null,
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    await ensureCareersSchema();
  } catch (err) {
    console.error('Careers schema init failed:', err);
    return res.status(500).json({ error: 'Database initialization failed' });
  }

  const pool = getPool();
  const query = req.query || {};

  try {
    // Public: submit an application
    if (req.method === 'POST') {
      const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';
      if (isRateLimited(ip)) {
        return res.status(429).json({ error: 'Too many applications. Please wait a few minutes and try again.' });
      }

      const body = req.body || {};
      const fields = validateApplicationFields(body);
      if (fields.error) return res.status(400).json({ error: fields.error });

      const resume = decodeResume(body.resume);
      if (resume.error) return res.status(400).json({ error: resume.error });

      const f = fields.value;
      const id = await withTransaction(async (client) => {
        const { rows } = await client.sql`
          INSERT INTO asset_aura_job_applications
            (job_title, full_name, phone, email, city, qualification, experience, message)
          VALUES
            (${f.jobTitle}, ${f.fullName}, ${f.phone}, ${f.email}, ${f.city}, ${f.qualification}, ${f.experience}, ${f.message})
          RETURNING id
        `;
        const appId = rows[0].id;
        await client.sql`
          INSERT INTO asset_aura_job_resumes (application_id, filename, size_bytes, data)
          VALUES (${appId}, ${resume.filename}, ${resume.buf.length}, decode(${resume.buf.toString('hex')}, 'hex'))
        `;
        return appId;
      });

      return res.status(201).json({ message: 'Application received', id });
    }

    if (!['GET', 'DELETE'].includes(req.method)) {
      return res.status(405).json({ error: 'Method not allowed' });
    }
    if (!isAdmin(req)) return sendUnauthorized(res);

    if (req.method === 'GET') {
      // Admin: download one resume
      if (query.download !== undefined) {
        const id = parseId(query.id);
        if (!id) return res.status(400).json({ error: 'Valid application ID is required.' });
        const { rows } = await pool.sql`
          SELECT filename, encode(data, 'base64') AS b64
          FROM asset_aura_job_resumes WHERE application_id = ${id}
        `;
        if (rows.length === 0) return res.status(404).json({ error: 'Resume not found.' });

        const buf = Buffer.from(rows[0].b64, 'base64');
        const filename = cleanResumeFilename(rows[0].filename);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Length', String(buf.length));
        return res.end(buf);
      }

      // Admin: list all applications, newest first
      const { rows } = await pool.sql`
        SELECT a.*, r.filename AS resume_filename, r.size_bytes AS resume_size
        FROM asset_aura_job_applications a
        LEFT JOIN asset_aura_job_resumes r ON r.application_id = a.id
        ORDER BY a.created_at DESC, a.id DESC
      `;
      return res.status(200).json(rows.map(mapApplication));
    }

    // Admin: delete an application together with its resume
    const id = parseId(query.id ?? req.body?.id);
    if (!id) return res.status(400).json({ error: 'Valid application ID is required.' });
    const deleted = await withTransaction(async (client) => {
      await client.sql`DELETE FROM asset_aura_job_resumes WHERE application_id = ${id}`;
      const { rows } = await client.sql`
        DELETE FROM asset_aura_job_applications WHERE id = ${id} RETURNING id
      `;
      return rows.length > 0;
    });
    if (!deleted) return res.status(404).json({ error: 'Application not found.' });
    return res.status(200).json({ message: 'Application deleted', id });
  } catch (err) {
    console.error('Applications API error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}
