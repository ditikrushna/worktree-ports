import { assert, mockHost, mountWorker, test } from 'orca/testing'
import { resetOrcaRunner, setOrcaRunner } from './orca-cli'
import * as main from './worker'
import './protocol'

const workspace = {
  id: 'ws-portfolio',
  kind: 'worktree' as const,
  name: 'portfolio',
  path: '/Users/diti/orca/workspaces/static-resume-bloom/portfolio',
  branch: 'main',
  hostId: 'local'
}

test('lists grouped worktree ports from the Orca CLI', async () => {
  setOrcaRunner(async (args) => {
    assert.deepEqual(args, ['ports', '--all'])
    return JSON.stringify({
      ok: true,
      result: {
        scannedAt: 1,
        ports: [
          {
            id: '127.0.0.1:5199:1',
            port: 5199,
            connectHost: '127.0.0.1',
            processName: 'node',
            kind: 'workspace',
            pid: 1,
            owner: { path: workspace.path, displayName: 'portfolio' }
          }
        ]
      }
    })
  })

  const host = mockHost({
    results: {
      'workspace.list': { workspaces: [workspace], truncated: false }
    }
  })
  const worker = await mountWorker(main, { host })
  const snapshot = await worker.request('ports.list')
  assert.equal(snapshot.error, null)
  assert.equal(snapshot.groups.length, 1)
  assert.equal(snapshot.groups[0]?.ports[0]?.port, 5199)
  await worker.deactivate()
  resetOrcaRunner()
})

test('opens the owning worktree preview in the built-in browser', async () => {
  const calls: string[][] = []
  setOrcaRunner(async (args) => {
    calls.push(args)
    if (args[0] === 'ports') {
      return JSON.stringify({ ok: true, result: { scannedAt: 2, ports: [] } })
    }
    return JSON.stringify({ ok: true, result: { created: true } })
  })

  const host = mockHost({
    results: {
      'workspace.list': { workspaces: [workspace], truncated: false },
      'workspace.open': { opened: true }
    }
  })
  const worker = await mountWorker(main, { host })
  assert.deepEqual(
    await worker.request('ports.open', {
      workspaceId: workspace.id,
      previewUrl: 'http://127.0.0.1:5199'
    }),
    { opened: true }
  )
  assert.deepEqual(host.callsOf('workspace.open'), [{ workspaceId: workspace.id }])
  assert.deepEqual(calls[0], [
    'browser',
    'tab',
    'create',
    '--url',
    'http://127.0.0.1:5199',
    '--worktree',
    `path:${workspace.path}`,
    '--focus'
  ])
  await worker.deactivate()
  resetOrcaRunner()
})
