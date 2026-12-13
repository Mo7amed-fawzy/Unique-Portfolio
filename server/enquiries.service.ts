import { ConflictException, HttpException, Injectable } from '@nestjs/common';
import type { OnModuleDestroy } from '@nestjs/common';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import type { Enquiry } from './enquiry.js';

@Injectable()
export class EnquiriesService implements OnModuleDestroy {
  private readonly database: DatabaseSync;
  private readonly attempts = new Map<
    string,
    { count: number; resetAt: number }
  >();

  constructor() {
    const directory = resolve(process.env.DATA_DIR || 'data');
    mkdirSync(directory, { recursive: true, mode: 0o700 });
    this.database = new DatabaseSync(resolve(directory, 'unique.sqlite'));
    this.database.exec('PRAGMA journal_mode = WAL');
    this.database.exec(
      'CREATE TABLE IF NOT EXISTS enquiries (id TEXT PRIMARY KEY, fingerprint TEXT NOT NULL, reference TEXT UNIQUE NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, company TEXT NOT NULL, service TEXT NOT NULL, message TEXT NOT NULL, consent_at TEXT NOT NULL, created_at TEXT NOT NULL)',
    );
  }

  save(id: string, enquiry: Enquiry, ip: string): { reference: string } {
    const fingerprint = createHash('sha256')
      .update(JSON.stringify(enquiry))
      .digest('hex');
    const previous = this.database
      .prepare('SELECT reference, fingerprint FROM enquiries WHERE id = ?')
      .get(id);
    if (previous) {
      if (previous.fingerprint !== fingerprint)
        throw new ConflictException(
          'This submission key has already been used.',
        );
      return { reference: String(previous.reference) };
    }
    this.limitRequests(ip);
    const reference = `UNQ-${id.slice(0, 8).toUpperCase()}`;
    const createdAt = new Date().toISOString();
    this.database
      .prepare(
        'INSERT INTO enquiries (id, fingerprint, reference, name, email, company, service, message, consent_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      )
      .run(
        id,
        fingerprint,
        reference,
        enquiry.name,
        enquiry.email,
        enquiry.company,
        enquiry.service,
        enquiry.message,
        createdAt,
        createdAt,
      );
    return { reference };
  }

  private limitRequests(ip: string) {
    const now = Date.now();
    for (const [key, value] of this.attempts)
      if (value.resetAt <= now) this.attempts.delete(key);
    const attempt = this.attempts.get(ip);
    if (attempt && attempt.count >= 5)
      throw new HttpException(
        'Please wait before sending another enquiry.',
        429,
      );
    if (attempt) attempt.count += 1;
    else {
      if (this.attempts.size >= 10000)
        throw new HttpException('Please try again shortly.', 503);
      this.attempts.set(ip, { count: 1, resetAt: now + 900000 });
    }
  }

  onModuleDestroy() {
    this.database.close();
  }
}
