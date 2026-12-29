import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

export type OrcaRunner = (args: string[]) => Promise<string>

let runner: OrcaRunner = defaultRunner

export function setOrcaRunner(next: OrcaRunner): void {
  runner = next
}

export function resetOrcaRunner(): void {
  runner = defaultRunner
}

export async function runOrcaJson(args: string[]): Promise<unknown> {
  const stdout = await runner(args)
  return JSON.parse(stdout) as unknown
}

async function defaultRunner(args: string[]): Promise<string> {
  const bins = [
    process.env.ORCA_CLI_COMMAND,
    '/Applications/Orca.app/Contents/Resources/bin/orca',
    'orca'
  ].filter((bin): bin is string => Boolean(bin))

  let lastError: unknown
  for (const bin of bins) {
    try {
      const { stdout } = await execFileAsync(bin, [...args, '--json'], {
        timeout: 15000,
        maxBuffer: 2 * 1024 * 1024
      })
      return stdout
    } catch (error) {
      lastError = error
      if (!isMissingBinary(error)) throw error
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Orca CLI is not available.')
}

function isMissingBinary(error: unknown): boolean {
  return Boolean(error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT')
}
