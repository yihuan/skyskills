import { readdir, readFile, lstat, mkdtemp, mkdir, cp, rm, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { parse } from 'yaml'
import { version } from './version.js'

const bundle = join(import.meta.dirname, '..', 'skills')
const marker = '.skyskills.json'
const validName = /^[a-z0-9]+(-[a-z0-9]+)*$/

// Scan receipts rather than the bundle: retired skills can still be removed.
export async function removals(roots, name, force) {
  if (name !== undefined && !validName.test(name)) throw new Error('Invalid skill name.')
  const jobs = []
  let unmanaged = false
  for (const root of roots) {
    if (!await stat(root)) continue
    const names = name ? [name] : (await readdir(root)).filter(n => validName.test(n))
    for (const candidate of names) {
      const target = join(root, candidate)
      const info = await stat(target)
      if (!info) continue
      if (!info.isDirectory() || !(await stat(join(target, marker)))?.isFile()) {
        unmanaged = true
        continue
      }
      const run = await plan(root, candidate, null, force)
      jobs.push({ target, run })
    }
  }
  if (name && !jobs.length && unmanaged) throw new Error('Not managed by skyskills: ' + name)
  return jobs
}

export async function catalog() {
  const skills = new Map()
  for (const entry of await readdir(bundle, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const name = entry.name
    const source = join(bundle, name)
    const doc = await readFile(join(source, 'SKILL.md'), 'utf8')
    const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(doc)
    const meta = header && parse(header[1])
    if (!validName.test(name) || meta?.name !== name ||
        typeof meta.description !== 'string' || !meta.description.trim()) {
      throw new Error('Invalid skill metadata: ' + name)
    }
    skills.set(name, { name, source, description: meta.description })
  }
  return skills
}

async function stat(path) {
  try { return await lstat(path) }
  catch (err) { if (err.code !== 'ENOENT') throw err }
}

// Include added files and empty directories when checking for local edits.
async function digest(root) {
  const hash = createHash('sha256')
  async function visit(dir) {
    for (const file of (await readdir(dir)).sort()) {
      if (dir === root && file === marker) continue
      const path = join(dir, file)
      const info = await lstat(path)
      hash.update(JSON.stringify([file, info.isDirectory(), info.size && !info.isDirectory() ? info.size : 0]))
      if (info.isDirectory()) await visit(path)
      else if (info.isFile()) hash.update(await readFile(path))
      else throw new Error('Unsupported file: ' + path)
    }
    hash.update(']')
  }
  await visit(root)
  return hash.digest('hex')
}

// Updates return a skip reason instead of a write operation when inapplicable.
export async function plan(root, name, source, force, { update = false } = {}) {
  const target = join(root, name)
  const existing = await stat(target)
  if (existing) {
    const receipt = join(target, marker)
    if (!existing.isDirectory() || !(await stat(receipt))?.isFile()) {
      if (update) return 'unmanaged'
      throw new Error('Not managed by skyskills: ' + target)
    }
    const data = JSON.parse(await readFile(receipt, 'utf8'))
    if (data.name !== name || !/^[a-f0-9]{64}$/.test(data.digest))
      throw new Error('Invalid installation record: ' + target)
    if (update) {
      const current = await digest(target)
      if (!force && current !== data.digest)
        throw new Error('Local changes. Back up edits and use --force to replace them.')
      if (current === data.digest && current === await digest(source)) return 'unchanged'
    } else if (!force && (source || data.digest !== await digest(target))) {
      throw new Error(target + ' already exists or has local changes. Back up edits and use --force.')
    }
  } else if (update) return 'not installed'
  else if (!source) throw new Error('Not installed: ' + name)

  return async () => {
    if (!source) return rm(target, { recursive: true })
    await mkdir(root, { recursive: true })
    const temp = await mkdtemp(join(root, '.skyskills-'))
    const staged = join(temp, 'new')
    const backup = join(temp, 'old')
    let preserve = false
    try {
      await cp(source, staged, { recursive: true })
      const record = { name, version, digest: await digest(staged) }
      await writeFile(join(staged, marker), JSON.stringify(record), { flag: 'wx' })
      if (existing) await rename(target, backup)
      try { await rename(staged, target) }
      catch (err) {
        if (existing) {
          preserve = true
          await rename(backup, target)
          preserve = false
        }
        throw err
      }
    } finally {
      if (!preserve) await rm(temp, { recursive: true, force: true })
    }
  }
}
