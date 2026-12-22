import assert from 'node:assert/strict';
import { env, validateEnv } from '../config/env.js';
import { connectDB, disconnectDB, prisma } from '../config/prisma.js';
import { isCloudinaryReady, initCloudinary } from '../config/cloudinary.js';
import { createApp } from '../app.js';
import { countMediaReferences } from '../utils/mediaReferences.js';

function parseCookies(setCookieHeaders = []) {
  const map = {};
  for (const raw of setCookieHeaders) {
    const [pair] = raw.split(';');
    const eq = pair.indexOf('=');
    if (eq > 0) map[pair.slice(0, eq).trim()] = pair.slice(eq + 1).trim();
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
  return { status: res.status, json, jar: nextJar };
}

async function run() {
  validateEnv({ requireDatabase: true, requireAuth: true });
  initCloudinary();
  await connectDB();

  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const suffix = Date.now();
  const editorEmail = `p3-editor-${suffix}@example.com`;
  const adminEmail = `p3-admin-${suffix}@example.com`;
  const testPass = 'Phase3Pass_99';
  const createdUserIds = [];
  const createdRecordIds = {
    events: [],
    initiatives: [],
    departments: [],
    team: [],
    startups: [],
    sponsorGroups: [],
    sponsors: [],
    gallery: [],
    roles: [],
    enquiries: [],
  };

  try {
    console.log('1. Verifying GET /api/public/site-data matches ecellData.js structure...');
    const pub = await req(baseUrl, '/api/public/site-data');
    assert.equal(pub.status, 200);
    const d = pub.json.data;
    assert.ok(d.siteConfig && typeof d.siteConfig.showPlaceholderTags === 'boolean');
    assert.ok(d.brand?.shortName && d.hero?.headline && d.intro?.title && d.about?.vision);
    assert.ok(Array.isArray(d.socials) && Array.isArray(d.stats));
    assert.ok(Array.isArray(d.initiatives) && d.initiatives.length >= 1, 'Expected at least 1 published initiative');
    assert.ok(Array.isArray(d.events) && d.events.length >= 1, 'Expected at least 1 published event');
    assert.ok(d.team?.faculty?.name);
    assert.ok(Array.isArray(d.team.core) && d.team.core.length >= 1, 'Expected at least 1 core team member');
    assert.ok(Array.isArray(d.team.departments) && d.team.departments.length >= 1, 'Expected at least 1 active department');
    assert.ok(Array.isArray(d.startups) && d.startups.length >= 1, 'Expected at least 1 published startup');
    assert.ok(Array.isArray(d.sponsorTiers) && d.sponsorTiers.length >= 1, 'Expected at least 1 sponsor tier');
    assert.ok(Array.isArray(d.partnerGroups) && d.partnerGroups.length >= 1, 'Expected at least 1 partner group');
    assert.ok(Array.isArray(d.galleryItems) && d.galleryItems.length >= 1, 'Expected at least 1 gallery item');
    assert.ok(Array.isArray(d.recruitment?.roles) && d.recruitment.roles.length >= 1, 'Expected at least 1 open role');
    assert.ok(d.contact?.email);

    console.log('2. Testing POST /api/public/enquiries validation & persistence...');
    const badEnq = await req(baseUrl, '/api/public/enquiries', {
      method: 'POST',
      body: { name: 'A', email: 'not-an-email', subject: '', message: 'short' },
    });
    assert.equal(badEnq.status, 400);

    const goodEnq = await req(baseUrl, '/api/public/enquiries', {
      method: 'POST',
      body: {
        name: 'Phase3 Visitor',
        email: `visitor-${suffix}@example.com`,
        subject: 'General enquiry',
        message: 'Testing Phase 3 contact enquiry submission flow.',
      },
    });
    assert.equal(goodEnq.status, 201);
    createdRecordIds.enquiries.push(goodEnq.json.enquiry.id);

    console.log('3. Logging in as super_admin and creating temporary editor & admin...');
    const superLogin = await req(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: env.seedAdmin.email, password: env.seedAdmin.password },
    });
    assert.equal(superLogin.status, 200);
    const superJar = superLogin.jar;
    const superCsrf = { 'X-CSRF-Token': superJar.ecell_csrf };

    const edCreate = await req(baseUrl, '/api/admin/users', {
      method: 'POST',
      jar: superJar,
      headers: superCsrf,
      body: { name: 'P3 Editor', email: editorEmail, password: testPass, role: 'editor' },
    });
    assert.equal(edCreate.status, 201);
    createdUserIds.push(edCreate.json.user.id);

    const adCreate = await req(baseUrl, '/api/admin/users', {
      method: 'POST',
      jar: superJar,
      headers: superCsrf,
      body: { name: 'P3 Admin', email: adminEmail, password: testPass, role: 'admin' },
    });
    assert.equal(adCreate.status, 201);
    createdUserIds.push(adCreate.json.user.id);

    const edLogin = await req(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: editorEmail, password: testPass },
    });
    const edJar = edLogin.jar;
    const edCsrf = { 'X-CSRF-Token': edJar.ecell_csrf };

    const adLogin = await req(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: adminEmail, password: testPass },
    });
    const adJar = adLogin.jar;
    const adCsrf = { 'X-CSRF-Token': adJar.ecell_csrf };

    console.log('4. Verifying Editor CRUD across Events, Initiatives, Team, Startups, Sponsors, Gallery, Roles...');
    // XSS URL blocked
    const xssEvent = await req(baseUrl, '/api/admin/events', {
      method: 'POST',
      jar: edJar,
      headers: edCsrf,
      body: {
        title: 'Bad URL Event',
        category: 'Workshop',
        date: '2027-05-01',
        time: '10:00 AM',
        venue: 'Auditorium',
        description: 'Testing XSS URL check',
        registerUrl: 'javascript:alert(1)',
      },
    });
    assert.equal(xssEvent.status, 400);

    // Event CRUD
    const evCreate = await req(baseUrl, '/api/admin/events', {
      method: 'POST',
      jar: edJar,
      headers: edCsrf,
      body: {
        title: 'Phase3 Test Summit',
        category: 'Summit',
        date: '2027-06-15',
        time: '11:00 AM',
        venue: 'Main Hall',
        description: 'Temporary event created by Phase 3 tests.',
        registerUrl: 'https://example.com/register',
      },
    });
    assert.equal(evCreate.status, 201);
    createdRecordIds.events.push(evCreate.json.event.id);
    assert.equal(
      (await req(baseUrl, `/api/admin/events/${evCreate.json.event.id}`, {
        method: 'PATCH',
        jar: edJar,
        headers: edCsrf,
        body: { venue: 'Updated Hall' },
      })).status,
      200
    );

    // Initiative CRUD
    const initCreate = await req(baseUrl, '/api/admin/initiatives', {
      method: 'POST',
      jar: edJar,
      headers: edCsrf,
      body: {
        name: 'Phase3 Test Lab',
        summary: 'Short summary',
        description: 'Full description',
        purpose: 'Testing CRUD',
        audience: 'Students',
      },
    });
    assert.equal(initCreate.status, 201);
    createdRecordIds.initiatives.push(initCreate.json.initiative.id);

    // Department + TeamMember CRUD
    const deptCreate = await req(baseUrl, '/api/admin/departments', {
      method: 'POST',
      jar: edJar,
      headers: edCsrf,
      body: { name: `Phase3 Dept ${suffix}` },
    });
    assert.equal(deptCreate.status, 201);
    createdRecordIds.departments.push(deptCreate.json.department.id);

    const tmCreate = await req(baseUrl, '/api/admin/team', {
      method: 'POST',
      jar: edJar,
      headers: edCsrf,
      body: {
        group: 'department_member',
        departmentId: deptCreate.json.department.id,
        name: 'Test Member',
        designation: 'Coordinator',
        photoPublicId: 'ecell/team/shared_sample_id',
      },
    });
    assert.equal(tmCreate.status, 201);
    createdRecordIds.team.push(tmCreate.json.member.id);

    // Verify media reference protection helper
    assert.equal(await countMediaReferences('ecell/team/shared_sample_id'), 1);
    assert.equal(await countMediaReferences('ecell/team/shared_sample_id', tmCreate.json.member.id), 0);

    // Startup CRUD
    const stCreate = await req(baseUrl, '/api/admin/startups', {
      method: 'POST',
      jar: edJar,
      headers: edCsrf,
      body: {
        name: 'Phase3 Venture',
        domain: 'FinTech',
        status: 'Prototype',
        founders: ['Founder One'],
        description: 'Test startup description.',
      },
    });
    assert.equal(stCreate.status, 201);
    createdRecordIds.startups.push(stCreate.json.startup.id);

    // Sponsor Group + Item CRUD
    const sgCreate = await req(baseUrl, '/api/admin/sponsors/groups', {
      method: 'POST',
      jar: edJar,
      headers: edCsrf,
      body: { kind: 'sponsor', name: `Phase3 Tier ${suffix}`, size: 'sm' },
    });
    assert.equal(sgCreate.status, 201);
    createdRecordIds.sponsorGroups.push(sgCreate.json.group.id);

    const spCreate = await req(baseUrl, '/api/admin/sponsors', {
      method: 'POST',
      jar: edJar,
      headers: edCsrf,
      body: { groupId: sgCreate.json.group.id, name: 'Phase3 Sponsor Co' },
    });
    assert.equal(spCreate.status, 201);
    createdRecordIds.sponsors.push(spCreate.json.item.id);

    // Gallery CRUD
    const galCreate = await req(baseUrl, '/api/admin/gallery', {
      method: 'POST',
      jar: edJar,
      headers: edCsrf,
      body: { type: 'image', category: 'Events', caption: 'Phase3 Test Photo', ratio: '16/9' },
    });
    assert.equal(galCreate.status, 201);
    createdRecordIds.gallery.push(galCreate.json.item.id);

    // Recruitment Role CRUD
    const roleCreate = await req(baseUrl, '/api/admin/recruitment/roles', {
      method: 'POST',
      jar: edJar,
      headers: edCsrf,
      body: {
        departmentId: deptCreate.json.department.id,
        departmentName: deptCreate.json.department.name,
        title: 'Phase3 Test Role',
        description: 'Temporary recruitment role for API verification.',
        skills: ['Testing'],
      },
    });
    assert.equal(roleCreate.status, 201);
    createdRecordIds.roles.push(roleCreate.json.role.id);

    // Editor blocked from enquiries & settings
    assert.equal((await req(baseUrl, '/api/admin/enquiries', { jar: edJar })).status, 403);
    assert.equal((await req(baseUrl, '/api/admin/settings', { jar: edJar })).status, 403);

    console.log('5. Verifying Admin role for Contact Enquiries & Site Settings...');
    const enqList = await req(baseUrl, '/api/admin/enquiries?status=new', { jar: adJar });
    assert.equal(enqList.status, 200);
    assert.ok(enqList.json.enquiries.some((e) => e.id === goodEnq.json.enquiry.id));

    const enqResolve = await req(baseUrl, `/api/admin/enquiries/${goodEnq.json.enquiry.id}`, {
      method: 'PATCH',
      jar: adJar,
      headers: adCsrf,
      body: { status: 'resolved', adminNotes: 'Verified via Phase 3 test' },
    });
    assert.equal(enqResolve.status, 200);
    assert.equal(enqResolve.json.enquiry.status, 'resolved');
    assert.equal(enqResolve.json.enquiry.resolvedBy.id, adCreate.json.user.id);

    const origSettings = await req(baseUrl, '/api/admin/settings', { jar: adJar });
    assert.equal(origSettings.status, 200);
    const origDeadline = origSettings.json.settings.recruitmentDeadline;

    const updatedSettings = await req(baseUrl, '/api/admin/settings', {
      method: 'PATCH',
      jar: adJar,
      headers: adCsrf,
      body: { recruitmentDeadline: 'Temp Phase3 Deadline' },
    });
    assert.equal(updatedSettings.status, 200);
    assert.equal(updatedSettings.json.settings.recruitmentDeadline, 'Temp Phase3 Deadline');

    // Restore original setting immediately
    await req(baseUrl, '/api/admin/settings', {
      method: 'PATCH',
      jar: adJar,
      headers: adCsrf,
      body: { recruitmentDeadline: origDeadline },
    });

    console.log('6. Verifying Cloudinary upload validation & config handling...');
    const form = new FormData();
    form.append('file', new Blob(['not an image'], { type: 'text/plain' }), 'bad.txt');
    const badMimeUpload = await fetch(`${baseUrl}/api/admin/media/upload`, {
      method: 'POST',
      headers: { Cookie: cookieHeader(edJar), ...edCsrf },
      body: form,
    });
    assert.equal(badMimeUpload.status, 400);

    if (!isCloudinaryReady()) {
      const imgForm = new FormData();
      imgForm.append('file', new Blob([Uint8Array.from([0xff, 0xd8, 0xff])], { type: 'image/jpeg' }), 'test.jpg');
      imgForm.append('folder', 'events');
      const unconfiguredRes = await fetch(`${baseUrl}/api/admin/media/upload`, {
        method: 'POST',
        headers: { Cookie: cookieHeader(edJar), ...edCsrf },
        body: imgForm,
      });
      assert.equal(unconfiguredRes.status, 503);
      console.log('   (Cloudinary unconfigured -> returned clean 503 as expected)');
    } else {
      const png1x1 = Uint8Array.from(
        Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64')
      );
      const imgForm = new FormData();
      imgForm.append('file', new Blob([png1x1], { type: 'image/png' }), 'test.png');
      imgForm.append('folder', 'general');
      const uploadRes = await fetch(`${baseUrl}/api/admin/media/upload`, {
        method: 'POST',
        headers: { Cookie: cookieHeader(edJar), ...edCsrf },
        body: imgForm,
      });
      assert.equal(uploadRes.status, 201);
      const uploadJson = await uploadRes.json();
      assert.ok(uploadJson.media?.url && uploadJson.media?.publicId);

      const delMedia = await req(baseUrl, '/api/admin/media', {
        method: 'DELETE',
        jar: edJar,
        headers: edCsrf,
        body: { publicId: uploadJson.media.publicId, resourceType: 'image' },
      });
      assert.equal(delMedia.status, 200);
      assert.equal(delMedia.json.deleted, true);
      console.log('   (Live Cloudinary HTTP upload & delete verified)');
    }

    console.log('7. Testing DELETE endpoints...');
    assert.equal((await req(baseUrl, `/api/admin/events/${evCreate.json.event.id}`, { method: 'DELETE', jar: edJar, headers: edCsrf })).status, 200);
    assert.equal((await req(baseUrl, `/api/admin/initiatives/${initCreate.json.initiative.id}`, { method: 'DELETE', jar: edJar, headers: edCsrf })).status, 200);
    assert.equal((await req(baseUrl, `/api/admin/team/${tmCreate.json.member.id}`, { method: 'DELETE', jar: edJar, headers: edCsrf })).status, 200);
    assert.equal((await req(baseUrl, `/api/admin/recruitment/roles/${roleCreate.json.role.id}`, { method: 'DELETE', jar: edJar, headers: edCsrf })).status, 200);
    assert.equal((await req(baseUrl, `/api/admin/departments/${deptCreate.json.department.id}`, { method: 'DELETE', jar: edJar, headers: edCsrf })).status, 200);
    assert.equal((await req(baseUrl, `/api/admin/startups/${stCreate.json.startup.id}`, { method: 'DELETE', jar: edJar, headers: edCsrf })).status, 200);
    assert.equal((await req(baseUrl, `/api/admin/sponsors/${spCreate.json.item.id}`, { method: 'DELETE', jar: edJar, headers: edCsrf })).status, 200);
    assert.equal((await req(baseUrl, `/api/admin/sponsors/groups/${sgCreate.json.group.id}`, { method: 'DELETE', jar: edJar, headers: edCsrf })).status, 200);
    assert.equal((await req(baseUrl, `/api/admin/gallery/${galCreate.json.item.id}`, { method: 'DELETE', jar: edJar, headers: edCsrf })).status, 200);
    assert.equal((await req(baseUrl, `/api/admin/enquiries/${goodEnq.json.enquiry.id}`, { method: 'DELETE', jar: adJar, headers: adCsrf })).status, 200);

    console.log('ALL PHASE 3 API & SECURITY TESTS PASSED!');
  } finally {
    // Safety cleanup in case any assertion threw early
    if (createdRecordIds.enquiries.length) await prisma.contactEnquiry.deleteMany({ where: { id: { in: createdRecordIds.enquiries } } });
    if (createdRecordIds.sponsors.length) await prisma.sponsorPartner.deleteMany({ where: { id: { in: createdRecordIds.sponsors } } });
    if (createdRecordIds.sponsorGroups.length) await prisma.sponsorPartnerGroup.deleteMany({ where: { id: { in: createdRecordIds.sponsorGroups } } });
    if (createdRecordIds.team.length) await prisma.teamMember.deleteMany({ where: { id: { in: createdRecordIds.team } } });
    if (createdRecordIds.roles.length) await prisma.recruitmentRole.deleteMany({ where: { id: { in: createdRecordIds.roles } } });
    if (createdRecordIds.departments.length) await prisma.department.deleteMany({ where: { id: { in: createdRecordIds.departments } } });
    if (createdRecordIds.events.length) await prisma.event.deleteMany({ where: { id: { in: createdRecordIds.events } } });
    if (createdRecordIds.initiatives.length) await prisma.initiative.deleteMany({ where: { id: { in: createdRecordIds.initiatives } } });
    if (createdRecordIds.startups.length) await prisma.startup.deleteMany({ where: { id: { in: createdRecordIds.startups } } });
    if (createdRecordIds.gallery.length) await prisma.galleryItem.deleteMany({ where: { id: { in: createdRecordIds.gallery } } });

    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { actorEmail: { in: [editorEmail, adminEmail] } },
          {
            resourceId: {
              in: [
                ...createdUserIds,
                ...createdRecordIds.events,
                ...createdRecordIds.initiatives,
                ...createdRecordIds.departments,
                ...createdRecordIds.team,
                ...createdRecordIds.startups,
                ...createdRecordIds.sponsorGroups,
                ...createdRecordIds.sponsors,
                ...createdRecordIds.gallery,
                ...createdRecordIds.roles,
                ...createdRecordIds.enquiries,
              ],
            },
          },
        ],
      },
    });
    if (createdUserIds.length) {
      await prisma.adminUser.deleteMany({ where: { id: { in: createdUserIds } } });
    }

    await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
  }
}

run().catch((err) => {
  console.error('Phase 3 test failed:', err);
  process.exit(1);
});
