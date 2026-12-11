import { Client, TablesDB, Query, ID } from 'node-appwrite';
import { readFileSync } from 'node:fs';

const env = {};
for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const tablesDB = new TablesDB(new Client()
  .setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(env.APPWRITE_API_KEY));
const DB = 'ustedev_db';

async function findOne(table, queries) {
  const r = await tablesDB.listRows({ databaseId: DB, tableId: table, queries });
  return r.rows[0] ?? null;
}
async function create(table, data, rowId) {
  return tablesDB.createRow({ databaseId: DB, tableId: table, rowId: rowId ?? ID.unique(), data });
}

const COMMUNITIES = [
  { slug: 'webdev', name: 'Web Development', description: 'frontends, backends, and everything shipped in between.' },
  { slug: 'ai-ml', name: 'AI & Machine Learning', description: 'models, local inference, and experiments that actually run.' },
  { slug: 'hackathon-teams', name: 'Hackathon Teams', description: 'find teammates before the weekend, not during it.' },
  { slug: 'mobile-dev', name: 'Mobile Development', description: 'android, ios, and cross-platform builds.' },
  { slug: 'game-dev', name: 'Game Development', description: 'engines, mechanics, and jam entries.' },
];
const communityIds = {};
for (const c of COMMUNITIES) {
  let row = await findOne('communities', [Query.equal('slug', c.slug), Query.limit(1)]);
  if (!row) row = await create('communities', { ...c, member_count: 0 });
  communityIds[c.slug] = row.$id;
  console.log('community', c.slug, row.$id);
}

const USERS = [
  { username: 'kwame', student_id: '5100000001', bio: 'final-year cs. builds for campus first.', skills: ['typescript', 'react', 'next.js'], is_open_to_collab: true },
  { username: 'ama', student_id: '5100000002', bio: 'mobile dev. react native mostly.', skills: ['react native', 'kotlin'], is_open_to_collab: true },
  { username: 'kojo', student_id: '5100000003', bio: 'game dev and graphics programming.', skills: ['godot', 'gdscript', 'blender'], is_open_to_collab: false },
];
const userIds = {};
for (const u of USERS) {
  let row = await findOne('users', [Query.equal('username_lower', u.username), Query.limit(1)]);
  if (!row) {
    row = await create('users', {
      username: u.username, username_lower: u.username, student_id: u.student_id,
      avatar_url: '', avatar_file_id: '', bio: u.bio, skills: u.skills,
      role: 'user', is_open_to_collab: u.is_open_to_collab, follower_count: 0, post_count: 0,
    }, 'seed' + u.username);
  }
  userIds[u.username] = row.$id;
  console.log('user', u.username, row.$id);
}

const POSTS = [
  {
    title: 'campus shuttle live tracker — next.js + realtime, need mobile help',
    body: 'next.js + supabase realtime, need mobile help. the web view works for the main routes. buses report every 10s and the map updates without polling. now i need someone who can package this for android without it feeling like a webview taped to a phone.',
    type: 'project', author: 'kwame', community: 'webdev', tech_stack: ['next.js', 'supabase', 'tailwind'],
    repo_url: 'https://github.com/example/campus-shuttle-tracker', live_url: '',
    looking_for: 'React Native, iOS', collab_intent: 'seeking_teammates', is_open_to_collab: true, status: 'in_progress',
  },
  {
    title: 'past questions search — shipped for one faculty, works well enough',
    body: 'indexed three years of past questions by course code and topic. search is boring on purpose: exact course code first, then fuzzy. zero backend cost because it is just static json.',
    type: 'project', author: 'ama', community: 'webdev', tech_stack: ['next.js', 'typescript'],
    repo_url: 'https://github.com/example/past-questions-search', live_url: '',
    looking_for: '', collab_intent: 'none', is_open_to_collab: false, status: 'shipped',
  },
  {
    title: 'anyone else\u2019s next build suddenly 40% slower after the update?',
    body: 'my dev server rebuilds crawl since the last update. cache cleared, node_modules nuked, same machine. is this a known regression or is my laptop quietly dying?',
    type: 'discussion', author: 'kojo', community: 'webdev', tech_stack: [],
    repo_url: '', live_url: '', looking_for: '', collab_intent: 'none', is_open_to_collab: false, status: null,
  },
  {
    title: 'looking to join a hackathon team — fintech track',
    body: 'two hackathons done, comfortable with react and node, can own the frontend end to end. looking for a team with an idea already scoped.',
    type: 'discussion', author: 'ama', community: 'hackathon-teams', tech_stack: ['react', 'node'],
    repo_url: '', live_url: '', looking_for: 'a fintech team', collab_intent: 'seeking_team', is_open_to_collab: false, status: null,
  },
];
const postIds = {};
for (const p of POSTS) {
  let row = await findOne('posts', [Query.equal('title', p.title), Query.limit(1)]);
  if (!row) {
    row = await create('posts', {
      author_id: userIds[p.author], community_id: communityIds[p.community], type: p.type,
      title: p.title, body: p.body, tech_stack: p.tech_stack, repo_url: p.repo_url, live_url: p.live_url,
      looking_for: p.looking_for, collab_intent: p.collab_intent, is_open_to_collab: p.is_open_to_collab,
      upvotes: 0, comment_count: 0, status: p.status, is_removed: false,
    });
  }
  postIds[p.title] = row.$id;
  console.log('post', row.$id, p.title.slice(0, 40));
}

const SECRET = 'sometimes i feel like everyone here shipped something except me. reading the project feed helps and also does not help.';
let secret = await findOne('secrets', [Query.search('body', 'everyone here shipped'), Query.limit(1)]).catch(() => null);
if (!secret) {
  const all = await tablesDB.listRows({ databaseId: DB, tableId: 'secrets', queries: [Query.limit(5)] });
  secret = all.rows.find((s) => s.body === SECRET) ?? null;
}
if (!secret) {
  secret = await create('secrets', { author_id: userIds.kwame, body: SECRET, upvotes: 0, comment_count: 0, is_removed: false });
}
console.log('secret', secret.$id);

const COMMENTS = [
  { postTitle: POSTS[0].title, author: 'ama', body: 'can help with the android packaging. react native wrapper around your realtime client is the fastest path here.' },
  { postTitle: POSTS[2].title, author: 'kwame', body: 'same here. pinned the previous version and the crawl went away, so it is the update, not your laptop.' },
];
for (const c of COMMENTS) {
  const existing = await findOne('comments', [Query.equal('target_id', postIds[c.postTitle]), Query.equal('body', c.body), Query.limit(1)]);
  if (!existing) {
    await create('comments', {
      target_id: postIds[c.postTitle], target_type: 'post', author_id: userIds[c.author],
      body: c.body, is_anonymous: false, parent_id: '', is_removed: false,
    });
    await tablesDB.incrementRowColumn({ databaseId: DB, tableId: 'posts', rowId: postIds[c.postTitle], column: 'comment_count', value: 1 });
  }
  console.log('comment on', c.postTitle.slice(0, 30));
}
console.log('seed done — demo users (kwame/ama/kojo) are seed profiles without login accounts');
