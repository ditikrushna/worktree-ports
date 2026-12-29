import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

export type OrcaRunOptions = {
  cwd?: string
}

export type OrcaRunner = (args: string[], options?: OrcaRunOptions) => Promise<string>

let runner: OrcaRunner = defaultRunner

export function setOrcaRunner(next: OrcaRunner): void {
  runner = next
}

export function resetOrcaRunner(): void {
  runner = defaultRunner
}

export async function runOrcaJson(args: string[], options?: OrcaRunOptions): Promise<unknown> {
  const stdout = await runner(args, options)
  return JSON.parse(stdout) as unknown
}

export function cliFailureMessage(error: unknown): string {
  const stdout = readErrorField(error, 'stdout')
  if (stdout) {
    try {
      const parsed = JSON.parse(stdout) as { error?: { message?: string } }
      if (parsed.error?.message) return parsed.error.message
    } catch {
      // The CLI can fail before it writes JSON.
    }
  }
  const stderr = readErrorField(error, 'stderr')?.trim()
  if (stderr) return stderr
  return error instanceof Error ? error.message : 'Orca CLI is not available.'
}

async function defaultRunner(args: string[], options?: OrcaRunOptions): Promise<string> {
  const bins = [
    process.env.ORCA_CLI_COMMAND,
    '/Applications/Orca.app/Contents/Resources/bin/orca',
    'orca'
  ].filter((bin): bin is string => Boolean(bin))

  let lastError: unknown
  for (const bin of bins) {
    try {
      const { stdout } = await execFileAsync(bin, [...args, '--json'], {
        cwd: options?.cwd,
        timeout: 15000,
        maxBuffer: 2 * 1024 * 1024
      })
      return stdout
    } catch (error) {
      lastError = error
      if (!isMissingBinary(error)) throw new Error(cliFailureMessage(error))
    }
  }
  throw new Error(cliFailureMessage(lastError))
}

function isMissingBinary(error: unknown): boolean {
  return Boolean(error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT')
}

function readErrorField(error: unknown, field: 'stdout' | 'stderr'): string | undefined {
  if (!error || typeof error !== 'object' || !(field in error)) return undefined
  const value = (error as { stdout?: unknown; stderr?: unknown })[field]
  return typeof value === 'string' ? value : undefined
}
