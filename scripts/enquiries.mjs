import { DatabaseSync } from 'node:sqlite';
import { resolve } from 'node:path';
import { existsSync } from 'node:fs';

const file = resolve(process.env.DATA_DIR || 'data', 'unique.sqlite');
if (!existsSync(file)) {
  console.log('No enquiries have been received yet.');
} else {
  const database = new DatabaseSync(file, { readOnly: true });
  const enquiries = database
    .prepare(
      'SELECT reference, name, email, company, service, message, created_at FROM enquiries ORDER BY created_at DESC',
    )
    .all();
  console.log(JSON.stringify(enquiries, null, 2));
  database.close();
}
