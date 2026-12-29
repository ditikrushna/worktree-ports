import { assert, test } from 'orca/testing'
import { cliFailureMessage } from './orca-cli'

test('reads the Orca CLI JSON error from a failed command', () => {
  const error = Object.assign(new Error('Command failed: orca ports --all --json'), {
    stdout: JSON.stringify({
      ok: false,
      error: {
        code: 'selector_not_found',
        message: 'No Orca workspace contains the current directory: /tmp'
      }
    }),
    stderr: ''
  })
  assert.equal(
    cliFailureMessage(error),
    'No Orca workspace contains the current directory: /tmp'
  )
})
