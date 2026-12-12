import { Client, TablesDB, Users, Query, ID } from 'node-appwrite';
import { createHash } from 'node:crypto';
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
const u1 = { username: 'e2e' + stamp, student_id: '5100' + stamp.padStart(6, '0'), phone: '+23324' + stamp.padStart(7, '0'), password: 'Test123!' };
const u2 = { username: 'e2b' + stamp, student_id: '5200' + stamp.padStart(6, '0'), phone: '+23355' + stamp.padStart(7, '0'), password: 'Test123!' };
const ids = { users: [], posts: [], secrets: [], comments: [], attachments: [], files: [] };
let cookie1 = '', cookie2 = '';

function check(name, cond, extra = '') {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
  if (!cond) process.exitCode = 1;
}
async function api(path, cookieRef, { method = 'GET', body, form } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(cookieRef.v ? { cookie: cookieRef.v } : {}) },
    body: form ?? (body ? JSON.stringify(body) : undefined),
    redirect: 'manual',
  });
  const sc = res.headers.get('set-cookie');
  if (sc) cookieRef.v = sc.split(';')[0];
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data, res };
}
async function page(path, cookie = '') {
  const res = await fetch(BASE + path, { headers: cookie ? { cookie } : {} });
  return { status: res.status, html: await res.text() };
}
async function findUser(username) {
  const r = await tablesDB.listRows({ databaseId: DB, tableId: 'users', queries: [Query.equal('username_lower', username), Query.limit(1)] });
  return r.rows[0] ?? null;
}
async function insertOtp(user, purpose, code) {
  const hash = createHash('sha256').update(`${user.phone}:${code}`).digest('hex');
  await tablesDB.createRow({
    databaseId: DB, tableId: 'otp_codes', rowId: ID.unique(),
    data: { user_id: user.$id, phone: user.phone, purpose, code_hash: hash, expires_at: new Date(Date.now() + 600000).toISOString(), attempts: 0, consumed: false },
  });
}
const c1 = { v: '' }, c2 = { v: '' };

