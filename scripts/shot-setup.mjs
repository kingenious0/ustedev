import { Client, TablesDB, Users, Query } from 'node-appwrite';
import { readFileSync } from 'node:fs';
const env = {};
for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const BASE = 'http://localhost:3100';
const client = () => new Client().setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT).setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID).setKey(env.APPWRITE_API_KEY);
const tablesDB = new TablesDB(client());
const usersSvc = new Users(client());
const DB = 'ustedev_db';

async function api(c, path, { method = 'GET', body } = {}) {
  const res = await fetch(BASE + path, { method, headers: { 'content-type': 'application/json', ...(c.v ? { cookie: c.v } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const sc = res.headers.get('set-cookie');
  if (sc) c.v = sc.split(';')[0];
  return { status: res.status, data: await res.json().catch(() => ({})) };
}

const author = { username: 'shotpilot', student_id: '6700000001', password: 'Shot1234!' };
const fan = { username: 'shotfan', student_id: '6700000002', password: 'Shot1234!' };

// Clear signup rate-limit rows for this IP window so signups go through
try {
  const rl = await tablesDB.listRows({ databaseId: DB, tableId: 'rate_limits', queries: [Query.search('rkey', 'signup:'), Query.limit(100)] });
  for (const row of rl.rows) await tablesDB.deleteRow({ databaseId: DB, tableId: 'rate_limits', rowId: row.$id }).catch(() => {});
  console.log('cleared', rl.rows.length, 'signup rate-limit rows');
} catch (e) { console.log('rate-limit clear skipped:', e.message); }

const ca = { v: '' }, cf = { v: '' };
let r = await api(ca, '/api/auth/signup', { method: 'POST', body: author });
console.log('author signup:', r.status, r.data.user?.$id ?? JSON.stringify(r.data).slice(0, 200));
if (r.status === 409 || (r.data?.error || '').includes('exist')) {
  r = await api(ca, '/api/auth/login', { method: 'POST', body: { username: author.username, password: author.password } });
  console.log('author login:', r.status);
}
const authorId = r.data.user?.$id;
r = await api(cf, '/api/auth/signup', { method: 'POST', body: fan });
console.log('fan signup:', r.status, r.data.user?.$id ?? JSON.stringify(r.data).slice(0, 200));
if (r.status === 409 || (r.data?.error || '').includes('exist')) {
  r = await api(cf, '/api/auth/login', { method: 'POST', body: { username: fan.username, password: fan.password } });
  console.log('fan login:', r.status);
}

// Post by author
r = await api(ca, '/api/posts', { method: 'POST', body: {
  type: 'discussion',
  title: 'How we shipped the collab board in a weekend',
  body: 'We paired three first-years with a final-year designer and cut the scope twice. Here is what actually made it into v1 and what we cut, plus the Appwrite query patterns that saved us.',
  community_slug: 'webdev',
  tech_stack: ['Next.js', 'Appwrite'],
  repo_url: '', live_url: '', link_url: '', looking_for: '', collab_intent: 'none',
  is_open_to_collab: true, status: null, attachment_ids: [],
}});
const postId = r.data.id;
console.log('post:', r.status, postId);

// Comments: fan comment + author reply (gives profile Comments tab + comment page content)
r = await api(cf, '/api/comments', { method: 'POST', body: { target_id: postId, target_type: 'post', body: 'This is exactly the breakdown I needed — the scope-cutting part resonates.', parent_id: '' } });
const fanComment = r.data.id;
r = await api(ca, '/api/comments', { method: 'POST', body: { target_id: postId, target_type: 'post', body: 'Glad it helped! We cut the real-time presence feature last — happy to write it up if there is interest.', parent_id: fanComment } });
const authorComment = r.data.id;
console.log('comments:', fanComment, authorComment);

// Fan views the post twice (dedupe -> 1 view) so insights are non-empty
r = await api(cf, `/api/posts/${postId}/view`, { method: 'POST', body: {} });
console.log('view1:', JSON.stringify(r.data));
r = await api(cf, `/api/posts/${postId}/view`, { method: 'POST', body: {} });
console.log('view2:', JSON.stringify(r.data));

console.log(JSON.stringify({ postId, fanComment, authorComment, authorId, authorCookie: ca.v, fanCookie: cf.v.slice(0, 0) }));
