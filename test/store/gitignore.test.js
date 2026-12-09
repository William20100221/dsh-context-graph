import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import { updateMeta } from '../../src/store/chats.js'

const exists = (path) => stat(path).then(() => true, () => false)

test('the memory folder keeps itself out of git, unless you delete its .gitignore', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'cg-gitignore-'))
  try {
    await updateMeta(dir, 'sA', (m) => m, () => ({ title: 'first' }))
    assert.match(await readFile(join(dir, '.gitignore'), 'utf8'), /^\*$/m)
    await rm(join(dir, '.gitignore'))
    await updateMeta(dir, 'sB', (m) => m, () => ({ title: 'second' }))
    assert.equal(await exists(join(dir, '.gitignore')), false, 'not written again once you removed it')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
