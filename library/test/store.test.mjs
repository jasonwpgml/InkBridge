import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { writeAtomic } from '../lib/store.mjs';

test('writeAtomic replaces the file and leaves no temp file', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ink-store-'));
  try {
    const file = path.join(dir, 'review.json');
    await writeAtomic(file, 'one');
    await writeAtomic(file, 'two');
    assert.equal(await fs.readFile(file, 'utf8'), 'two');
    assert.deepEqual(await fs.readdir(dir), ['review.json']);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test('a failed rename does not leave a .tmp file behind', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ink-store-'));
  try {
    const target = path.join(dir, 'taken');
    await fs.mkdir(target);
    await fs.writeFile(path.join(target, 'x'), 'keep');
    await assert.rejects(writeAtomic(target, 'data'));
    assert.deepEqual(await fs.readdir(dir), ['taken']);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
