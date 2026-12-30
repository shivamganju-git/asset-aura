import { getPool, parseId } from './_db.js';
import { isAdmin, sendUnauthorized } from './_adminAuth.js';
import { ensureCareersSchema } from './_careersDb.js';

const clip = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const toLines = (v) =>
  (Array.isArray(v) ? v : typeof v === 'string' ? v.split('\n') : [])
    .map((s) => (typeof s === 'string' ? s.trim() : ''))
    .filter(Boolean);

function normalizeJob(body = {}) {
  const sections = (Array.isArray(body.sections) ? body.sections : [])
    .slice(0, 20)
    .map((s) => ({
      title: clip(s?.title, 150),
      points: toLines(s?.points).slice(0, 50).map((p) => p.slice(0, 1000)),
    }))
    .filter((s) => s.title || s.points.length);

  return {
    title: clip(body.title, 150),
    location: clip(body.location, 150),
    jobType: clip(body.jobType, 100),
    intro: toLines(body.intro).slice(0, 20).map((p) => p.slice(0, 2000)),
    sections,
    closing: clip(body.closing, 1000),
    isActive: typeof body.isActive === 'boolean' ? body.isActive : true,
  };
}

function mapJob(row) {
  return {
    id: row.id,
    title: row.title,
    location: row.location || '',
    jobType: row.job_type || '',
    intro: Array.isArray(row.intro) ? row.intro : [],
    sections: Array.isArray(row.sections) ? row.sections : [],
    closing: row.closing || '',
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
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
  const admin = isAdmin(req);

  try {
    if (req.method === 'GET') {
      // Single job by id (admin only)
      if (query.id !== undefined) {
        if (!admin) return sendUnauthorized(res);
        const id = parseId(query.id);
        if (!id) return res.status(400).json({ error: 'Valid job ID is required.' });
        const { rows } = await pool.sql`SELECT * FROM asset_aura_job_postings WHERE id = ${id}`;
        if (rows.length === 0) return res.status(404).json({ error: 'Job not found.' });
        return res.status(200).json(mapJob(rows[0]));
      }

      // All jobs, open and closed (admin only)
      if (query.all === '1' || query.all === 'true') {
        if (!admin) return sendUnauthorized(res);
        const { rows } = await pool.sql`
          SELECT * FROM asset_aura_job_postings ORDER BY created_at DESC, id DESC
        `;
        return res.status(200).json(rows.map(mapJob));
      }

      // Public: open jobs only
      const { rows } = await pool.sql`
        SELECT * FROM asset_aura_job_postings WHERE is_active = TRUE ORDER BY created_at DESC, id DESC
      `;
      return res.status(200).json(rows.map(mapJob));
    }

    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      return res.status(405).json({ error: 'Method not allowed' });
    }
    if (!admin) return sendUnauthorized(res);

    const body = req.body || {};

    if (req.method === 'POST') {
      const job = normalizeJob(body);
      if (!job.title) return res.status(400).json({ error: 'Job title is required.' });
      const { rows } = await pool.sql`
        INSERT INTO asset_aura_job_postings (title, location, job_type, intro, sections, closing, is_active)
        VALUES (
          ${job.title}, ${job.location}, ${job.jobType},
          ${JSON.stringify(job.intro)}::jsonb, ${JSON.stringify(job.sections)}::jsonb,
          ${job.closing}, ${job.isActive}
        )
        RETURNING *
      `;
      return res.status(201).json(mapJob(rows[0]));
    }

    const id = parseId(query.id ?? body.id);
    if (!id) return res.status(400).json({ error: 'Valid job ID is required.' });

    if (req.method === 'PUT') {
      const job = normalizeJob(body);
      if (!job.title) return res.status(400).json({ error: 'Job title is required.' });
      const { rows } = await pool.sql`
        UPDATE asset_aura_job_postings SET
          title = ${job.title},
          location = ${job.location},
          job_type = ${job.jobType},
          intro = ${JSON.stringify(job.intro)}::jsonb,
          sections = ${JSON.stringify(job.sections)}::jsonb,
          closing = ${job.closing},
          is_active = ${job.isActive},
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id}
        RETURNING *
      `;
      if (rows.length === 0) return res.status(404).json({ error: 'Job not found.' });
      return res.status(200).json(mapJob(rows[0]));
    }

    if (req.method === 'PATCH') {
      if (typeof body.isActive !== 'boolean') {
        return res.status(400).json({ error: 'isActive must be true or false.' });
      }
      const { rows } = await pool.sql`
        UPDATE asset_aura_job_postings
        SET is_active = ${body.isActive}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id}
        RETURNING *
      `;
      if (rows.length === 0) return res.status(404).json({ error: 'Job not found.' });
      return res.status(200).json(mapJob(rows[0]));
    }

    // DELETE: applications store the job title as text, so they are kept.
    const { rows } = await pool.sql`
      DELETE FROM asset_aura_job_postings WHERE id = ${id} RETURNING id
    `;
    if (rows.length === 0) return res.status(404).json({ error: 'Job not found.' });
    return res.status(200).json({ message: 'Job deleted', id });
  } catch (err) {
    console.error('Careers API error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}
