import { assert, test } from 'orca/testing'
import { groupWorkspacePorts, previewUrl } from './ports'

const workspaces = [
  {
    id: 'ws-portfolio',
    name: 'portfolio',
    path: '/Users/diti/orca/workspaces/static-resume-bloom/portfolio',
    branch: 'main'
  },
  {
    id: 'ws-orca',
    name: 'orca',
    path: '/Users/diti/orca',
    branch: 'dev'
  }
]

test('groups workspace ports and drops container and external listeners', () => {
  const groups = groupWorkspacePorts(
    [
      {
        id: '127.0.0.1:5199:1',
        port: 5199,
        connectHost: '127.0.0.1',
        processName: 'node',
        kind: 'workspace',
        pid: 1,
        owner: {
          path: '/Users/diti/orca/workspaces/static-resume-bloom/portfolio',
          displayName: 'portfolio'
        }
      },
      {
        id: '::1:5180:2',
        port: 5180,
        connectHost: '::1',
        processName: 'node',
        kind: 'workspace',
        pid: 2,
        owner: { path: '/Users/diti/orca', displayName: 'orca' }
      },
      {
        id: '127.0.0.1:5180:2',
        port: 5180,
        connectHost: '127.0.0.1',
        processName: 'node',
        kind: 'workspace',
        pid: 2,
        owner: { path: '/Users/diti/orca', displayName: 'orca' }
      },
      { port: 6379, kind: 'container', processName: 'docker' },
      { port: 7768, kind: 'external', processName: 'Spotify' }
    ],
    workspaces
  )

  assert.equal(groups.length, 2)
  assert.equal(groups[0]?.name, 'orca')
  assert.equal(groups[0]?.ports.length, 1)
  assert.equal(groups[0]?.ports[0]?.previewUrl, 'http://[::1]:5180')
  assert.equal(groups[1]?.name, 'portfolio')
  assert.equal(groups[1]?.ports[0]?.previewUrl, 'http://127.0.0.1:5199')
})

test('prefers an advertised http URL', () => {
  assert.equal(
    previewUrl({
      port: 3000,
      connectHost: 'localhost',
      advertisedUrl: 'https://localhost:3000'
    }),
    'https://localhost:3000'
  )
})
