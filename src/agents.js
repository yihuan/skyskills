import { homedir } from 'node:os'
import { resolve } from 'node:path'

export const agents = new Map([
  ['pi',       { user: '~/.pi/agent/skills', project: '.pi/skills' }],
  ['claude',   { user: '~/.claude/skills', project: '.claude/skills' }],
  ['codex',    { user: '~/.agents/skills', project: '.agents/skills' }],
  ['copilot',  { user: '~/.copilot/skills', project: '.github/skills' }],
  ['continue', { user: '~/.continue/skills', project: '.continue/skills' }],
  ['cursor',   { user: '~/.cursor/skills', project: '.cursor/skills' }]
])

function expand(path) {
  if (path === '~') return homedir()
  return /^~[\\/]/.test(path) ? resolve(homedir(), '.' + path.slice(1)) : resolve(path)
}

export function discoveryDestinations(opts) {
  const { project, global: globalOnly, both, dir, agent } = opts
  if ([project, globalOnly, both, dir !== undefined].filter(Boolean).length > 1)
    throw new Error('Choose only one of --project, --global, --both or --dir.')
  if (dir !== undefined) return destinations(opts)
  const selection = { agent: agent ?? 'all' }
  if (project || globalOnly) return destinations({ ...selection, project })
  return new Set([...destinations(selection), ...destinations({ ...selection, project: true })])
}

export function destinations({ agent, dir, project }) {
  if (dir !== undefined) {
    if (agent !== undefined || project) throw new Error('--dir cannot be combined with --agent or --project.')
    if (!dir.trim()) throw new Error('Provide a directory for --dir.')
    return [expand(dir)]
  }
  const selection = (agent ?? 'pi').trim().toLowerCase()
  const names = selection === 'all' ? agents.keys() : selection.split(',')
  const roots = new Set()
  for (const raw of names) {
    const name = raw.trim()
    const entry = agents.get(name)
    if (!entry) throw new Error('Unknown agent: ' + name + '. Run skyskills agents.')
    const user = name === 'continue' && process.env.CONTINUE_HOME
      ? resolve(expand(process.env.CONTINUE_HOME), 'skills') : entry.user
    roots.add(expand(project ? entry.project : user))
  }
  return roots
}
