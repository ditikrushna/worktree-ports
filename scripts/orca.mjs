#!/usr/bin/env node
import { spawnSync } from 'node:child_process'

const args = process.argv.slice(2)
if (args.length === 0) {
  console.error('Usage: node scripts/orca.mjs <orca arguments>')
  process.exit(1)
}

const candidates = [
  process.env.ORCA_CLI_COMMAND,
  process.platform === 'linux' ? 'orca-ide' : 'orca',
  'orca',
  'orca-ide'
].filter((bin, index, list) => Boolean(bin) && list.indexOf(bin) === index)

let lastError
for (const bin of candidates) {
  const result = spawnSync(bin, args, { stdio: 'inherit' })
  if (result.error?.code === 'ENOENT') {
    lastError = result.error
    continue
  }
  if (result.error) {
    console.error(result.error.message)
    process.exit(1)
  }
  process.exit(result.status ?? 1)
}

console.error(lastError?.message ?? 'Orca CLI is not available. Install Orca, or set ORCA_CLI_COMMAND.')
process.exit(1)
