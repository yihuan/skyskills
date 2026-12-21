import test from 'node:test'
import { plan } from '../src/skills.js'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const skill = 'react18-design-patterns'
const bin = join(import.meta.dirname, '..', 'bin', 'skyskills.js')

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'skyskills-test-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const run = (...args) => answer('', ...args)
  function answer(input, ...args) {
    const result = spawnSync(process.execPath, [bin, ...args], {
      cwd, input, timeout: 10000, encoding: 'utf8', env: { ...process.env, HOME: cwd, USERPROFILE: cwd, CONTINUE_HOME: '' }
    })
    assert.equal(result.status, 0, result.stderr)
    return result.stdout
  }
  return { cwd, run, answer, target: join(cwd, '.pi', 'skills', skill) }
}

test('all agent user paths and multi-agent removal', t => {
  const { cwd, run } = fixture(t)
  assert.match(run('agents'), /copilot.*\.github\/skills/)
  run('install', '--all', '--agent', 'all')
  for (const dir of ['.pi/agent', '.claude', '.agents', '.copilot', '.continue', '.cursor']) {
    assert.ok(existsSync(join(cwd, dir, 'skills', skill, 'SKILL.md')), dir)
  }
  run('uninstall', skill, '--agent', 'continue,copilot,continue', '-y')
  assert.ok(!existsSync(join(cwd, '.continue/skills', skill)))
  assert.ok(!existsSync(join(cwd, '.copilot/skills', skill)))
  assert.ok(existsSync(join(cwd, '.cursor/skills', skill)))
})

test('project destinations are checked before writing', t => {
  const { cwd, run } = fixture(t)
  const args = ['--project', '--agent', 'copilot,continue']
  run('install', skill, '--project', '--agent', 'continue')
  assert.throws(() => run('install', skill, ...args), /--force/)
  assert.ok(!existsSync(join(cwd, '.github')))
  run('install', skill, ...args, '--force')
  assert.ok(existsSync(join(cwd, '.github/skills', skill)))
  run('uninstall', skill, ...args, '--yes')
})

test('custom directories and invalid selections', t => {
  const { cwd, run } = fixture(t)
  assert.throws(() => run('install', skill, '--agent', 'pi,nope'), /Unknown agent/)
  for (const args of [['--agent', 'pi'], ['--project']]) {
    assert.throws(() => run('install', skill, '--dir', 'custom', ...args), /cannot be combined/)
  }
  run('install', skill, '--dir', '~/custom')
  assert.ok(existsSync(join(cwd, 'custom', skill, 'SKILL.md')))
  run('uninstall', skill, '--dir', 'custom')
  assert.ok(!existsSync(join(cwd, 'custom', skill)))
})

test('update discovers managed copies across agents and scopes', async t => {
  const { cwd, run } = fixture(t)
  const old = join(cwd, 'old')
  mkdirSync(old)
  for (const root of ['.copilot/skills', '.github/skills', '.pi/skills', 'other/.pi/skills']) {
    const install = await plan(join(cwd, root), skill, old, false)
    await install()
  }
  assert.match(run('update', '--dry-run'), /3 would update/)
  assert.match(run('update', '--agent', 'copilot', '--both', '--dry-run'), /2 would update/)
  for (const flag of ['-g', '--global']) {
    assert.match(run('update', flag, '--dry-run'), /1 would update/)
    assert.throws(() => run('update', flag, '-p'), /Choose only one/)
  }
  assert.throws(() => run('update', '--user'), /unknown option/)
  assert.match(run('update', '-p', '--dry-run'), /2 would update/)
  assert.match(run('update'), /3 updated/)
  assert.ok(!existsSync(join(cwd, 'other/.pi/skills', skill, 'SKILL.md')))
  assert.throws(() => run('update', '--both', '-p'), /Choose only one/)
  assert.throws(() => run('update', '--both', '--dir', 'other'), /Choose only one/)
})

test('update previews then replaces an older managed copy', async t => {
  const { cwd, run } = fixture(t)
  const old = join(cwd, 'old')
  mkdirSync(old)
  writeFileSync(join(old, 'SKILL.md'), 'old version')
  const install = await plan(join(cwd, 'custom'), skill, old, false)
  await install()
  const args = ['update', skill, '--dir', 'custom']
  const recipe = join(cwd, 'custom', skill, 'references', 'recipes.md')
  assert.match(run(...args, '--dry-run'), /Would update/)
  assert.ok(!existsSync(recipe))
  assert.match(run(...args), /1 updated/)
  assert.ok(existsSync(recipe))
  assert.match(run(...args), /unchanged/)
  run('uninstall', skill, '--dir', 'custom')
})

test('update skips missing and unmanaged skills even with force', t => {
  const { target, run } = fixture(t)
  assert.match(run('update', '-p'), /not installed/)
  assert.ok(!existsSync(target))
  mkdirSync(target, { recursive: true })
  assert.match(run('update', '--project', '--force'), /unmanaged/)
  assert.ok(!existsSync(join(target, 'SKILL.md')))
})

