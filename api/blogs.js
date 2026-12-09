import { createPool } from '@vercel/postgres';
import { DEFAULT_BLOGS } from '../src/defaultBlogs.js';
import { normalizeBlogPayload } from '../src/blogHelpers.js';

const pool = createPool({
  connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL,
});

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

function isAuthorized(req) {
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
    readTime: row.read_time || row.readTime || '5 min read',
    date: row.date || '',
    imageUrl: row.image_url || row.imageUrl || '/Beginner Investing.png',
    pdfUrl: row.pdf_url || null,
    pdfName: row.pdf_name || null,
    content: row.content || '',
    createdAt: row.created_at || row.createdAt,
    updatedAt: row.updated_at || row.updatedAt,
    isCustom: true,
  };
}

async function ensureSchemaAndSeedDefaults() {
  await pool.sql`
    CREATE TABLE IF NOT EXISTS blogs (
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

  // Upgrade any pre-existing blogs table cleanly
  await pool.sql`ALTER TABLE blogs ADD COLUMN IF NOT EXISTS title VARCHAR(500);`;
  await pool.sql`ALTER TABLE blogs ADD COLUMN IF NOT EXISTS excerpt TEXT;`;
  await pool.sql`ALTER TABLE blogs ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT 'Education';`;
  await pool.sql`ALTER TABLE blogs ADD COLUMN IF NOT EXISTS read_time VARCHAR(50) DEFAULT '5 min read';`;
  await pool.sql`ALTER TABLE blogs ADD COLUMN IF NOT EXISTS date VARCHAR(100);`;
  await pool.sql`ALTER TABLE blogs ADD COLUMN IF NOT EXISTS image_url TEXT;`;
  await pool.sql`ALTER TABLE blogs ADD COLUMN IF NOT EXISTS pdf_url TEXT;`;
  await pool.sql`ALTER TABLE blogs ADD COLUMN IF NOT EXISTS pdf_name VARCHAR(255);`;
  await pool.sql`ALTER TABLE blogs ADD COLUMN IF NOT EXISTS content TEXT;`;
  await pool.sql`ALTER TABLE blogs ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;`;
  await pool.sql`ALTER TABLE blogs ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;`;

  // Relax NOT NULL on any legacy columns from an older schema so new inserts never fail
  const knownCols = new Set([
    'id', 'title', 'excerpt', 'category', 'read_time', 'date',
    'image_url', 'pdf_url', 'pdf_name', 'content', 'created_at', 'updated_at'
  ]);
  const colRes = await pool.sql`
    SELECT column_name, is_nullable
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'blogs'
  `;
  for (const col of colRes.rows) {
    if (!knownCols.has(col.column_name) && col.is_nullable === 'NO' && /^[a-zA-Z0-9_]+$/.test(col.column_name)) {
      await pool.query(`ALTER TABLE blogs ALTER COLUMN "${col.column_name}" DROP NOT NULL;`);
    }
  }

  await pool.sql`
    CREATE TABLE IF NOT EXISTS blog_meta (
      key VARCHAR(100) PRIMARY KEY,
      value TEXT NOT NULL
    );
  `;

  const metaCheck = await pool.sql`SELECT value FROM blog_meta WHERE key = 'defaults_seeded'`;
  if (metaCheck.rows.length === 0) {
    // Seed built-in blogs once with older timestamps so newly published blogs appear first
    const baseTime = new Date('2026-08-10T10:00:00Z').getTime();
    for (let i = 0; i < DEFAULT_BLOGS.length; i++) {
      const b = DEFAULT_BLOGS[i];
      const ts = new Date(baseTime - i * 60000).toISOString();
      await pool.sql`
        INSERT INTO blogs (title, excerpt, category, read_time, date, image_url, pdf_url, pdf_name, content, created_at, updated_at)
        VALUES (${b.title}, ${b.excerpt}, ${b.category}, ${b.readTime}, ${b.date}, ${b.imageUrl}, ${null}, ${null}, ${b.content}, ${ts}, ${ts});
      `;
    }
    await pool.sql`
      INSERT INTO blog_meta (key, value)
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
    console.error('Error initializing blogs database:', error);
    return res.status(500).json({ error: 'Database initialization failed', details: error.message });
  }

  // GET: Publicly fetch all published blogs
  if (req.method === 'GET') {
    try {
      const { rows } = await pool.sql`
        SELECT * FROM blogs ORDER BY created_at DESC, id DESC
      `;
      return res.status(200).json(rows.map(mapBlogRow));
    } catch (error) {
      console.error('Error fetching blogs:', error);
      return res.status(500).json({ error: 'Failed to fetch blogs', details: error.message });
    }
  }

  // POST: Create a new blog post (Admin only)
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
        INSERT INTO blogs (title, excerpt, category, read_time, date, image_url, pdf_url, pdf_name, content)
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

  // PUT: Update an existing blog post (Admin only)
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
        UPDATE blogs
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

  // DELETE: Delete a blog post (Admin only)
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
      const result = await pool.sql`DELETE FROM blogs WHERE id = ${targetId}`;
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