try {
  // signup -> needs verification, no session
  let r = await api('/api/auth/signup', c1, { method: 'POST', body: { username: u1.username, student_id: u1.student_id, phone: u1.phone.replace('+233', '0'), password: u1.password } });
  check('signup with local phone format -> needsVerification', r.status === 200 && r.data.needsVerification === true, JSON.stringify(r.data).slice(0, 140));
  const user1 = await findUser(u1.username);
  ids.users.push(user1.$id);
  check('user row has normalized E.164 phone + unverified', user1.phone === u1.phone && user1.phone_verified === false, `${user1.phone} verified=${user1.phone_verified}`);
  let p = await page('/u/' + u1.username);
  check('profile never shows phone', !p.html.includes(u1.phone));

  // login before verify -> 403 needsVerification (after correct password)
  r = await api('/api/auth/login', c1, { method: 'POST', body: { identifier: u1.username, password: u1.password } });
  check('login before phone verification blocked with needsVerification', r.status === 403 && r.data.needsVerification === true, `status ${r.status}`);

  // verify with inserted known OTP
  await insertOtp(user1, 'verify_phone', '123456');
  r = await api('/api/auth/verify', c1, { method: 'POST', body: { username: u1.username, code: '123456', password: u1.password } });
  check('verify phone -> session + user', r.status === 200 && r.data.user?.username === u1.username, JSON.stringify(r.data).slice(0, 120));
  const after = await findUser(u1.username);
  check('phone_verified true in DB', after.phone_verified === true);

  // login by index number (fresh cookie jar)
  const c1b = { v: '' };
  r = await api('/api/auth/login', c1b, { method: 'POST', body: { identifier: u1.student_id, password: u1.password } });
  check('login by index number works', r.status === 200 && r.data.user?.username === u1.username, `status ${r.status} ${JSON.stringify(r.data).slice(0, 100)}`);
  r = await api('/api/auth/login', c1b, { method: 'POST', body: { identifier: u1.student_id, password: 'Wrong123!' } });
  check('wrong password generic error', r.status === 401 && /don't match/.test(r.data.error ?? ''), JSON.stringify(r.data).slice(0, 100));

  // second user for comments/notifications
  r = await api('/api/auth/signup', c2, { method: 'POST', body: { username: u2.username, student_id: u2.student_id, phone: u2.phone, password: u2.password } });
  const user2 = await findUser(u2.username);
  ids.users.push(user2.$id);
  await insertOtp(user2, 'verify_phone', '654321');
  r = await api('/api/auth/verify', c2, { method: 'POST', body: { username: u2.username, code: '654321', password: u2.password } });
  check('second user verified', r.status === 200);

  // post by user1 with attachment (1x1 png with fake EXIF text chunk)
  const pngB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';
  const png = Buffer.from(pngB64, 'base64');
  const withExif = Buffer.concat([png, Buffer.from('SECRETEXIFMARKER')]);
  const form = new FormData();
  form.append('secret', '0');
  form.append('files', new File([png], 'pic.png', { type: 'image/png' }));
  r = await api('/api/attachments', c1, { method: 'POST', form });
  check('attachment upload ok', r.status === 200 && r.data.attachments?.[0]?.kind === 'image', JSON.stringify(r.data).slice(0, 140));
  const attId = r.data.attachments[0].id;
  ids.attachments.push(attId);
  ids.files.push(r.data.attachments[0].file_id);
  r = await api('/api/posts', c1, { method: 'POST', body: { type: 'project', title: `e2e attach ${stamp}`, body: 'with image', community_slug: 'webdev', tech_stack: ['typescript'], repo_url: 'https://github.com/example/x', live_url: '', link_url: '', looking_for: 'a tester', collab_intent: 'seeking_teammates', is_open_to_collab: true, status: 'shipped', attachment_ids: [attId] } });
  check('post with attachment created', r.status === 200 && !!r.data.id, JSON.stringify(r.data).slice(0, 120));
  const postId = r.data.id;
  ids.posts.push(postId);
  p = await page(`/post/${postId}`, c1.v);
  check('post detail shows attachment image via /api/files', p.html.includes(`/api/files/${ids.files[0]}`));

  // comment vote + notification to user1
  r = await api('/api/comments', c2, { method: 'POST', body: { target_id: postId, target_type: 'post', body: `nice work @${u1.username}`, parent_id: '' } });
  check('comment created', r.status === 200 && !!r.data.id);
  const commentId = r.data.id;
  ids.comments.push(commentId);
  r = await api('/api/votes', c1, { method: 'POST', body: { target_id: commentId, target_type: 'comment', value: 1, allow_downvote: true } });
  check('comment upvote works', r.data.score === 1 && r.data.vote === 1, JSON.stringify(r.data));
  p = await page('/notifications', c1.v);
  check('user1 got reply/mention notification', p.html.includes('replied') || p.html.includes('mentioned'), '');

  // collab request -> notification
  r = await api('/api/collab-request', c2, { method: 'POST', body: { post_id: postId } });
  check('collab request sent', r.status === 200);
  p = await page('/notifications?filter=collab', c1.v);
  check('collab notification listed', p.html.includes('wants to help'));

  // secret image EXIF strip
  const sform = new FormData();
  sform.append('secret', '1');
  sform.append('files', new File([withExif], 'secret.png', { type: 'image/png' }));
  r = await api('/api/attachments', c1, { method: 'POST', form: sform });
  check('secret image upload ok', r.status === 200 && r.data.attachments?.[0]?.mime === 'image/jpeg', JSON.stringify(r.data).slice(0, 160));
  const sAtt = r.data.attachments[0];
  ids.attachments.push(sAtt.id); ids.files.push(sAtt.file_id);
  const dl = await fetch(BASE + '/api/files/' + sAtt.file_id);
  const bytes = Buffer.from(await dl.arrayBuffer());
  check('secret image re-encoded (jpeg, no EXIF marker)', bytes[0] === 0xff && bytes[1] === 0xd8 && !bytes.includes(Buffer.from('SECRETEXIFMARKER')), `size ${bytes.length}`);
  // fake-extension spoof rejected: exe bytes named .png
  const badform = new FormData();
  badform.append('secret', '0');
  badform.append('files', new File([Buffer.from('MZ90 not an image')], 'evil.png', { type: 'image/png' }));
  r = await api('/api/attachments', c1, { method: 'POST', form: badform });
  check('magic-byte spoof rejected', r.status === 400, `status ${r.status}`);

  // forgot password via inserted reset OTP
  await insertOtp(user1, 'reset_password', '999888');
  r = await api('/api/auth/forgot', { v: '' }, { method: 'PUT', body: { identifier: u1.username, code: '999888', new_password: 'Newpass123!' } });
  check('password reset via OTP', r.status === 200, JSON.stringify(r.data).slice(0, 120));
  const cFresh = { v: '' };
  r = await api('/api/auth/login', cFresh, { method: 'POST', body: { identifier: u1.username, password: 'Newpass123!' } });
  check('login with new password', r.status === 200, `status ${r.status}`);

  // pages smoke
  for (const path of ['/', '/projects', '/secrets', '/communities', '/collab', '/u/' + u1.username, '/settings', '/search?q=shuttle', '/notifications']) {
    const pg = await page(path, cFresh.v);
    check(`GET ${path} 200`, pg.status === 200, `got ${pg.status}`);
  }
  p = await page('/secrets', cFresh.v);
  check('secrets page has no author leak', !p.html.includes(user1.$id));
} finally {
  try {
    for (const id of ids.attachments) await tablesDB.deleteRow({ databaseId: DB, tableId: 'attachments', rowId: id }).catch(() => {});
    for (const id of ids.comments) await tablesDB.deleteRow({ databaseId: DB, tableId: 'comments', rowId: id }).catch(() => {});
    for (const id of ids.posts) await tablesDB.deleteRow({ databaseId: DB, tableId: 'posts', rowId: id }).catch(() => {});
    // notifications where recipient is either test user
    for (const uid of ids.users) {
      const ns = await tablesDB.listRows({ databaseId: DB, tableId: 'notifications', queries: [Query.equal('recipient_id', uid), Query.limit(50)] });
      for (const n of ns.rows) await tablesDB.deleteRow({ databaseId: DB, tableId: 'notifications', rowId: n.$id }).catch(() => {});
      const otps = await tablesDB.listRows({ databaseId: DB, tableId: 'otp_codes', queries: [Query.equal('user_id', uid), Query.limit(50)] });
      for (const o of otps.rows) await tablesDB.deleteRow({ databaseId: DB, tableId: 'otp_codes', rowId: o.$id }).catch(() => {});
      await tablesDB.deleteRow({ databaseId: DB, tableId: 'users', rowId: uid }).catch(() => {});
      await usersSvc.delete({ userId: uid }).catch(() => {});
    }
    console.log('cleanup done');
  } catch (e) {
    console.log('cleanup error', e.message);
  }
}
