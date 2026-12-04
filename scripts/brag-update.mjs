#!/usr/bin/env node
// Updates the vendored /brag skills from upstream (github.com/latent-spaces/brag, MIT):
//
//   npm run brag:update            → latest main
//   npm run brag:update -- v0.6.0  → a tag or branch
//
// Replaces .claude/skills/brag and .claude/skills/brag-slim with upstream's copy, keeps our
// IN-THIS-REPO.md and adds back the pointer line to it. Read `git diff --stat` before committing.

import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const MARK = '<!-- video-repo: brag adapted to this editor -->'

/** Puts the pointer to our adaptation right after the first `# ` heading (idempotent). */
export function addPointer(text, rel) {
  if (text.includes(MARK)) return text
  const line = `${MARK}\n> **In this repo (video editor):** read [${rel}](${rel}) before starting. It routes the build through the Motion engine and its checks, and it wins where it differs from this file.\n`
  return text.replace(/^(# .*\n)/m, `$1\n${line}`)
}

function main() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const ref = process.argv[2]
  const skills = join(root, '.claude', 'skills')
  const ours = join(skills, 'brag', 'IN-THIS-REPO.md')
  const keep = readFileSync(ours, 'utf8')

  const tmp = mkdtempSync(join(tmpdir(), 'brag-'))
  try {
    const args = ['clone', '--quiet', '--depth', '1', ...(ref ? ['--branch', ref] : []), 'https://github.com/latent-spaces/brag.git', tmp]
    const r = spawnSync('git', args, { stdio: 'inherit' })
    if (r.status !== 0) throw new Error('git clone failed')
    for (const p of ['skills/brag/SKILL.md', 'skills/brag-slim/SKILL.md', 'LICENSE']) {
      if (!existsSync(join(tmp, p))) throw new Error(`upstream layout changed: ${p} is missing, update by hand`)
    }
    const head = spawnSync('git', ['-C', tmp, 'log', '-1', '--format=%h %s'], { encoding: 'utf8' }).stdout.trim()

    for (const name of ['brag', 'brag-slim']) {
      rmSync(join(skills, name), { recursive: true, force: true })
      cpSync(join(tmp, 'skills', name), join(skills, name), {
        recursive: true,
        filter: (src) => !src.endsWith('.DS_Store'),
      })
      cpSync(join(tmp, 'LICENSE'), join(skills, name, 'LICENSE'))
    }
    writeFileSync(ours, keep)

    const targets = [
      [join(skills, 'brag', 'SKILL.md'), 'IN-THIS-REPO.md'],
      [join(skills, 'brag', 'slim.md'), 'IN-THIS-REPO.md'],
      [join(skills, 'brag-slim', 'SKILL.md'), '../brag/IN-THIS-REPO.md'],
    ]
    for (const [file, rel] of targets) {
      if (existsSync(file)) writeFileSync(file, addPointer(readFileSync(file, 'utf8'), rel))
    }
    console.log(`/brag updated to upstream ${head}. Check: git diff --stat .claude/skills/brag .claude/skills/brag-slim`)
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main()
  } catch (e) {
    console.error(String(e.message ?? e))
    process.exit(1)
  }
}
