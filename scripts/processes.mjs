import { spawn, spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

export function runServices(mode) {
  if (mode === 'development') {
    const result = spawnSync(
      process.execPath,
      [
        resolve('node_modules/typescript/bin/tsc'),
        '-p',
        'server/tsconfig.json',
      ],
      { stdio: 'inherit' },
    );
    if (result.status !== 0) {
      process.exitCode = result.status || 1;
      return;
    }
  }
  const tasks =
    mode === 'development'
      ? [
          [
            resolve('node_modules/next/dist/bin/next'),
            'dev',
            '--hostname',
            '0.0.0.0',
            '--port',
            '3100',
          ],
          ['--watch', 'dist/server/main.js'],
          [
            resolve('node_modules/typescript/bin/tsc'),
            '-p',
            'server/tsconfig.json',
            '--watch',
            '--preserveWatchOutput',
          ],
        ]
      : [
          [
            resolve('node_modules/next/dist/bin/next'),
            'start',
            '--hostname',
            '0.0.0.0',
            '--port',
            '3100',
          ],
          ['dist/server/main.js'],
        ];
  const children = tasks.map((args) =>
    spawn(process.execPath, args, {
      stdio: 'inherit',
      env: process.env,
      detached: process.platform !== 'win32',
    }),
  );
  let stopping = false;
  function stop(code = 0) {
    if (stopping) return;
    stopping = true;
    for (const child of children) {
      try {
        if (process.platform !== 'win32' && child.pid)
          process.kill(-child.pid, 'SIGTERM');
        else child.kill('SIGTERM');
      } catch (error) {
        if (error.code !== 'ESRCH') console.error(error.message);
      }
    }
    process.exitCode = code;
  }
  for (const child of children) {
    child.on('error', (error) => {
      console.error(error.message);
      stop(1);
    });
    child.on('exit', (code) => stop(code || 0));
  }
  process.once('SIGINT', () => stop());
  process.once('SIGTERM', () => stop());
}
