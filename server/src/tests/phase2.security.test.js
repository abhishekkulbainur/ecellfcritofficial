import assert from 'node:assert/strict';
import { env, validateEnv } from '../config/env.js';
import { connectDB, disconnectDB, prisma } from '../config/prisma.js';
import { createApp } from '../app.js';

function parseCookies(setCookieHeaders = []) {
  const map = {};
  for (const raw of setCookieHeaders) {
    const [pair] = raw.split(';');
    const eq = pair.indexOf('=');
    if (eq > 0) {
      const name = pair.slice(0, eq).trim();
      const val = pair.slice(eq + 1).trim();
      map[name] = val;
    }
  }
  return map;
}

function cookieHeader(jar) {
  return Object.entries(jar)
    .filter(([, v]) => Boolean(v))
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

async function req(baseUrl, path, { method = 'GET', jar = {}, headers = {}, body } = {}) {
  const hdrs = { ...headers };
  if (Object.keys(jar).length > 0) hdrs.Cookie = cookieHeader(jar);
  if (body !== undefined) hdrs['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: hdrs,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const setCookies = res.headers.getSetCookie?.() || [];
  const nextJar = { ...jar, ...parseCookies(setCookies) };
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, json, setCookies, jar: nextJar };
}

async function run() {
  validateEnv({ requireDatabase: true, requireAuth: true });
  assert.ok(env.seedAdmin.email && env.seedAdmin.password, 'SEED_ADMIN_EMAIL & SEED_ADMIN_PASSWORD required in .env');

  await connectDB();

  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const suffix = Date.now();
  const editorEmail = `test-editor-${suffix}@example.com`;
  const adminEmail = `test-admin-${suffix}@example.com`;
  const testPass = 'Phase2Test_99';
  const newPass = 'Phase2Rotated_88';
  const createdIds = [];

  try {
    console.log('1. Checking unauthenticated protection...');
    const unauthMe = await req(baseUrl, '/api/auth/me');
    assert.equal(unauthMe.status, 401);
    const unauthOverview = await req(baseUrl, '/api/admin/overview');
    assert.equal(unauthOverview.status, 401);

    console.log('2. Testing super_admin login & httpOnly cookie flags...');
    const badLogin = await req(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: env.seedAdmin.email, password: 'WrongPassword123' },
    });
    assert.equal(badLogin.status, 401);

    const superLogin = await req(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: env.seedAdmin.email, password: env.seedAdmin.password },
    });
    assert.equal(superLogin.status, 200);
    assert.equal(superLogin.json.ok, true);
    assert.equal(superLogin.json.user.role, 'super_admin');
    assert.equal(superLogin.json.user.passwordHash, undefined);
    assert.equal(superLogin.json.user.tokenVersion, undefined);
    assert.ok(superLogin.setCookies.some((c) => c.startsWith('ecell_access=') && c.includes('HttpOnly')));
    assert.ok(superLogin.setCookies.some((c) => c.startsWith('ecell_refresh=') && c.includes('HttpOnly')));
    assert.ok(superLogin.jar.ecell_csrf);

    const superJar = superLogin.jar;
    const superCsrf = { 'X-CSRF-Token': superJar.ecell_csrf };

    console.log('3. Testing /api/auth/me & CSRF protection...');
    const me = await req(baseUrl, '/api/auth/me', { jar: superJar });
    assert.equal(me.status, 200);
    assert.equal(me.json.user.email, env.seedAdmin.email.toLowerCase());

    const noCsrfCreate = await req(baseUrl, '/api/admin/users', {
      method: 'POST',
      jar: superJar,
      body: { name: 'Blocked', email: 'blocked@example.com', password: testPass, role: 'editor' },
    });
    assert.equal(noCsrfCreate.status, 403);

    const badOriginCreate = await req(baseUrl, '/api/admin/users', {
      method: 'POST',
      jar: superJar,
      headers: { ...superCsrf, Origin: 'https://evil.example.org' },
      body: { name: 'Blocked', email: 'blocked@example.com', password: testPass, role: 'editor' },
    });
    assert.equal(badOriginCreate.status, 403);

    console.log('4. Creating editor & admin accounts and verifying RBAC matrix...');
    const createEditor = await req(baseUrl, '/api/admin/users', {
      method: 'POST',
      jar: superJar,
      headers: superCsrf,
      body: { name: 'Test Editor', email: editorEmail, password: testPass, role: 'editor' },
    });
    assert.equal(createEditor.status, 201);
    createdIds.push(createEditor.json.user.id);

    const createAdmin = await req(baseUrl, '/api/admin/users', {
      method: 'POST',
      jar: superJar,
      headers: superCsrf,
      body: { name: 'Test Admin', email: adminEmail, password: testPass, role: 'admin' },
    });
    assert.equal(createAdmin.status, 201);
    createdIds.push(createAdmin.json.user.id);

    // Editor login & RBAC checks
    const edLogin = await req(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: editorEmail, password: testPass },
    });
    assert.equal(edLogin.status, 200);
    const edOv = await req(baseUrl, '/api/admin/overview', { jar: edLogin.jar });
    assert.equal(edOv.status, 200);
    assert.ok(edOv.json.overview.content);
    assert.equal(edOv.json.overview.submissions, undefined);
    assert.equal(edOv.json.overview.security, undefined);
    assert.equal((await req(baseUrl, '/api/admin/users', { jar: edLogin.jar })).status, 403);
    assert.equal((await req(baseUrl, '/api/admin/audit-logs', { jar: edLogin.jar })).status, 403);

    // Admin login & RBAC checks
    const adLogin = await req(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: adminEmail, password: testPass },
    });
    assert.equal(adLogin.status, 200);
    const adOv = await req(baseUrl, '/api/admin/overview', { jar: adLogin.jar });
    assert.equal(adOv.status, 200);
    assert.ok(adOv.json.overview.submissions);
    assert.equal(adOv.json.overview.security, undefined);
    assert.equal((await req(baseUrl, '/api/admin/users', { jar: adLogin.jar })).status, 403);
    assert.equal((await req(baseUrl, '/api/admin/audit-logs', { jar: adLogin.jar })).status, 403);

    console.log('5. Verifying super_admin protections, tokenVersion revocation & password rotation...');
    const selfDemote = await req(baseUrl, `/api/admin/users/${superLogin.json.user.id}`, {
      method: 'PATCH',
      jar: superJar,
      headers: superCsrf,
      body: { role: 'editor' },
    });
    assert.equal(selfDemote.status, 400);

    // Rotate editor password -> invalidates prior edLogin.jar immediately!
    const oldEdJar = { ...edLogin.jar };
    const pwChange = await req(baseUrl, '/api/auth/password', {
      method: 'PATCH',
      jar: edLogin.jar,
      headers: { 'X-CSRF-Token': edLogin.jar.ecell_csrf },
      body: { currentPassword: testPass, newPassword: newPass },
    });
    assert.equal(pwChange.status, 200);
    assert.equal((await req(baseUrl, '/api/auth/me', { jar: oldEdJar })).status, 401);
    assert.equal((await req(baseUrl, '/api/auth/me', { jar: pwChange.jar })).status, 200);

    // Refresh session on rotated editor jar
    const refreshed = await req(baseUrl, '/api/auth/refresh', {
      method: 'POST',
      jar: pwChange.jar,
      headers: { 'X-CSRF-Token': pwChange.jar.ecell_csrf },
    });
    assert.equal(refreshed.status, 200);

    // Deactivate editor via super_admin -> immediately revokes refreshed.jar!
    const deactivate = await req(baseUrl, `/api/admin/users/${createEditor.json.user.id}`, {
      method: 'PATCH',
      jar: superJar,
      headers: superCsrf,
      body: { isActive: false },
    });
    assert.equal(deactivate.status, 200);
    assert.equal((await req(baseUrl, '/api/auth/me', { jar: refreshed.jar })).status, 401);

    console.log('6. Verifying audit log persistence & safe user listing...');
    const usersRes = await req(baseUrl, '/api/admin/users', { jar: superJar });
    assert.equal(usersRes.status, 200);
    assert.ok(usersRes.json.users.every((u) => u.passwordHash === undefined));

    const auditRes = await req(baseUrl, '/api/admin/audit-logs?limit=20', { jar: superJar });
    assert.equal(auditRes.status, 200);
    const actions = new Set(auditRes.json.logs.map((l) => l.action));
    assert.ok(actions.has('LOGIN_SUCCESS'));
    assert.ok(actions.has('LOGIN_FAILED'));
    assert.ok(actions.has('ADMIN_USER_CREATED'));
    assert.ok(actions.has('ADMIN_USER_UPDATED'));
    assert.ok(actions.has('PASSWORD_CHANGED'));
    assert.ok(actions.has('SESSION_REFRESH'));

    console.log('7. Testing logout & login rate limiting...');
    const loggedOut = await req(baseUrl, '/api/auth/logout', {
      method: 'POST',
      jar: adLogin.jar,
      headers: { 'X-CSRF-Token': adLogin.jar.ecell_csrf },
    });
    assert.equal(loggedOut.status, 200);
    assert.equal((await req(baseUrl, '/api/auth/me', { jar: loggedOut.jar })).status, 401);

    // Rate limiter test on isolated app instance so main super_admin jar isn't affected
    const rlApp = createApp();
    const rlServer = await new Promise((resolve) => {
      const s = rlApp.listen(0, '127.0.0.1', () => resolve(s));
    });
    try {
      const rlUrl = `http://127.0.0.1:${rlServer.address().port}`;
      let got429 = false;
      for (let i = 0; i < 12; i += 1) {
        const r = await req(rlUrl, '/api/auth/login', {
          method: 'POST',
          body: { email: 'nonexistent@example.com', password: 'WrongPassword1' },
        });
        if (r.status === 429) {
          got429 = true;
          break;
        }
      }
      assert.ok(got429, 'Expected 429 Too Many Requests from loginLimiter');
    } finally {
      await new Promise((resolve) => rlServer.close(resolve));
    }

    console.log('ALL PHASE 2 SECURITY TESTS PASSED!');
  } finally {
    // Clean up only temporary test users and test audit logs
    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { actorEmail: { in: [editorEmail, adminEmail, 'nonexistent@example.com'] } },
          { resourceId: { in: createdIds } },
        ],
      },
    });
    if (createdIds.length > 0) {
      await prisma.adminUser.deleteMany({ where: { id: { in: createdIds } } });
    }
    await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
  }
}

run().catch((err) => {
  console.error('Phase 2 test failed:', err);
  process.exit(1);
});
