import { assert, test } from 'orca/testing'
import { clipboardCommands, writeWithCommands } from './clipboard'

const url = 'http://127.0.0.1:5199'
const missing = { bin: 'worktree-ports-missing-clipboard-tool', args: [] }

function nodeCommand(script: string) {
  return { bin: process.execPath, args: ['-e', script] }
}

test('picks the clipboard tool for each platform', () => {
  const bins = (platform: NodeJS.Platform) => clipboardCommands(platform).map(({ bin }) => bin)
  assert.deepEqual(bins('darwin'), ['pbcopy'])
  assert.deepEqual(bins('win32'), ['clip'])
  assert.deepEqual(bins('linux'), ['wl-copy', 'xclip', 'xsel'])
})

test('skips a missing tool and sends the exact text to the next one', async () => {
  const expectsUrl = nodeCommand(
    `let text = ''
     process.stdin.on('data', (chunk) => { text += chunk })
     process.stdin.on('end', () => process.exit(text === '${url}' ? 0 : 1))`
  )
  await writeWithCommands([missing, expectsUrl], url)
})

test('reports a clipboard tool that fails', async () => {
  await assert.rejects(
    writeWithCommands([nodeCommand('process.exit(1)')], url),
    /could not write to the clipboard/
  )
})

test('names the tools to install when none are found', async () => {
  await assert.rejects(writeWithCommands([missing], url), /No clipboard tool found/)
})
