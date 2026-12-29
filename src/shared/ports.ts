import type { PortEntry, WorktreePorts } from './protocol'

export type DetectedPort = {
  id?: string
  port: number
  connectHost?: string
  processName?: string
  kind?: string
  pid?: number
  advertisedUrl?: string
  owner?: {
    worktreeId?: string
    displayName?: string
    path?: string
  }
}

export type WorkspaceInfo = {
  id: string
  name: string
  path: string
  branch: string | null
}

export function normalizePath(path: string): string {
  return path.replace(/\\/g, '/').replace(/\/+$/, '')
}

export function previewUrl(port: DetectedPort): string | null {
  if (port.advertisedUrl && isHttpUrl(port.advertisedUrl)) {
    return port.advertisedUrl
  }
  if (!Number.isInteger(port.port) || port.port <= 0) return null
  const host = connectHost(port.connectHost)
  return `http://${host}:${port.port}`
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function groupWorkspacePorts(
  ports: DetectedPort[],
  workspaces: WorkspaceInfo[]
): WorktreePorts[] {
  const byPath = new Map(workspaces.map((workspace) => [normalizePath(workspace.path), workspace]))
  const groups = new Map<string, WorktreePorts>()
  const seen = new Set<string>()

  for (const port of ports) {
    if (port.kind !== 'workspace' || !port.owner?.path) continue
    const url = previewUrl(port)
    if (!url) continue

    const path = normalizePath(port.owner.path)
    const workspace = byPath.get(path)
    if (!workspace) continue
    const workspaceId = workspace.id
    const dedupeKey = `${workspaceId}:${port.port}:${port.pid ?? ''}`
    if (seen.has(dedupeKey)) continue
    seen.add(dedupeKey)

    const group = groups.get(workspaceId) ?? {
      workspaceId,
      name: workspace.name,
      branch: workspace.branch ?? '',
      path,
      ports: []
    }
    group.ports.push({
      id: port.id ?? `${path}:${port.port}`,
      port: port.port,
      processName: port.processName ?? 'process',
      previewUrl: url
    })
    groups.set(workspaceId, group)
  }

  return [...groups.values()]
    .map((group) => ({
      ...group,
      ports: [...group.ports].sort((a, b) => a.port - b.port)
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

function connectHost(host: string | undefined): string {
  if (!host || host === '*' || host === '::' || host === '0.0.0.0') return 'localhost'
  if (host.includes(':') && !host.startsWith('[')) return `[${host}]`
  return host
}
