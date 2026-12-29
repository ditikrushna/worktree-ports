import {
  atom,
  Button,
  Callout,
  Card,
  EmptyState,
  Heading,
  plugin,
  read,
  Row,
  set,
  Stack,
  Text,
  type PanelContext
} from 'orca'
import type { PortSnapshot, WorktreePorts } from '../shared/protocol'

const snapshot = atom<PortSnapshot | null>(null)
const busy = atom(false)
const actionError = atom<string | null>(null)

async function refresh(): Promise<void> {
  set(busy, true)
  try {
    set(snapshot, await plugin.request('ports.list'))
    set(actionError, null)
  } catch (error) {
    set(actionError, error instanceof Error ? error.message : 'Could not scan ports.')
  } finally {
    set(busy, false)
  }
}

async function openPreview(group: WorktreePorts, previewUrl: string): Promise<void> {
  set(busy, true)
  try {
    await plugin.request('ports.open', { workspaceId: group.workspaceId, previewUrl })
    set(actionError, null)
  } catch (error) {
    set(actionError, error instanceof Error ? error.message : 'Could not open the preview.')
  } finally {
    set(busy, false)
  }
}

export function setup(ctx: PanelContext): void {
  ctx.subscriptions.push(plugin.on('ports.changed', (payload) => set(snapshot, payload)))
  void refresh()
  const timer = setInterval(() => {
    if (read(ctx.visible) && !read(busy)) void refresh()
  }, 4000)
  ctx.subscriptions.push({ dispose: () => clearInterval(timer) })
}

export default function Panel() {
  const current = read(snapshot)
  const error = read(actionError) ?? current?.error ?? null
  const groups = current?.groups ?? []

  return (
    <Stack gap="md">
      <Row justify="between" align="center">
        <Heading>Worktree ports</Heading>
        <Button variant="ghost" icon="refresh" disabled={read(busy)} onPress={() => void refresh()}>
          Refresh
        </Button>
      </Row>
      <Text muted size="sm">
        Local servers started in each worktree. Open preview jumps to that worktree’s browser.
      </Text>
      {error ? (
        <Callout tone="danger" title="Scan failed">
          {error}
        </Callout>
      ) : null}
      {current === null ? (
        <Text muted>Scanning local ports…</Text>
      ) : groups.length === 0 && !error ? (
        <EmptyState
          icon="globe"
          title="No worktree servers"
          description="Start a dev server in a worktree, then refresh this list."
        />
      ) : (
        groups.map((group) => (
          <Card
            key={group.workspaceId}
            title={group.name}
            description={group.branch ? group.branch : group.path}
          >
            <Stack gap="sm">
              {group.ports.map((port) => (
                <Row key={port.id} justify="between" align="center" gap="sm">
                  <Stack gap="none">
                    <Text weight="semibold">{port.port}</Text>
                    <Text muted size="xs">
                      {port.processName} · {port.previewUrl}
                    </Text>
                  </Stack>
                  <Button
                    size="sm"
                    disabled={read(busy)}
                    onPress={() => void openPreview(group, port.previewUrl)}
                  >
                    Open preview
                  </Button>
                </Row>
              ))}
            </Stack>
          </Card>
        ))
      )}
    </Stack>
  )
}
