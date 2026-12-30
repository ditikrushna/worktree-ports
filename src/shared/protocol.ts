export {}

export type PortEntry = {
  id: string
  port: number
  processName: string
  previewUrl: string
}

export type WorktreePorts = {
  workspaceId: string
  name: string
  branch: string
  path: string
  ports: PortEntry[]
}

export type PortSnapshot = {
  scannedAt: number
  groups: WorktreePorts[]
  error: string | null
}

declare module 'orca' {
  interface PluginRequests {
    'ports.list': { output: PortSnapshot }
    'ports.open': {
      input: { workspaceId: string; previewUrl: string }
      output: { opened: true }
    }
    'ports.copy': { input: { previewUrl: string }; output: { copied: true } }
  }
  interface PluginPanelEvents {
    'ports.changed': PortSnapshot
  }
}