test('update protects edits and continues with other agents', async t => {
  const { cwd, run, target } = fixture(t)
  run('install', skill, '-p')
  const edit = join(target, 'local.txt')
  writeFileSync(edit, 'keep')
  const old = join(cwd, 'old')
  mkdirSync(old)
  const install = await plan(join(cwd, '.github/skills'), skill, old, false)
  await install()
  const args = ['update', '-p', '--agent', 'pi,copilot']
  assert.throws(() => run(...args), /Local changes/)
  assert.ok(existsSync(edit))
  assert.ok(existsSync(join(cwd, '.github/skills', skill, 'SKILL.md')))
  assert.match(run(...args, '--force'), /1 updated, 1 skipped, 0 conflicts/)
  assert.ok(!existsSync(edit))
})

test('catalog and input validation', t => {
  const { run } = fixture(t)
  assert.match(run('list'), /react18-design-patterns/)
  assert.match(run('info', skill), /React 18/)
  assert.throws(() => run('install', '../outside'), /Unknown skill/)
  assert.throws(() => run('install', skill, '--all'), /either/)
  assert.throws(() => run('install'), /either/)
})

test('user scope, bulk installation and dry run', t => {
  const { cwd, run } = fixture(t)
  run('install', '--all', '--dry-run')
  assert.ok(!existsSync(join(cwd, '.pi')))
  run('install', '--all')
  const path = join(cwd, '.pi', 'agent', 'skills', skill)
  assert.ok(existsSync(join(path, 'references', 'recipes.md')))
  run('uninstall', skill, '--dry-run')
  assert.ok(existsSync(path))
  run('uninstall', skill)
  assert.ok(!existsSync(path))
})

test('project shorthand works for both commands and appears in help', t => {
  const { run, target } = fixture(t)
  assert.match(run('--help'), /-p, --project/)
  for (const action of ['install', 'uninstall']) {
    assert.match(run(action, '--help'), /-p, --project/)
    run(action, skill, '-p')
    assert.equal(existsSync(target), action === 'install')
  }
})

test('project installation protects local changes', t => {
  const { run, target } = fixture(t)
  run('install', skill, '--project')
  assert.ok(existsSync(join(target, 'SKILL.md')))
  assert.throws(() => run('install', skill, '--project'), /--force/)
  writeFileSync(join(target, 'local.txt'), 'keep')
  assert.throws(() => run('uninstall', skill, '--project'), /local changes/)
  run('install', skill, '--project', '--force')
  assert.ok(!existsSync(join(target, 'local.txt')))
  run('uninstall', skill, '--project')
  assert.ok(!existsSync(target))
})

test('uninstall discovers both scopes and confirms multiple copies', t => {
  const { cwd, run, answer } = fixture(t)
  run('install', skill, '--agent', 'copilot')
  run('install', skill, '--agent', 'copilot', '-p')
  const paths = ['.github', '.copilot'].map(dir => join(cwd, dir, 'skills', skill))
  assert.match(run('uninstall', skill, '--dry-run'), /Would uninstall/)
  assert.match(run('uninstall', skill), /Cancelled/)
  assert.match(answer('n\n', 'uninstall', skill, '--force'), /Cancelled/)
  assert.ok(paths.every(existsSync))
  assert.match(answer('yes\n', 'uninstall', skill), /Uninstalled/)
  assert.ok(!paths.some(existsSync))
})

test('bulk removal respects filters, edits and unbundled receipts', async t => {
  const { cwd, run, target } = fixture(t)
  run('install', skill)
  run('install', skill, '-p')
  const root = join(cwd, '.pi/skills')
  const original = join(cwd, 'original')
  mkdirSync(original)
  const install = await plan(root, 'retired', original, false)
  await install()
  mkdirSync(join(root, 'unmanaged'))
  writeFileSync(join(target, 'edit'), 'local')
  assert.throws(() => run('uninstall', '--all', '-p', '-y'), /local changes/)
  assert.ok(existsSync(join(root, 'retired')))
  run('uninstall', '--all', '--global')
  assert.ok(!existsSync(join(cwd, '.pi/agent/skills', skill)))
  assert.ok(existsSync(target))
  run('uninstall', '--all', '-p', '--force', '-y')
  assert.ok(!existsSync(target))
  assert.ok(!existsSync(join(root, 'retired')))
  assert.ok(existsSync(join(root, 'unmanaged')))
  assert.match(run('uninstall', '--all'), /No matching/)
  assert.throws(() => run('uninstall', skill, '--all'), /either/)
  assert.throws(() => run('uninstall'), /either/)
  assert.throws(() => run('uninstall', '../outside'), /Invalid skill name/)
  assert.throws(() => run('uninstall', '--all', '-p', '-g'), /Choose only one/)
})

test('force never replaces unmanaged directories', t => {
  const { run, target } = fixture(t)
  mkdirSync(target, { recursive: true })
  for (const action of ['install', 'uninstall']) {
    assert.throws(() => run(action, skill, '--project', '--force'), /Not managed/)
    assert.ok(existsSync(target))
  }
})
