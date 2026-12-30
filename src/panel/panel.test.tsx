import { assert, mockHost, mount, test } from 'orca/testing'
import * as panel from './panel'
import type { PortSnapshot } from '../shared/protocol'

const filled: PortSnapshot = {
  scannedAt: 1,
  error: null,
  groups: [
    {
      workspaceId: 'ws-portfolio',
      name: 'portfolio',
      branch: 'main',
      path: '/Users/diti/orca/workspaces/static-resume-bloom/portfolio',
      ports: [
        {
          id: '5199',
          port: 5199,
          processName: 'node',
          previewUrl: 'http://127.0.0.1:5199'
        }
      ]
    }
  ]
}

test('shows grouped worktree ports and opens a preview', async () => {
  let opened: { workspaceId: string; previewUrl: string } | null = null
  const host = mockHost({
    requests: {
      'ports.list': () => filled,
      'ports.open': (input) => {
        opened = input
        return { opened: true }
      }
    }
  })
  const view = await mount(panel, { host })
  assert.equal(view.find({ label: 'portfolio' })?.label, 'portfolio')
  assert.equal(Boolean(view.find({ text: /5199/ })), true)

  await view.press({ text: 'Open preview' })
  assert.deepEqual(opened, {
    workspaceId: 'ws-portfolio',
    previewUrl: 'http://127.0.0.1:5199'
  })
  assert.deepEqual(view.errors, [])
  assert.deepEqual(view.refusals, [])
  await view.unmount()
})

test('copies the same URL that Open preview uses and confirms it', async () => {
  const copied: string[] = []
  const host = mockHost({
    requests: {
      'ports.list': () => filled,
      'ports.copy': ({ previewUrl }) => {
        copied.push(previewUrl)
        return { copied: true }
      }
    }
  })
  const view = await mount(panel, { host })
  await view.press({ label: 'Copy http://127.0.0.1:5199' })
  assert.deepEqual(copied, ['http://127.0.0.1:5199'])
  assert.equal(Boolean(view.find({ label: 'Copied http://127.0.0.1:5199' })), true)
  assert.deepEqual(view.errors, [])
  await view.unmount()
})

test('shows why a copy failed', async () => {
  const host = mockHost({
    requests: {
      'ports.list': () => filled,
      'ports.copy': () => {
        throw new Error('No clipboard tool found.')
      }
    }
  })
  const view = await mount(panel, { host })
  await view.press({ label: 'Copy http://127.0.0.1:5199' })
  assert.equal(Boolean(view.find({ label: 'Copy failed' })), true)
  assert.equal(Boolean(view.find({ text: /No clipboard tool found/ })), true)
  assert.equal(Boolean(view.find({ label: 'Copied http://127.0.0.1:5199' })), false)
  await view.unmount()
})

test('shows an empty state when no worktree servers are running', async () => {
  const host = mockHost({
    requests: {
      'ports.list': () => ({ scannedAt: 1, groups: [], error: null })
    }
  })
  const view = await mount(panel, { host })
  assert.equal(view.find({ label: 'No worktree servers' })?.label, 'No worktree servers')
  await view.unmount()
})
