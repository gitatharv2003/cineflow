import { existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
const file = '.local/mailpit/mailpit.exe'
const child = spawn(
  existsSync(file) ? file : 'mailpit',
  ['--listen', '127.0.0.1:8025', '--smtp', '127.0.0.1:1025'],
  { stdio: 'inherit', windowsHide: true },
)
child.on('error', () => console.warn('Install Mailpit or configure SMTP to receive local emails.'))
