import { createPool } from '@vercel/postgres';
import { DEFAULT_BLOGS } from '../src/defaultBlogs.js';
import { normalizeBlogPayload } from '../src/blogHelpers.js';

const pool = createPool({
  connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL,
});

// No fallback password: if ADMIN_PASSWORD is not set, admin access is refused.
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

function isAuthorized(req) {
  if (!ADMIN_PASSWORD) return false;
  const authHeader = req.headers['authorization'] || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim() === ADMIN_PASSWORD;
  }
  if (req.headers['x-admin-key'] === ADMIN_PASSWORD) {
    return true;
  }
  if (req.query?.auth === ADMIN_PASSWORD) {
    return true;
  }
  if (req.body?.auth === ADMIN_PASSWORD) {
    return true;
  }
  return false;
}

function mapBlogRow(row) {
  return {
    id: `db-${row.id}`,
    dbId: row.id,
    title: row.title || 'Untitled',
    excerpt: row.excerpt || '',
    category: row.category || 'Education',
    readTime: row.read_time || '5 min read',
    date: row.date || '',
    imageUrl: row.image_url || '/Beginner Investing.png',
    pdfUrl: row.pdf_url || null,
    pdfName: row.pdf_name || null,
    content: row.content || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isCustom: true,
  };
}

// Earlier versions of this API wrote Asset Aura posts into the shared `blogs` table,
// which belongs to Rich Robust (same Postgres database). Rich Robust rows always have
// a `slug`; Asset Aura rows never do and always have `read_time`. Move those rows into
// `asset_aura_blogs` (keeping admin-published posts) and remove them from `blogs`.
async function migrateOutOfSharedBlogsTableOnce() {
  const doneCheck = await pool.sql`
    SELECT value FROM asset_aura_blog_meta WHERE key = 'migrated_shared_blogs_v2'
  `;
  if (doneCheck.rows.length > 0) return;

  const client = await pool.connect();
  try {
    const tableCheck = await client.sql`SELECT to_regclass('public.blogs') AS tbl`;
    const colCheck = await client.sql`
      SELECT COUNT(*)::int AS n FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'blogs'
        AND column_name IN ('slug', 'read_time')
    `;

    await client.sql`BEGIN`;

    if (tableCheck.rows[0]?.tbl && colCheck.rows[0]?.n === 2) {
      const { rows: legacyRows } = await client.sql`
        SELECT * FROM blogs
        WHERE slug IS NULL AND read_time IS NOT NULL
        ORDER BY id
        FOR UPDATE
      `;

      for (const r of legacyRows) {
        const exists = await client.sql`
          SELECT 1 FROM asset_aura_blogs WHERE title = ${r.title} AND date = ${r.date || ''} LIMIT 1
        `;
        if (exists.rows.length === 0) {
          await client.sql`
            INSERT INTO asset_aura_blogs (title, excerpt, category, read_time, date, image_url, pdf_url, pdf_name, content, created_at, updated_at)
            VALUES (
              ${r.title || 'Untitled'},
              ${r.excerpt || ''},
              ${r.category || 'Education'},
              ${r.read_time || '5 min read'},
              ${r.date || ''},
              ${r.image_url || '/Beginner Investing.png'},
              ${r.pdf_url || null},
              ${r.pdf_name || null},
              ${r.content || ''},
              ${r.created_at || new Date().toISOString()},
              ${r.updated_at || r.created_at || new Date().toISOString()}
            );
          `;
        }
        await client.sql`DELETE FROM blogs WHERE id = ${r.id}`;
      }

      if (legacyRows.length > 0) {
        // Defaults came across with the migration; don't seed them a second time.
        await client.sql`
          INSERT INTO asset_aura_blog_meta (key, value)
          VALUES ('defaults_seeded', 'true')
          ON CONFLICT (key) DO NOTHING;
        `;
      }
      console.log(`Moved ${legacyRows.length} Asset Aura blog(s) out of shared blogs table`);
    }

    await client.sql`
      INSERT INTO asset_aura_blog_meta (key, value)
      VALUES ('migrated_shared_blogs_v2', 'true')
      ON CONFLICT (key) DO NOTHING;
    `;
    await client.sql`COMMIT`;
  } catch (err) {
    await client.sql`ROLLBACK`.catch(() => {});
    // Non-fatal: Asset Aura keeps working; migration retries on the next request.
    console.error('Shared blogs table migration failed:', err);
  } finally {
    client.release();
  }
}

