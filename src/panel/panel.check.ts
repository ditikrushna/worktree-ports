import { defineCheck } from 'orca/testing'

export default defineCheck({
  live: {
    results: {
      'workspace.list': {
        truncated: false,
        workspaces: [
          {
            id: 'ws-orca',
            kind: 'folder',
            name: 'orca',
            path: '/Users/diti/orca',
            branch: null,
            hostId: 'local'
          },
          {
            id: 'ws-portfolio',
            kind: 'worktree',
            name: 'portfolio',
            path: '/Users/diti/orca/workspaces/static-resume-bloom/portfolio',
            branch: 'main',
            hostId: 'local'
          }
        ]
      },
      'workspace.open': { opened: true }
    }
  }
})
