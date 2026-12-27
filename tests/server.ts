import { spawn } from 'node:child_process'
import { setTimeout as wait } from 'node:timers/promises'

// Run the built app separately from Playwright's TypeScript transform.
export default async function startServer() {
  const server = spawn(
    process.execPath,
    [require.resolve('next/dist/bin/next'), 'start', '--port', '3027', '--hostname', '127.0.0.1'],
    { stdio: 'inherit', windowsHide: true },
  )
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw Error('Could not start test server on port 3027')
    await wait(200)
    const page = await fetch('http://127.0.0.1:3027/').catch(() => null)
    if (page?.ok)
      return () => {
        server.kill()
      }
  }
  server.kill()
  throw Error('Test server timed out')
}
