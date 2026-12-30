import { getPool, withTransaction } from './_db.js';

// This database is shared with Rich Robust: every table here MUST keep the asset_aura_ prefix.

const RESPONSIBILITIES = [
  'Managing the onboarding process for students enrolling in stock market education programs, explaining course offerings, assisting with documentation, ensuring smooth enrolment, and addressing initial queries.',
  'Verifying the Know Your Customer (KYC) details of clients as per regulatory requirements before opening new Demat accounts.',
  'Calling clients to facilitate the opening of new Demat accounts, resolving their issues, and making necessary changes to their accounts.',
  "Promoting and selling mutual funds as per the company's product offerings and regulatory guidelines.",
  'Generating sales leads and conducting marketing activities in compliance with financial regulations.',
];

// Listed newest-first (the first job shows at the top of the Careers page).
export const SEED_JOBS = [
  {
    title: 'Financial Services Executive',
    location: 'Mohali',
    jobType: 'Full-Time | On-Site',
    intro: [],
    sections: [{ title: 'Roles & Responsibilities', points: RESPONSIBILITIES }],
    closing: '',
  },
  {
    title: 'Business Development Executive',
    location: 'Mohali',
    jobType: 'Full-Time | On-Site',
    intro: [],
    sections: [{ title: 'Roles & Responsibilities', points: RESPONSIBILITIES }],
    closing: '',
  },
];

let ready = null;

export function ensureCareersSchema() {
  if (!ready) {
    ready = init().catch((err) => {
      ready = null; // retry on the next request
      throw err;
    });
  }
  return ready;
}

async function init() {
  const pool = getPool();

  await pool.sql`
    CREATE TABLE IF NOT EXISTS asset_aura_job_postings (
      id SERIAL PRIMARY KEY,
      title VARCHAR(150) NOT NULL,
      location VARCHAR(150) NOT NULL DEFAULT '',
      job_type VARCHAR(100) NOT NULL DEFAULT '',
      intro JSONB NOT NULL DEFAULT '[]'::jsonb,
      sections JSONB NOT NULL DEFAULT '[]'::jsonb,
      closing TEXT NOT NULL DEFAULT '',
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;

  await pool.sql`
    CREATE TABLE IF NOT EXISTS asset_aura_job_applications (
      id SERIAL PRIMARY KEY,
      job_title VARCHAR(150) NOT NULL DEFAULT '',
      full_name VARCHAR(100) NOT NULL,
      phone VARCHAR(20) NOT NULL,
      email VARCHAR(150) NOT NULL,
      city VARCHAR(100) NOT NULL DEFAULT '',
      qualification VARCHAR(150) NOT NULL,
      experience VARCHAR(30) NOT NULL,
      message TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;

  // Resumes live only in the database and are served only through the admin download route.
  await pool.sql`
    CREATE TABLE IF NOT EXISTS asset_aura_job_resumes (
      application_id INTEGER PRIMARY KEY REFERENCES asset_aura_job_applications(id) ON DELETE CASCADE,
      filename VARCHAR(120) NOT NULL,
      size_bytes INTEGER NOT NULL,
      data BYTEA NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;

  await pool.sql`
    CREATE TABLE IF NOT EXISTS asset_aura_careers_meta (
      key VARCHAR(100) PRIMARY KEY,
      value TEXT NOT NULL
    );
  `;

  // Seed exactly once. The meta row doubles as a lock, so two cold starts can't both seed,
  // and jobs the admin later deletes don't come back.
  await withTransaction(async (client) => {
    const { rows } = await client.sql`
      INSERT INTO asset_aura_careers_meta (key, value)
      VALUES ('jobs_seeded', 'true')
      ON CONFLICT (key) DO NOTHING
      RETURNING key
    `;
    if (rows.length === 0) return;

    // Insert oldest first so ORDER BY id DESC shows SEED_JOBS in the listed order.
    for (const job of [...SEED_JOBS].reverse()) {
      await client.sql`
        INSERT INTO asset_aura_job_postings (title, location, job_type, intro, sections, closing, is_active)
        VALUES (
          ${job.title},
          ${job.location},
          ${job.jobType},
          ${JSON.stringify(job.intro)}::jsonb,
          ${JSON.stringify(job.sections)}::jsonb,
          ${job.closing},
          TRUE
        )
      `;
    }
  });
}
