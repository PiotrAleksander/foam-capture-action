import * as process from 'process'
import * as core from '@actions/core'
import * as fs from 'fs'
import * as path from 'path'

async function lightweightCaptureToInbox(
  workspace: string,
  capture: string
): Promise<void> {
  const inboxPath: string = 'inbox.md'
  const fullInboxPath = path.join(workspace, inboxPath)

  let inboxContent: string
  if (fs.existsSync(fullInboxPath)) {
    // Read existing inbox
    inboxContent = fs.readFileSync(fullInboxPath, 'utf8')
    inboxContent += `\n- ${capture}`
  } else {
    // Create new inbox
    inboxContent = `# Inbox\n\n- ${capture}`
  }

  // Write back to inbox
  fs.writeFileSync(fullInboxPath, inboxContent, 'utf8')
}

async function run(): Promise<void> {
  try {
    const capture: string = core.getInput('capture')
    core.debug(`Got value to capture: ${capture}`) // debug is only output if you set the secret `ACTIONS_RUNNER_DEBUG` to true
    let workspace: string = core.getInput('workspace')
    if (workspace == '' && process.env['GITHUB_WORKSPACE'] !== undefined) {
      workspace = process.env['GITHUB_WORKSPACE']
    }
    if (workspace === undefined) {
      core.setFailed(
        'Unable to resolve workspace from input or GITHUB_WORKSPACE'
      )
      return
    }

    await lightweightCaptureToInbox(workspace, capture)

    core.setOutput('time', new Date().toTimeString())
  } catch (error) {
    core.setFailed(error instanceof Error ? error.message : String(error))
  }
}

run()
