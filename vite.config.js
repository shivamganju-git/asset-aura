import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'
import fs from 'node:fs'
import path from 'node:path'
import { DEFAULT_BLOGS } from './src/defaultBlogs.js'
import { normalizeBlogPayload } from './src/blogHelpers.js'

const LOCAL_BLOGS_PATH = path.resolve(process.cwd(), '.local-blogs.json')

function readLocalBlogsStore() {
  if (!fs.existsSync(LOCAL_BLOGS_PATH)) {
    const baseTime = new Date('2026-08-10T10:00:00Z').getTime()
    const seededBlogs = DEFAULT_BLOGS.map((b, i) => {
      const ts = new Date(baseTime - i * 60000).toISOString()
      return {
        ...b,
        id: `db-${b.id}`,
        dbId: b.id,
        pdfUrl: b.pdfUrl || null,
        pdfName: b.pdfName || null,
        createdAt: ts,
        updatedAt: ts,
        isCustom: true,
      }
    })
    const initial = { nextId: 100, seeded: true, blogs: seededBlogs }
    fs.writeFileSync(LOCAL_BLOGS_PATH, JSON.stringify(initial, null, 2))
    return initial
  }
  const raw = fs.readFileSync(LOCAL_BLOGS_PATH, 'utf-8')
  return JSON.parse(raw)
}

function writeLocalBlogsStore(store) {
  fs.writeFileSync(LOCAL_BLOGS_PATH, JSON.stringify(store, null, 2))
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8')
        resolve(raw ? JSON.parse(raw) : {})
      } catch (err) {
        reject(err)
      }
    })
    req.on('error', reject)
  })
}

function sendJson(res, status, data) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(data))
}

function isLocalAuthorized(req) {
  const auth = req.headers['authorization'] || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : (req.headers['x-admin-key'] || '')
  if (!token) return false
  if (process.env.ADMIN_PASSWORD) {
    return token === process.env.ADMIN_PASSWORD
  }
  return true
}

function localBlogsApiPlugin() {
  return {
    name: 'local-blogs-api',
    configureServer(server) {
      server.middlewares.use('/api/blogs', async (req, res, next) => {
        try {
          if (req.method === 'OPTIONS') {
            res.statusCode = 200
            res.end()
            return
          }

          const store = readLocalBlogsStore()

          if (req.method === 'GET') {
            return sendJson(res, 200, store.blogs)
          }

          if (!isLocalAuthorized(req)) {
            return sendJson(res, 401, { error: 'Unauthorized: Admin access required' })
          }

          const body = await readJsonBody(req)

          if (req.method === 'POST') {
            const normalized = normalizeBlogPayload(body)
            if (!normalized.title) {
              return sendJson(res, 400, { error: 'Blog title is required.' })
            }
            if (!normalized.content && !normalized.pdfUrl) {
              return sendJson(res, 400, { error: 'Please add blog content or upload a PDF file.' })
            }
            const newId = store.nextId || 100
            store.nextId = newId + 1
            const now = new Date().toISOString()
            const newBlog = {
              id: `db-${newId}`,
              dbId: newId,
              ...normalized,
              createdAt: now,
              updatedAt: now,
              isCustom: true,
            }
            store.blogs = [newBlog, ...store.blogs]
            writeLocalBlogsStore(store)
            return sendJson(res, 201, newBlog)
          }

          if (req.method === 'PUT') {
            const targetId = String(body.id || `db-${body.dbId}`)
            const idx = store.blogs.findIndex((b) => String(b.id) === targetId || String(b.dbId) === String(body.dbId))
            if (idx === -1) {
              return sendJson(res, 404, { error: 'Blog post not found.' })
            }
            const normalized = normalizeBlogPayload(body)
            if (!normalized.title) {
              return sendJson(res, 400, { error: 'Blog title is required.' })
            }
            if (!normalized.content && !normalized.pdfUrl) {
              return sendJson(res, 400, { error: 'Please add blog content or upload a PDF file.' })
            }
            const updated = {
              ...store.blogs[idx],
              ...normalized,
              updatedAt: new Date().toISOString(),
            }
            store.blogs[idx] = updated
            writeLocalBlogsStore(store)
            return sendJson(res, 200, updated)
          }

          if (req.method === 'DELETE') {
            const urlObj = new URL(req.url, 'http://localhost')
            const rawId = body.id ?? body.dbId ?? urlObj.searchParams.get('id')
            const targetStr = String(rawId || '')
            const targetDbStr = targetStr.replace(/^db-/, '')
            const before = store.blogs.length
            store.blogs = store.blogs.filter(
              (b) => String(b.id) !== targetStr && String(b.dbId) !== targetDbStr
            )
            writeLocalBlogsStore(store)
            return sendJson(res, 200, {
              message: 'Blog deleted successfully',
              deletedCount: before - store.blogs.length,
            })
          }

          next()
        } catch (err) {
          console.error('Local blogs API error:', err)
          sendJson(res, 500, { error: err.message || 'Local blogs API error' })
        }
      })
    },
  }
}

// LOCAL DEVELOPMENT ONLY: runs the real api/*.js Vercel handlers inside the dev server,
// backed by a local PGlite database (scripts/devPgPool.js), never the production database.
const LOCAL_SERVERLESS_ROUTES = {
  '/api/careers': '/api/careers.js',
  '/api/applications': '/api/applications.js',
}
const LOCAL_BODY_LIMIT = Math.floor(4.5 * 1024 * 1024) // same as Vercel

function readLimitedJsonBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        reject(Object.assign(new Error('Request body too large'), { status: 413 }))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8')
        resolve(raw ? JSON.parse(raw) : undefined)
      } catch (err) {
        reject(Object.assign(err, { status: 400 }))
      }
    })
    req.on('error', reject)
  })
}

function localServerlessApiPlugin() {
  return {
    name: 'local-serverless-api',
    configureServer(server) {
      // ADMIN_PASSWORD for local testing comes from .env.local (git-ignored).
      const env = loadEnv(server.config.mode, process.cwd(), '')
      if (env.ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD) {
        process.env.ADMIN_PASSWORD = env.ADMIN_PASSWORD
      }

      for (const [route, file] of Object.entries(LOCAL_SERVERLESS_ROUTES)) {
        server.middlewares.use(route, async (req, res) => {
          try {
            const { getDevPool } = await server.ssrLoadModule('/scripts/devPgPool.js')
            globalThis.__AA_DEV_POOL__ = await getDevPool()
            const { default: handler } = await server.ssrLoadModule(file)

            const url = new URL(req.originalUrl || req.url, 'http://localhost')
            req.query = Object.fromEntries(url.searchParams)
            req.body = await readLimitedJsonBody(req, LOCAL_BODY_LIMIT)
            res.status = (code) => {
              res.statusCode = code
              return res
            }
            res.json = (data) => {
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify(data))
              return res
            }
            await handler(req, res)
          } catch (err) {
            console.error(`Local ${route} error:`, err)
            if (!res.headersSent) {
              sendJson(res, err.status || 500, { error: err.status === 413 ? 'Request body too large' : 'Local API error' })
            }
          }
        })
      }
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), localBlogsApiPlugin(), localServerlessApiPlugin()],
  server: {
    proxy: {
      '/api/leads': {
        target: 'https://www.assetaura.co',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
