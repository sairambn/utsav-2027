import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { createApp } from './app.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
// Loaded here, not by a Node flag, so that watch mode works when .env does not exist.
try { process.loadEnvFile(join(root, '.env')) } catch (err) { if (err.code !== 'ENOENT') throw err }

const dbPath = process.env.DB_PATH || join(root, 'data', 'registrations.db')
mkdirSync(dirname(dbPath), { recursive: true })

const port = Number(process.env.PORT) || 3000
createApp({
  dbPath,
  adminPassword: process.env.ADMIN_PASSWORD,
  submitLimit: Number(process.env.SUBMIT_LIMIT) || 100,
  staticDir: join(root, 'dist'),
}).listen(port, () => {
  console.log(`Utsav server running on http://localhost:${port}`)
  if (!process.env.ADMIN_PASSWORD) console.warn('ADMIN_PASSWORD is not set: the organiser page is disabled.')
})
