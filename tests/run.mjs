// Start the built app with a throwaway local database, run the tests, then clean up.
// Nothing here touches the live site or your own local data.
import { execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const WRANGLER = 'node_modules/wrangler/bin/wrangler.js'
const env = { ...process.env, WRANGLER_SEND_METRICS: 'false', WRANGLER_HIDE_BANNER: 'true' }
const windows = process.platform === 'win32'
const freePort = () => new Promise((resolve) => {
  const probe = createServer().listen(0, '127.0.0.1', () => {
    const { port } = probe.address()
    probe.close(() => resolve(port))
  })
})

const state = mkdtempSync(join(tmpdir(), 'pally-test-'))
let server
let output = ''
try {
  execFileSync(process.execPath, [WRANGLER, 'd1', 'migrations', 'apply', 'DB', '--local', '-c', 'wrangler.jsonc', '--persist-to', state], { env, stdio: ['ignore', 'ignore', 'inherit'] })
  execFileSync(process.execPath, ['scripts/seed.mjs', '--persist-to', state], { env, stdio: ['ignore', 'ignore', 'inherit'] })
  const [port, inspector] = [await freePort(), await freePort()]
  const base = `http://127.0.0.1:${port}`
  server = spawn(process.execPath, [WRANGLER, 'dev', '--ip', '127.0.0.1', '--port', port, '--inspector-port', inspector, '--persist-to', state, '--var', 'DEMO_CODES:on'], { env, detached: !windows })
  for (const stream of [server.stdout, server.stderr]) stream.on('data', (data) => { output += data })

  let ready = false
  for (let i = 0; i < 240 && !ready && server.exitCode === null; i++) {
    ready = await fetch(`${base}/api/me`).then(r => r.ok, () => false)
    if (!ready) await sleep(250)
  }
  if (!ready) throw new Error(`The app didn't start.\n${output}`)
  const files = ['accounts', 'friends', 'posts'].map(name => `tests/${name}.test.mjs`)
  const tests = spawn(process.execPath, ['--test', '--test-reporter=spec', ...files], { env: { ...env, PALLY_URL: base }, stdio: 'inherit' })
  process.exitCode = await new Promise(resolve => tests.on('exit', code => resolve(code ?? 1)))
}
finally {
  if (server?.pid && server.exitCode === null) {
    const stopped = new Promise(resolve => server.on('exit', resolve))
    if (windows) execFileSync('taskkill', ['/T', '/F', '/PID', String(server.pid)], { stdio: 'ignore' })
    else process.kill(-server.pid)
    await stopped
  }
  rmSync(state, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
}
