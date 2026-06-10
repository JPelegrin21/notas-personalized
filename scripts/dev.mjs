// Wrapper que elimina ELECTRON_RUN_AS_NODE del entorno antes de lanzar electron-vite.
// Esta variable hace que Electron arranque como Node.js puro (sin GUI).
import { spawn } from 'child_process'

delete process.env.ELECTRON_RUN_AS_NODE

const child = spawn('npx', ['electron-vite', 'dev'], {
  stdio: 'inherit',
  env: process.env,
  shell: true
})

child.on('close', (code) => process.exit(code ?? 0))
