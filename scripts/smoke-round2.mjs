import { Client, TablesDB, Users, Query } from 'node-appwrite';
import { readFileSync } from 'node:fs';
const env = {};
for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const BASE = 'http://localhost:3100';
const tablesDB = new TablesDB(new Client().setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT).setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID).setKey(env.APPWRITE_API_KEY));
const usersSvc = new Users(new Client().setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT).setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID).setKey(env.APPWRITE_API_KEY));
const DB = 'ustedev_db';
const stamp = Date.now().toString().slice(-6);
const u1 = { username: 'au1' + stamp, student_id: '6500' + stamp.padStart(6, '0'), password: 'Test123!' };
const u2 = { username: 'au2' + stamp, student_id: '6600' + stamp.padStart(6, '0'), password: 'Test123!' };
const ids = { users: [], posts: [], secrets: [], comments: [] };
function jar() { return { v: '' }; }
function check(name, cond, extra = '') { console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`); if (!cond) process.exitCode = 1; }
async function api(c, path, { method = 'GET', body } = {}) {
  const res = await fetch(BASE + path, { method, headers: { 'content-type': 'application/json', ...(c.v ? { cookie: c.v } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const sc = res.headers.get('set-cookie');
  if (sc) c.v = sc.split(';')[0];
  return { status: res.status, data: await res.json().catch(() => ({})) };
}
async function page(path, c) {
  const res = await fetch(BASE + path, { headers: c?.v ? { cookie: c.v } : {} });
  return { status: res.status, html: (await res.text()).replace(/<!-- -->/g, "").replace(/\\"/g, '"') };
}
const c1 = jar(), c2 = jar();
try {
  let r = await api(c1, '/api/auth/signup', { method: 'POST', body: u1 });
  check('signup author', r.status === 200, `status ${r.status}`);
  ids.users.push(r.data.user?.$id);
  r = await api(c2, '/api/auth/signup', { method: 'POST', body: u2 });
  check('signup viewer', r.status === 200, `status ${r.status}`);
  ids.users.push(r.data.user?.$id);

  r = await api(c1, '/api/posts', { method: 'POST', body: { type: 'discussion', title: `round2 post ${stamp}`, body: 'body here', community_slug: 'webdev', tech_stack: [], repo_url: '', live_url: '', link_url: '', looking_for: '', collab_intent: 'none', is_open_to_collab: false, status: null, attachment_ids: [] } });
  const postId = r.data.id; ids.posts.push(postId);
  check('post created', r.status === 200);

  r = await api(c2, '/api/comments', { method: 'POST', body: { target_id: postId, target_type: 'post', body: 'parent comment text', parent_id: '' } });
  const parentId = r.data.id; ids.comments.push(parentId);
  r = await api(c1, '/api/comments', { method: 'POST', body: { target_id: postId, target_type: 'post', body: 'linked middle comment', parent_id: parentId } });
  const linkedId = r.data.id; ids.comments.push(linkedId);
  r = await api(c2, '/api/comments', { method: 'POST', body: { target_id: postId, target_type: 'post', body: 'deep reply text', parent_id: linkedId } });
  const deepId = r.data.id; ids.comments.push(deepId);
  check('comment chain created', !!parentId && !!linkedId && !!deepId);

  // Comment page (signed out)
  let p = await page(`/post/${postId}/comment/${linkedId}`);
  check('comment page 200 + context card + notice', p.status === 200 && p.html.includes(`round2 post ${stamp}`) && p.html.includes('viewing one comment'));
  check('comment page shows linked comment without ancestors by default', p.html.includes('linked middle comment') && !p.html.includes('parent comment text'));
  check('comment page title metadata', p.html.includes(`Comment by @${u1.username}`));
  p = await page(`/post/${postId}/comment/${linkedId}?ancestors=1`);
  check('ancestors load parent comment', p.html.includes('parent comment text'));
  p = await page(`/post/${postId}/comment/${linkedId}?reply=1`);
  check('descendant reply visible on comment page', p.html.includes('deep reply text'));
  p = await page(`/post/${postId}/comment/doesnotexist99`);
  check('missing comment 404 page', p.html.includes('never made it to main'));

  // Views: dedupe per viewer, author excluded
  r = await api(c2, `/api/posts/${postId}/view`, { method: 'POST', body: {} });
  check('first view counted', r.data.counted === true, JSON.stringify(r.data));
  r = await api(c2, `/api/posts/${postId}/view`, { method: 'POST', body: {} });
  check('second view deduped', r.data.counted === false);
  r = await api(c1, `/api/posts/${postId}/view`, { method: 'POST', body: {} });
  check('author self-view not counted', r.data.counted === false);

  // Post insights card: author sees it, other user does not
  p = await page(`/post/${postId}`, c1);
  check('author sees Post insights card with views', p.html.includes('Post insights') && p.html.includes('views'));
  check('duplicate comments heading gone (count text <=2)', (p.html.match(/3 comments/g) || []).length <= 2, `occurrences=${(p.html.match(/3 comments/g) || []).length}`);
  p = await page(`/post/${postId}`, c2);
  check('non-author does NOT see Post insights', !p.html.includes('Post insights'));

  // Profile comments tab: includes u2 post comment, excludes secret comments
  r = await api(c1, '/api/secrets', { method: 'POST', body: { body: 'a secret', attachment_ids: [] } });
  const secretId = r.data.id; ids.secrets.push(secretId);
  r = await api(c2, '/api/comments', { method: 'POST', body: { target_id: secretId, target_type: 'secret', body: 'SECRET COMMENT MARKER', parent_id: '' } });
  ids.comments.push(r.data.id);
  check('secret comment created', r.status === 200);
  p = await page(`/u/${u2.username}?tab=comments`, c2);
  check('profile comments lists post comment', p.html.includes('parent comment text'));
  check('profile comments NEVER shows secret comments', !p.html.includes('SECRET COMMENT MARKER'));

  // Insights tab: owner sees chart+table, others see posts tab instead
  await api(c2, `/api/posts/${postId}/view`, { method: 'POST', body: {} }); // deduped, still 1 view
  p = await page(`/u/${u1.username}?tab=insights`, c1);
  check('owner insights tab shows views chart + post row', p.html.includes('Views per day') && p.html.includes(`round2 post ${stamp}`));
  p = await page(`/u/${u1.username}?tab=insights`, c2);
  check('non-owner insights tab hidden (falls back to posts)', !p.html.includes('Views per day'));
  p = await page(`/u/${u2.username}?tab=insights`, c2);
  check('new user insights empty state (no zero chart)', !p.html.includes('Views per day'));

  // Comment delete: other user 403, author ok -> comment page shows [deleted]
  r = await api(c2, `/api/comments/${linkedId}`, { method: 'DELETE' });
  check('other user cannot delete comment (403)', r.status === 403, `status ${r.status}`);
  r = await api(c1, `/api/comments/${linkedId}`, { method: 'DELETE' });
  check('author deletes own comment', r.status === 200);
  p = await page(`/post/${postId}/comment/${linkedId}`);
  check('deleted linked comment shows [deleted]', p.html.includes('[deleted]'));
} finally {
  try {
    for (const id of ids.comments) await tablesDB.deleteRow({ databaseId: DB, tableId: 'comments', rowId: id }).catch(() => {});
    for (const id of ids.posts) {
      await tablesDB.deleteRow({ databaseId: DB, tableId: 'post_views_daily', rowId: id }).catch(() => {});
      const daily = await tablesDB.listRows({ databaseId: DB, tableId: 'post_views_daily', queries: [Query.equal('post_id', id), Query.limit(50)] }).catch(() => ({ rows: [] }));
      for (const d of daily.rows) await tablesDB.deleteRow({ databaseId: DB, tableId: 'post_views_daily', rowId: d.$id }).catch(() => {});
      const views = await tablesDB.listRows({ databaseId: DB, tableId: 'post_views', queries: [Query.equal('post_id', id), Query.limit(50)] }).catch(() => ({ rows: [] }));
      for (const v of views.rows) await tablesDB.deleteRow({ databaseId: DB, tableId: 'post_views', rowId: v.$id }).catch(() => {});
      await tablesDB.deleteRow({ databaseId: DB, tableId: 'posts', rowId: id }).catch(() => {});
    }
    for (const id of ids.secrets) await tablesDB.deleteRow({ databaseId: DB, tableId: 'secrets', rowId: id }).catch(() => {});
    for (const uid of ids.users.filter(Boolean)) {
      const ns = await tablesDB.listRows({ databaseId: DB, tableId: 'notifications', queries: [Query.equal('recipient_id', uid), Query.limit(100)] }).catch(() => ({ rows: [] }));
      for (const n of ns.rows) await tablesDB.deleteRow({ databaseId: DB, tableId: 'notifications', rowId: n.$id }).catch(() => {});
      await tablesDB.deleteRow({ databaseId: DB, tableId: 'users', rowId: uid }).catch(() => {});
      await usersSvc.delete({ userId: uid }).catch(() => {});
    }
    console.log('cleanup done');
  } catch (e) { console.log('cleanup error', e.message); }
}