async function ensureSchemaAndSeedDefaults() {
  // Use Asset Aura-specific tables so they never collide with other sites sharing Postgres
  await pool.sql`
    CREATE TABLE IF NOT EXISTS asset_aura_blogs (
      id SERIAL PRIMARY KEY,
      title VARCHAR(500) NOT NULL,
      excerpt TEXT NOT NULL,
      category VARCHAR(100) NOT NULL DEFAULT 'Education',
      read_time VARCHAR(50) NOT NULL DEFAULT '5 min read',
      date VARCHAR(100) NOT NULL,
      image_url TEXT NOT NULL,
      pdf_url TEXT,
      pdf_name VARCHAR(255),
      content TEXT NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;

  await pool.sql`
    CREATE TABLE IF NOT EXISTS asset_aura_blog_meta (
      key VARCHAR(100) PRIMARY KEY,
      value TEXT NOT NULL
    );
  `;

  await migrateOutOfSharedBlogsTableOnce();

  const metaCheck = await pool.sql`
    SELECT value FROM asset_aura_blog_meta WHERE key = 'defaults_seeded'
  `;
  if (metaCheck.rows.length === 0) {
    // Seed built-in Asset Aura blogs once with older timestamps so newly published blogs appear first
    const baseTime = new Date('2026-08-10T10:00:00Z').getTime();
    for (let i = 0; i < DEFAULT_BLOGS.length; i++) {
      const b = DEFAULT_BLOGS[i];
      const ts = new Date(baseTime - i * 60000).toISOString();
      await pool.sql`
        INSERT INTO asset_aura_blogs (title, excerpt, category, read_time, date, image_url, pdf_url, pdf_name, content, created_at, updated_at)
        VALUES (${b.title}, ${b.excerpt}, ${b.category}, ${b.readTime}, ${b.date}, ${b.imageUrl}, ${null}, ${null}, ${b.content}, ${ts}, ${ts});
      `;
    }
    await pool.sql`
      INSERT INTO asset_aura_blog_meta (key, value)
      VALUES ('defaults_seeded', 'true')
      ON CONFLICT (key) DO NOTHING;
    `;
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST,PUT,DELETE');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization, x-admin-key'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    await ensureSchemaAndSeedDefaults();
  } catch (error) {
    console.error('Error initializing Asset Aura blogs database:', error);
    return res.status(500).json({ error: 'Database initialization failed', details: error.message });
  }

  // GET: Publicly fetch all Asset Aura blogs
  if (req.method === 'GET') {
    try {
      const { rows } = await pool.sql`
        SELECT * FROM asset_aura_blogs ORDER BY created_at DESC, id DESC
      `;
      return res.status(200).json(rows.map(mapBlogRow));
    } catch (error) {
      console.error('Error fetching blogs:', error);
      return res.status(500).json({ error: 'Failed to fetch blogs', details: error.message });
    }
  }

  // POST: Create a new Asset Aura blog post (Admin only)
  if (req.method === 'POST') {
    if (!isAuthorized(req)) {
      return res.status(401).json({ error: 'Unauthorized: Admin access required' });
    }

    const normalized = normalizeBlogPayload(req.body);
    if (!normalized.title) {
      return res.status(400).json({ error: 'Blog title is required.' });
    }
    if (!normalized.content && !normalized.pdfUrl) {
      return res.status(400).json({ error: 'Please add blog content or upload a PDF file.' });
    }

    try {
      const { rows } = await pool.sql`
        INSERT INTO asset_aura_blogs (title, excerpt, category, read_time, date, image_url, pdf_url, pdf_name, content)
        VALUES (
          ${normalized.title},
          ${normalized.excerpt},
          ${normalized.category},
          ${normalized.readTime},
          ${normalized.date},
          ${normalized.imageUrl},
          ${normalized.pdfUrl},
          ${normalized.pdfName},
          ${normalized.content}
        )
        RETURNING *;
      `;
      return res.status(201).json(mapBlogRow(rows[0]));
    } catch (error) {
      console.error('Error creating blog:', error);
      return res.status(500).json({ error: 'Failed to save blog post', details: error.message });
    }
  }

  // PUT: Update an existing Asset Aura blog post (Admin only)
  if (req.method === 'PUT') {
    if (!isAuthorized(req)) {
      return res.status(401).json({ error: 'Unauthorized: Admin access required' });
    }

    const { id, dbId } = req.body || {};
    const targetId = parseInt(dbId ?? String(id || '').replace(/^db-/, ''), 10);

    if (isNaN(targetId)) {
      return res.status(400).json({ error: 'Valid blog ID is required.' });
    }

    const normalized = normalizeBlogPayload(req.body);
    if (!normalized.title) {
      return res.status(400).json({ error: 'Blog title is required.' });
    }
    if (!normalized.content && !normalized.pdfUrl) {
      return res.status(400).json({ error: 'Please add blog content or upload a PDF file.' });
    }

    try {
      const { rows } = await pool.sql`
        UPDATE asset_aura_blogs
        SET
          title = ${normalized.title},
          excerpt = ${normalized.excerpt},
          category = ${normalized.category},
          read_time = ${normalized.readTime},
          date = ${normalized.date},
          image_url = ${normalized.imageUrl},
          pdf_url = ${normalized.pdfUrl},
          pdf_name = ${normalized.pdfName},
          content = ${normalized.content},
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${targetId}
        RETURNING *;
      `;
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Blog post not found.' });
      }
      return res.status(200).json(mapBlogRow(rows[0]));
    } catch (error) {
      console.error('Error updating blog:', error);
      return res.status(500).json({ error: 'Failed to update blog post', details: error.message });
    }
  }

  // DELETE: Delete an Asset Aura blog post (Admin only)
  if (req.method === 'DELETE') {
    if (!isAuthorized(req)) {
      return res.status(401).json({ error: 'Unauthorized: Admin access required' });
    }

    const rawId = req.body?.dbId ?? req.body?.id ?? req.query?.id;
    const targetId = parseInt(String(rawId || '').replace(/^db-/, ''), 10);

    if (isNaN(targetId)) {
      return res.status(400).json({ error: 'Valid blog ID is required for deletion.' });
    }

    try {
      const result = await pool.sql`DELETE FROM asset_aura_blogs WHERE id = ${targetId}`;
      return res.status(200).json({
        message: 'Blog deleted successfully',
        deletedCount: result.rowCount,
      });
    } catch (error) {
      console.error('Error deleting blog:', error);
      return res.status(500).json({ error: 'Failed to delete blog post', details: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
