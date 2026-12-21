#!/usr/bin/env node
import { Command } from 'commander'
import { createInterface } from 'node:readline'
import { agents, destinations, discoveryDestinations } from '../src/agents.js'
import { join } from 'node:path'
import { catalog, plan, removals } from '../src/skills.js'
import { version } from '../src/version.js'

const cli = new Command().name('skyskills').version(version)
  .description('Browse and install bundled agent skills')
  .addHelpText('after', '\nInstall defaults to the current user (Pi). Use -p, --project for the current directory.\nUpdate and uninstall check all agents in both scopes by default (--both).')

function lookup(skills, name) {
  if (!skills.has(name)) throw new Error('Unknown skill: ' + name + '. Run skyskills list.')
  return skills.get(name)
}

cli.command('list').description('List bundled skills').action(async () => {
  for (const skill of (await catalog()).values()) console.log(skill.name + ' — ' + skill.description)
})
cli.command('info <skill>').description('Describe a skill').action(async name => {
  const skill = lookup(await catalog(), name)
  console.log(skill.name + '\n' + skill.description)
})

cli.command('agents').description('List supported agents and default paths').action(() => {
  console.log('Agent      User                  Project')
  for (const [name, paths] of agents) {
    console.log(name.padEnd(11) + paths.user.padEnd(22) + paths.project)
  }
})

function options(command, discover = false) {
  return command.option('-p, --project', discover ? 'current project only' : 'use project paths under the current directory (default: user-level)')
    .option('--agent <names>', 'comma-separated agents or all (default: ' + (discover ? 'all' : 'pi') + ')')
    .option('--dir <path>', 'custom skills root instead of an agent path')
    .option('--dry-run', 'preview without writing files')
    .option('--force', 'allow replacing or removing modified managed skills')
}

function discoveryOptions(command) {
  return options(command, true)
    .option('--both', 'check user and current project paths (default)')
    .option('-g, --global', "current user's global skills only")
}

async function install(name, opts) {
  const roots = destinations(opts)
  const skills = await catalog()
  const selected = opts.all ? [...skills.values()] : [lookup(skills, name)]
  const jobs = []
  for (const root of roots) {
    for (const skill of selected) {
      const run = await plan(root, skill.name, skill.source, opts.force)
      jobs.push({ run, target: join(root, skill.name) })
    }
  }
  for (const job of jobs) {
    if (!opts.dryRun) await job.run()
    console.log((opts.dryRun ? 'Would ' : '') + 'install ' + job.target)
  }
}

options(cli.command('install [skill]').description('Install one skill or all bundled skills'))
  .option('--all', 'install every bundled skill')
  .action((name, opts) => {
    if (Boolean(name) === Boolean(opts.all)) cli.error('Specify either a skill name or --all.')
    return install(name, opts)
  })
discoveryOptions(cli.command('update [skill]').description('Sync detected installations with bundled skills'))
  .action(async (name, opts) => {
    const roots = discoveryDestinations(opts)
    const skills = await catalog()
    const selected = name === undefined ? [...skills.values()] : [lookup(skills, name)]
    let updated = 0, skipped = 0, conflicts = 0
    for (const root of roots) {
      for (const skill of selected) {
        const target = join(root, skill.name)
        try {
          const action = await plan(root, skill.name, skill.source, opts.force, { update: true })
          if (typeof action === 'string') {
            if (action === 'not installed' && roots.size > 1) continue
            console.log('Skipped ' + target + ' (' + action + ')')
            skipped++
            continue
          }
          if (!opts.dryRun) await action()
          console.log((opts.dryRun ? 'Would update ' : 'Updated ') + target)
          updated++
        } catch (err) {
          console.error('Conflict ' + target + ': ' + err.message)
          conflicts++
        }
      }
    }
    if (!updated && !skipped && !conflicts) console.log('Selected skills are not installed in the checked locations.')
    console.log(`${updated} ${opts.dryRun ? 'would update' : 'updated'}, ${skipped} skipped, ${conflicts} conflicts`)
    if (conflicts) process.exitCode = 1
  })

async function confirmRemoval(count) {
  const lines = createInterface({ input: process.stdin })
  try {
    process.stdout.write(`Remove ${count} installations? [y/N] `)
    for await (const answer of lines) return /^(y|yes)$/i.test(answer.trim())
    return false
  } finally {
    lines.close()
  }
}

discoveryOptions(cli.command('uninstall [skill]').description('Remove detected managed installations'))
  .option('--all', 'remove all managed skills in the selected locations')
  .option('-y, --yes', 'skip confirmation for multiple installations')
  .action(async (name, opts) => {
    if ((name !== undefined) === Boolean(opts.all)) cli.error('Specify either a skill name or --all.')
    const roots = discoveryDestinations(opts)
    const jobs = await removals(roots, name, opts.force)
    if (!jobs.length) return console.log('No matching managed installations found.')
    if (opts.dryRun || (jobs.length > 1 && !opts.yes)) {
      for (const job of jobs) console.log('Would uninstall ' + job.target)
      if (opts.dryRun) return
      if (!await confirmRemoval(jobs.length)) return console.log('Cancelled. No skills removed.')
      // Recheck edits and receipts after waiting for the user's decision.
      const checked = await removals(roots, name, opts.force)
      if (checked.length !== jobs.length || checked.some((job, i) => job.target !== jobs[i].target))
        throw new Error('Installations changed. Run uninstall again.')
    }
    for (const job of jobs) {
      await job.run()
      console.log('Uninstalled ' + job.target)
    }
  })

cli.parseAsync().catch(err => {
  console.error('Error: ' + err.message)
  process.exitCode = 1
})
