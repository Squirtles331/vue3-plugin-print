import type { ChildProcess } from 'node:child_process'
import { spawn, spawnSync } from 'node:child_process'
import { resolve } from 'node:path'

const vitepressCli = resolve('node_modules', 'vitepress', 'bin', 'vitepress.js')
const viteCli = resolve('node_modules', 'vite', 'bin', 'vite.js')
const processes = [
  spawn(process.execPath, [vitepressCli, 'dev', 'docs', '--config', 'docs/.vitepress/config.ts', '--host', 'localhost', '--port', '5173'], { stdio: 'inherit' }),
  spawn(process.execPath, [viteCli, '--config', 'vite.config.ts', '--host', 'localhost', '--port', '5174', '--strictPort'], { stdio: 'inherit' }),
]

let stopping = false
function terminate(child: ChildProcess): void {
  if (!child.pid || child.killed)
    return
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' })
    return
  }
  child.kill('SIGTERM')
}

function stop(exitCode: number): void {
  if (stopping)
    return
  stopping = true
  for (const child of processes)
    terminate(child)
  process.exit(exitCode)
}

for (const child of processes) {
  child.on('error', (error) => {
    console.error(error)
    stop(1)
  })
  child.on('exit', (code, signal) => {
    if (!stopping)
      stop(code === 0 || signal === 'SIGTERM' ? 0 : 1)
  })
}

process.once('SIGINT', () => stop(0))
process.once('SIGTERM', () => stop(0))
