import { spawn } from 'node:child_process'

export type ClipboardCommand = { bin: string; args: string[] }
export type ClipboardWriter = (text: string) => Promise<void>

let writer: ClipboardWriter = defaultWriter

export function setClipboardWriter(next: ClipboardWriter): void {
  writer = next
}

export function resetClipboardWriter(): void {
  writer = defaultWriter
}

export async function copyText(text: string): Promise<void> {
  await writer(text)
}

/** Orca has no clipboard API for plugins, so the worker uses the system's own tool. */
export function clipboardCommands(platform: NodeJS.Platform): ClipboardCommand[] {
  if (platform === 'darwin') return [{ bin: 'pbcopy', args: [] }]
  if (platform === 'win32') return [{ bin: 'clip', args: [] }]
  return [
    { bin: 'wl-copy', args: [] },
    { bin: 'xclip', args: ['-selection', 'clipboard'] },
    { bin: 'xsel', args: ['--clipboard', '--input'] }
  ]
}

/** Tries each command in order and stops at the first one that accepts the text. */
export async function writeWithCommands(commands: ClipboardCommand[], text: string): Promise<void> {
  let failed: string | null = null
  for (const command of commands) {
    const result = await pipeText(command, text)
    if (result === 'copied') return
    if (result === 'failed') failed = command.bin
  }
  if (failed) throw new Error(`${failed} could not write to the clipboard.`)
  const names = commands.map((command) => command.bin).join(', ')
  throw new Error(`No clipboard tool found. Install one of: ${names}.`)
}

async function defaultWriter(text: string): Promise<void> {
  await writeWithCommands(clipboardCommands(process.platform), text)
}

function pipeText(
  command: ClipboardCommand,
  text: string
): Promise<'copied' | 'missing' | 'failed'> {
  return new Promise((resolve) => {
    // Linux tools leave a background process that keeps inherited output open,
    // so ignore output and wait for `exit` instead of `close`.
    const child = spawn(command.bin, command.args, {
      stdio: ['pipe', 'ignore', 'ignore'],
      windowsHide: true
    })
    // The spawn `timeout` option keeps its timer running when the tool is missing.
    const timer = setTimeout(() => child.kill(), 5000)
    child.once('error', (error: NodeJS.ErrnoException) => {
      clearTimeout(timer)
      resolve(error.code === 'ENOENT' ? 'missing' : 'failed')
    })
    child.once('exit', (code) => {
      clearTimeout(timer)
      resolve(code === 0 ? 'copied' : 'failed')
    })
    // A tool that exits early closes stdin; its exit code reports the failure.
    child.stdin.on('error', () => {})
    child.stdin.end(text)
  })
}
