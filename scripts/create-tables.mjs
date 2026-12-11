import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const env = { ...process.env };
for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const cliEntry = fileURLToPath(new URL('../node_modules/appwrite-cli/dist/cli.cjs', import.meta.url));
function run(args, allowFail = false) {
  try {
    execFileSync(process.execPath, [cliEntry, ...args], { stdio: 'inherit', env });
  } catch (e) {
    if (!allowFail) throw e;
    console.log('ignored failure:', args[0], args[1]);
  }
}

const S = (key, size, required = false, def = null, array = false) =>
  ({ key, type: 'string', size, required, array, default: def });
const E = (key, elements, required = false, def = null) =>
  ({ key, type: 'enum', elements, required, array: false, default: def });
const I = (key, def = 0) => ({ key, type: 'integer', required: false, array: false, default: def });
const B = (key, def = false) => ({ key, type: 'boolean', required: false, array: false, default: def });
const T = (key, required = false, def = null) => ({ key, type: 'text', required, array: false, default: def });
const U = (key, attributes) => ({ key, type: 'unique', attributes, orders: attributes.map(() => 'ASC') });
const K = (key, attributes, orders) => ({ key, type: 'key', attributes, orders: orders ?? attributes.map(() => 'ASC') });

const TABLES = {
  users: {
    columns: [
      S('username', 64, true), S('username_lower', 64, true), S('student_id', 32, true),
      S('avatar_url', 512, false, ''), S('avatar_file_id', 64, false, ''), S('bio', 500, false, ''),
      S('skills', 64, false, null, true),
      E('role', ['user', 'admin'], false, 'user'),
      B('is_open_to_collab'), I('follower_count'), I('post_count'),
    ],
    indexes: [U('username_lower_unique', ['username_lower'])],
  },
  communities: {
    columns: [S('name', 128, true), S('slug', 64, true), S('description', 500, false, ''), I('member_count')],
    indexes: [U('slug_unique', ['slug'])],
  },
  community_members: {
    columns: [S('user_id', 64, true), S('community_id', 64, true)],
    indexes: [U('member_unique', ['user_id', 'community_id']), K('community_idx', ['community_id'])],
  },
  follows: {
    columns: [S('follower_id', 64, true), S('followee_id', 64, true)],
    indexes: [U('follow_unique', ['follower_id', 'followee_id']), K('followee_idx', ['followee_id'])],
  },
  posts: {
    columns: [
      S('author_id', 64, true), S('community_id', 64, false, ''),
      E('type', ['project', 'discussion'], true),
      S('title', 256, true), T('body', false, ''),
      S('tech_stack', 64, false, null, true),
      S('repo_url', 512, false, ''), S('live_url', 512, false, ''), S('looking_for', 256, false, ''),
      E('collab_intent', ['none', 'seeking_teammates', 'seeking_team'], false, 'none'),
      B('is_open_to_collab'), I('upvotes'), I('comment_count'),
      E('status', ['shipped', 'in_progress', 'abandoned']),
      B('is_removed'),
    ],
    indexes: [
      K('type_idx', ['type']), K('community_idx', ['community_id']), K('status_idx', ['status']),
      K('collab_idx', ['is_open_to_collab']), K('intent_idx', ['collab_intent']),
      K('author_idx', ['author_id']), K('score_idx', ['upvotes'], ['DESC']),
    ],
  },
  secrets: {
    columns: [S('author_id', 64, true), T('body', true), I('upvotes'), I('comment_count'), B('is_removed')],
    indexes: [K('score_idx', ['upvotes'], ['DESC'])],
  },
  comments: {
    columns: [
      S('target_id', 64, true), E('target_type', ['post', 'secret'], true),
      S('author_id', 64, false, ''), T('body', true), B('is_anonymous'),
      S('parent_id', 64, false, ''), B('is_removed'),
    ],
    indexes: [K('target_idx', ['target_type', 'target_id'])],
  },
  votes: {
    columns: [
      S('voter_id', 64, true), S('target_id', 64, true),
      E('target_type', ['post', 'secret'], true), I('value', null),
    ],
    indexes: [U('vote_unique', ['voter_id', 'target_id', 'target_type'])],
  },
  reports: {
    columns: [
      S('reporter_id', 64, true), S('target_id', 64, true),
      E('target_type', ['post', 'secret', 'comment'], true),
      S('reason', 128, true), S('note', 1000, false, ''),
      E('status', ['pending', 'resolved', 'dismissed'], false, 'pending'),
      S('action', 64, false, ''), S('moderator_note', 1000, false, ''), S('reviewed_by', 64, false, ''),
    ],
    indexes: [K('status_idx', ['status'])],
  },
  bans: {
    columns: [S('user_id', 64, true), S('reason', 1000, false, ''), S('banned_by', 64, true), B('is_active', true)],
    indexes: [K('user_idx', ['user_id', 'is_active'])],
  },
};

for (const id of Object.keys(TABLES)) {
  run(['tablesdb', 'delete-table', '--database-id', 'ustedev_db', '--table-id', id], true);
}
for (const [id, def] of Object.entries(TABLES)) {
  const args = ['tablesdb', 'create-table', '--database-id', 'ustedev_db', '--table-id', id, '--name', id];
  for (const c of def.columns) args.push('--columns', JSON.stringify(c));
  for (const ix of def.indexes) args.push('--indexes', JSON.stringify(ix));
  args.push('--json');
  console.log('creating', id);
  run(args);
}
run(['pull', 'table']);
console.log('done');
