import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const env = { ...process.env };
for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const cliEntry = fileURLToPath(new URL('../node_modules/appwrite-cli/dist/cli.cjs', import.meta.url));
function run(args, allowFail = false, label = '') {
  try {
    execFileSync(process.execPath, [cliEntry, ...args], { stdio: 'pipe', env, encoding: 'utf8' });
    console.log('ok:', label || args.join(' ').slice(0, 80));
    return true;
  } catch (e) {
    console.log('FAIL:', label || args.join(' ').slice(0, 80), String(e.stdout || e.stderr || e.message).replace(/\s+/g, ' ').slice(0, 260));
    if (!allowFail) process.exitCode = 1;
    return false;
  }
}
const DB = 'ustedev_db';

// --- columns/indexes on existing tables (idempotent-ish; failures logged) ---
run(['tables-db', 'create-boolean-column', '--database-id', DB, '--table-id', 'users', '--key', 'phone_verified', '--required', 'false', '--xdefault', 'false'], true, 'users.phone_verified');
run(['tables-db', 'create-integer-column', '--database-id', DB, '--table-id', 'comments', '--key', 'score', '--required', 'false', '--xdefault', '0'], true, 'comments.score');
run(['tables-db', 'create-index', '--database-id', DB, '--table-id', 'users', '--key', 'phone_unique', '--type', 'unique', '--columns', 'phone'], true, 'users.phone_unique');
run(['tables-db', 'create-index', '--database-id', DB, '--table-id', 'users', '--key', 'student_id_unique', '--type', 'unique', '--columns', 'student_id'], true, 'users.student_id_unique');
run(['tables-db', 'update-enum-column', '--database-id', DB, '--table-id', 'votes', '--key', 'target_type', '--elements', 'post', 'secret', 'comment', '--required', 'false', '--xdefault', 'post'], true, 'votes.target_type += comment');

// --- new tables: shell first, then per-column commands ---
const S = (key, size, required = false, def = null) => ({ key, type: 'string', size, required, def });
const E = (key, elements, required = false, def = null) => ({ key, type: 'enum', elements, required, def });
const I = (key, def = 0) => ({ key, type: 'integer', required: false, def });
const B = (key, def = false) => ({ key, type: 'boolean', required: false, def });

const TABLES = {
  attachments: {
    columns: [S('file_id', 64, true), S('target_id', 64, false, ''), E('target_type', ['post', 'secret']), S('name', 256, true), S('mime', 128, true), I('size', 0), E('kind', ['image', 'file'], true), S('uploader_id', 64, true)],
    indexes: [['target_idx', 'key', ['target_type', 'target_id']], ['uploader_idx', 'key', ['uploader_id']]],
  },
  notifications: {
    columns: [S('recipient_id', 64, true), S('actor_id', 64, false, ''), E('type', ['reply', 'mention', 'collab_request', 'milestone', 'secret_reply', 'follow'], true), S('target_type', 64, false, ''), S('target_id', 64, false, ''), S('preview', 500, false, ''), B('is_read')],
    indexes: [['recipient_idx', 'key', ['recipient_id']], ['unread_idx', 'key', ['recipient_id', 'is_read']]],
  },
  otp_codes: {
    columns: [S('user_id', 64, true), S('phone', 32, true), E('purpose', ['verify_phone', 'reset_password'], true), S('code_hash', 128, true), S('expires_at', 64, true), I('attempts', 0), B('consumed')],
    indexes: [['user_purpose_idx', 'key', ['user_id', 'purpose']]],
  },
  rate_limits: {
    columns: [S('rkey', 256, true), S('window_start', 64, true), I('hits', 0)],
    indexes: [['rkey_unique', 'unique', ['rkey']]],
  },
};

function addColumn(table, col) {
  const base = ['tables-db'];
  if (col.type === 'string') {
    base.push('create-string-column', '--database-id', DB, '--table-id', table, '--key', col.key, '--size', String(col.size), '--required', String(col.required));
    if (col.def !== null) base.push('--xdefault', String(col.def));
  } else if (col.type === 'integer') {
    base.push('create-integer-column', '--database-id', DB, '--table-id', table, '--key', col.key, '--required', 'false', '--xdefault', String(col.def ?? 0));
  } else if (col.type === 'boolean') {
    base.push('create-boolean-column', '--database-id', DB, '--table-id', table, '--key', col.key, '--required', 'false', '--xdefault', String(col.def ?? false));
  } else if (col.type === 'enum') {
    base.push('create-enum-column', '--database-id', DB, '--table-id', table, '--key', col.key, '--elements', ...col.elements, '--required', String(col.required));
    if (col.def !== null) base.push('--xdefault', String(col.def));
    else if (!col.required) base.push('--xdefault', col.elements[0]);
  }
  return run(base, true, `${table}.${col.key}`);
}

for (const [id, def] of Object.entries(TABLES)) {
  run(['tables-db', 'delete-table', '--database-id', DB, '--table-id', id], true, `delete ${id} (if exists)`);
  const created = run(['tables-db', 'create-table', '--database-id', DB, '--table-id', id, '--name', id], true, `create shell ${id}`);
  if (!created) continue;
  for (const col of def.columns) addColumn(id, col);
  for (const [key, type, cols] of def.indexes) {
    run(['tables-db', 'create-index', '--database-id', DB, '--table-id', id, '--key', key, '--type', type, '--columns', ...cols], true, `${id}.${key}`);
  }
}

run(['pull', 'table'], true, 'pull table config');
run(['pull', 'bucket'], true, 'pull bucket config');
console.log('setup-redesign done');
