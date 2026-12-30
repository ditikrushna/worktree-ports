import type { OrcaWorkerApi } from 'orca/worker'
import { copyText } from './clipboard'
import { runOrcaJson } from './orca-cli'
import { groupWorkspacePorts, isHttpUrl, type DetectedPort } from '../shared/ports'
import type { PortSnapshot } from '../shared/protocol'

type PortsResult = {
  ok?: boolean
  result?: {
    ports?: DetectedPort[]
    scannedAt?: number
    unavailableReason?: string
  }
  error?: { message?: string }
}

async function scan(orca: OrcaWorkerApi): Promise<PortSnapshot> {
  try {
    const listed = await orca.host.call('workspace.list')
    const target = scanWorkspace(listed.workspaces)
    if (!target) {
      return emptySnapshot('Open a local worktree to scan ports.')
    }
    const payload = (await runOrcaJson(
      ['ports', '--all', '--worktree', `path:${target.path}`],
      { cwd: target.path }
    )) as PortsResult
    if (payload.ok === false) {
      return emptySnapshot(payload.error?.message ?? 'Port scan failed.')
    }
    if (payload.result?.unavailableReason) {
      return emptySnapshot(payload.result.unavailableReason)
    }
    return {
      scannedAt: payload.result?.scannedAt ?? Date.now(),
      groups: groupWorkspacePorts(payload.result?.ports ?? [], listed.workspaces),
      error: null
    }
  } catch (error) {
    return emptySnapshot(error instanceof Error ? error.message : 'Port scan failed.')
  }
}

function scanWorkspace(
  workspaces: Array<{ kind: string; path: string; hostId: string | null }>
): { path: string } | undefined {
  const local = workspaces.filter((workspace) => !workspace.hostId || workspace.hostId === 'local')
  return local.find((workspace) => workspace.kind === 'worktree') ?? local[0]
}

function emptySnapshot(error: string): PortSnapshot {
  return { scannedAt: Date.now(), groups: [], error }
}

async function openPreview(
  orca: OrcaWorkerApi,
  workspaceId: string,
  previewUrl: string
): Promise<{ opened: true }> {
  if (!isHttpUrl(previewUrl)) {
    throw Object.assign(new Error('Preview URL must be http or https.'), { code: 'invalid_params' })
  }
  const listed = await orca.host.call('workspace.list')
  const workspace = listed.workspaces.find((item) => item.id === workspaceId)
  if (!workspace) {
    throw Object.assign(new Error('That worktree is no longer open in Orca.'), {
      code: 'invalid_params'
    })
  }
  await orca.host.call('workspace.open', { workspaceId })
  await runOrcaJson([
    'browser',
    'tab',
    'create',
    '--url',
    previewUrl,
    '--worktree',
    `path:${workspace.path}`,
    '--focus'
  ])
  return { opened: true }
}

async function copyPreview(previewUrl: string): Promise<{ copied: true }> {
  if (!isHttpUrl(previewUrl)) {
    throw Object.assign(new Error('Preview URL must be http or https.'), { code: 'invalid_params' })
  }
  await copyText(previewUrl)
  return { copied: true }
}

export default function activate(orca: OrcaWorkerApi): void {
  orca.panels.handle('ports.list', async () => scan(orca))

  orca.panels.handle('ports.open', async ({ workspaceId, previewUrl }) => {
    const result = await openPreview(orca, workspaceId, previewUrl)
    orca.panels.post('ports.changed', await scan(orca))
    return result
  })

  orca.panels.handle('ports.copy', async ({ previewUrl }) => copyPreview(previewUrl))

  orca.commands.register('refresh', async () => {
    const snapshot = await scan(orca)
    orca.panels.post('ports.changed', snapshot)
    return snapshot.error ?? `${snapshot.groups.length} worktrees with local ports`
  })
}
