import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:net';
import { randomUUID } from 'node:crypto';
import { setTimeout } from 'node:timers/promises';
import { DatabaseSync } from 'node:sqlite';

let child;
let dataDirectory;
let baseUrl;
const validEnquiry = {
  name: 'UNIQUE QA',
  email: 'qa@example.com',
  company: 'Test studio',
  service: 'branding',
  message: 'This is an isolated automated test enquiry.',
  website: '',
  consent: true,
};

before(async () => {
  dataDirectory = await mkdtemp(join(tmpdir(), 'unique-api-test-'));
  const reservation = createServer();
  await new Promise((resolve) => reservation.listen(0, '127.0.0.1', resolve));
  const port = reservation.address().port;
  await new Promise((resolve) => reservation.close(resolve));
  baseUrl = `http://127.0.0.1:${port}`;
  child = spawn(process.execPath, ['dist/server/main.js'], {
    env: { ...process.env, PORT: String(port), DATA_DIR: dataDirectory },
    stdio: 'pipe',
  });
  let diagnostics = '';
  child.stderr.on('data', (data) => {
    diagnostics += data;
  });
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) throw new Error(`API exited: ${diagnostics}`);
    try {
      if ((await fetch(`${baseUrl}/api/health`)).ok) return;
    } catch {}
    await setTimeout(100);
  }
  throw new Error(`API startup timed out: ${diagnostics}`);
});

after(async () => {
  if (child && child.exitCode === null) {
    child.kill('SIGTERM');
    await new Promise((resolve) => child.once('exit', resolve));
  }
  if (dataDirectory) await rm(dataDirectory, { recursive: true, force: true });
});

function submit(body, key = randomUUID()) {
  return fetch(`${baseUrl}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify(body),
  });
}

test('API exposes health and the supplied brand explorations', async () => {
  assert.equal(
    (await (await fetch(`${baseUrl}/api/health`)).json()).status,
    'ok',
  );
  const projects = await (await fetch(`${baseUrl}/api/projects`)).json();
  assert.equal(projects.length, 4);
  assert.ok(projects.every((project) => project.title.ar && project.title.en));
});

test('invalid input, spam, and missing consent are rejected without a database write', async () => {
  for (const body of [
    { ...validEnquiry, email: 'invalid' },
    { ...validEnquiry, name: ' ' },
    { ...validEnquiry, service: 'unknown' },
    { ...validEnquiry, website: 'spam.example' },
    { ...validEnquiry, message: 'short' },
    { ...validEnquiry, consent: false },
  ])
    assert.equal((await submit(body)).status, 400);
});

test('enquiries are persisted and retries create one record', async () => {
  const key = randomUUID();
  const first = await submit(validEnquiry, key);
  assert.equal(first.status, 201);
  const receipt = await first.json();
  assert.match(receipt.reference, /^UNQ-[A-F0-9]{8}$/);
  const retry = await submit(validEnquiry, key);
  assert.equal(retry.status, 201);
  assert.deepEqual(await retry.json(), receipt);
  assert.equal(
    (
      await submit(
        {
          ...validEnquiry,
          message: 'Changed content with the same submission key.',
        },
        key,
      )
    ).status,
    409,
  );
  const database = new DatabaseSync(join(dataDirectory, 'unique.sqlite'), {
    readOnly: true,
  });
  const row = database
    .prepare('SELECT name, email, consent_at FROM enquiries WHERE id = ?')
    .get(key);
  assert.equal(row.name, validEnquiry.name);
  assert.equal(row.email, validEnquiry.email);
  assert.ok(row.consent_at);
  assert.equal(
    database.prepare('SELECT COUNT(*) AS total FROM enquiries').get().total,
    1,
  );
  database.close();
});

test('oversized payloads and invalid submission keys are rejected', async () => {
  assert.equal((await submit(validEnquiry, 'invalid-key')).status, 400);
  assert.equal(
    (await submit({ ...validEnquiry, message: 'a'.repeat(20000) })).status,
    413,
  );
});

test('repeated new submissions are rate limited', async () => {
  for (let i = 0; i < 4; i++)
    assert.equal((await submit(validEnquiry)).status, 201);
  assert.equal((await submit(validEnquiry)).status, 429);
});
