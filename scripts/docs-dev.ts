import { spawn } from 'node:child_process'
import { resolve } from 'node:path'

const environment = {
  ...process.env,
  TS_NODE_PROJECT: resolve('tsconfig.postcss.json'),
}
const vitepressCli = resolve('node_modules', 'vitepress', 'bin', 'vitepress.js')
const viteCli = resolve('node_modules', 'vite', 'bin', 'vite.js')
const processes = [
  spawn(process.execPath, [vitepressCli, 'dev', 'docs', '--config', 'docs/.vitepress/config.ts', '--host', 'localhost', '--port', '5173'], { env: environment, stdio: 'inherit' }),
  spawn(process.execPath, [viteCli, '--config', 'vite.docs-demo.config.ts', '--host', 'localhost', '--port', '5174', '--strictPort'], { env: environment, stdio: 'inherit' }),
]

let stopping = false
function stop(exitCode: number): void {
  if (stopping)
    return
  stopping = true
  for (const child of processes) {
    if (!child.killed)
      child.kill()
  }
  process.exitCode = exitCode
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

process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))
