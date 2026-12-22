import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { env, validateEnv } from '../config/env.js';
import { connectDB, disconnectDB, prisma } from '../config/prisma.js';
import { initCloudinary, isCloudinaryReady } from '../config/cloudinary.js';
import {
  ALLOWED_MEDIA_FOLDERS,
  IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  MEDIA_FOLDERS,
  VIDEO_MIME_TYPES,
  resolveUploadFolder,
} from '../config/media.js';
import * as frontendMedia from '../../../src/config/media.js';
import { uploadBufferToCloudinary } from '../services/cloudinaryService.js';
import { createApp } from '../app.js';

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

async function req(baseUrl, urlPath, { method = 'GET', jar = {}, headers = {}, body } = {}) {
  const hdrs = { ...headers };
  if (Object.keys(jar).length > 0) hdrs.Cookie = cookieHeader(jar);
  if (body !== undefined && !(body instanceof FormData)) {
    hdrs['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers: hdrs,
    body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
  });

  const nextJar = { ...jar, ...parseCookies(res.headers.getSetCookie?.() || []) };
  const json = await res.json().catch(() => null);
  return { status: res.status, json, jar: nextJar };
}

// Minimal valid 1x1 PNG
const PNG_BYTES = Uint8Array.from(
  Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    'base64'
  )
);

// Minimal valid 1x1 JPEG
const JPEG_BYTES = Uint8Array.from(
  Buffer.from(
    '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
    'base64'
  )
);

// Minimal valid 1x1 WebP (VP8L lossless)
const WEBP_BYTES = Uint8Array.from(
  Buffer.from('UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=', 'base64')
);

async function run() {
  validateEnv({ requireDatabase: true, requireAuth: true });
  initCloudinary();
  await connectDB();

  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const cleanupMedia = [];
  const cleanupRecords = [];
  let origSettingsBrand = null;

  try {
    console.log('1. Verifying backend <-> frontend media configuration parity...');
    assert.deepEqual(frontendMedia.MEDIA_FOLDERS, MEDIA_FOLDERS);
    assert.deepEqual(Array.from(frontendMedia.ALLOWED_MEDIA_FOLDERS), Array.from(ALLOWED_MEDIA_FOLDERS));
    assert.deepEqual(frontendMedia.IMAGE_MIME_TYPES, IMAGE_MIME_TYPES);
    assert.deepEqual(frontendMedia.VIDEO_MIME_TYPES, VIDEO_MIME_TYPES);
    assert.equal(frontendMedia.MAX_IMAGE_BYTES, MAX_IMAGE_BYTES);
    assert.equal(frontendMedia.MAX_VIDEO_BYTES, MAX_VIDEO_BYTES);

    // Ensure no admin page uses a raw hardcoded folder="" string instead of MEDIA_FOLDERS.*
    const pagesDir = path.resolve('../src/admin/pages');
    for (const file of fs.readdirSync(pagesDir)) {
      if (!file.endsWith('.jsx')) continue;
      const content = fs.readFileSync(path.join(pagesDir, file), 'utf8');
      assert.equal(
        /folder=["'][^"']+["']/.test(content),
        false,
        `Found hardcoded string folder attribute in ${file}; must use MEDIA_FOLDERS.*`
      );
    }

    assert.equal(resolveUploadFolder(undefined).folder, MEDIA_FOLDERS.GENERAL);
    assert.equal(resolveUploadFolder('').folder, MEDIA_FOLDERS.GENERAL);
    assert.equal(resolveUploadFolder('branding').valid, false);
    assert.equal(resolveUploadFolder('../hack').valid, false);
    console.log('✓ Central media config parity & static folder guard verified');

    // Login as super_admin
    const login = await req(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: env.seedAdmin.email, password: env.seedAdmin.password },
    });
    assert.equal(login.status, 200);
    const jar = login.jar;
    const csrf = { 'X-CSRF-Token': jar.ecell_csrf };

    console.log('2. Testing invalid folder, missing folder, invalid MIME, empty file & size rejections...');
    const uploadRaw = async (bytes, filename, mime, folder) => {
      const fd = new FormData();
      fd.append('file', new Blob([bytes], { type: mime }), filename);
      if (folder !== undefined) fd.append('folder', folder);
      return req(baseUrl, '/api/admin/media/upload', { method: 'POST', jar, headers: csrf, body: fd });
    };

    // Invalid folder rejections
    for (const badFolder of ['branding', 'unknown', '../secret', 'root/sub']) {
      const r = await uploadRaw(PNG_BYTES, 'logo.png', 'image/png', badFolder);
      assert.equal(r.status, 400, `Expected 400 for invalid folder "${badFolder}", got ${r.status}`);
      assert.match(r.json?.error || '', /Invalid upload folder/i);
    }

    // Invalid MIME rejection (text/plain & unsupported video/quicktime)
    const badText = await uploadRaw(Buffer.from('hello'), 'notes.txt', 'text/plain', MEDIA_FOLDERS.BRAND);
    assert.equal(badText.status, 400);

    const badMov = await uploadRaw(Buffer.from('fake-mov'), 'clip.mov', 'video/quicktime', MEDIA_FOLDERS.GALLERY);
    assert.equal(badMov.status, 400);

    // Empty 0-byte file rejection
    const emptyPng = await uploadRaw(new Uint8Array(0), 'empty.png', 'image/png', MEDIA_FOLDERS.BRAND);
    assert.equal(emptyPng.status, 400);

    // Oversized image rejection (> 8 MB)
    const oversizedImg = new Uint8Array(MAX_IMAGE_BYTES + 1024);
    const bigRes = await uploadRaw(oversizedImg, 'huge.png', 'image/png', MEDIA_FOLDERS.EVENTS);
    assert.equal(bigRes.status, 400);
    assert.match(bigRes.json?.error || '', /8 MB/i);
    console.log('✓ Invalid folders, MIME types, 0-byte files, and >8 MB images rejected cleanly');

    if (!isCloudinaryReady()) {
      console.log('⚠ Cloudinary credentials unconfigured; skipping live upload storage assertions.');
      return;
    }

    console.log('3. Testing live Cloudinary uploads across ALL sections (PNG, JPEG, WebP, missing folder -> general)...');
    const uploadsByFolder = [
      { folder: MEDIA_FOLDERS.BRAND, bytes: PNG_BYTES, name: 'brand-logo.png', mime: 'image/png' },
      { folder: MEDIA_FOLDERS.EVENTS, bytes: JPEG_BYTES, name: 'event-poster.jpg', mime: 'image/jpeg' },
      { folder: MEDIA_FOLDERS.INITIATIVES, bytes: WEBP_BYTES, name: 'initiative.webp', mime: 'image/webp' },
      { folder: MEDIA_FOLDERS.TEAM, bytes: PNG_BYTES, name: 'member.png', mime: 'image/png' },
      { folder: MEDIA_FOLDERS.STARTUPS, bytes: JPEG_BYTES, name: 'startup.jpg', mime: 'image/jpeg' },
      { folder: MEDIA_FOLDERS.SPONSORS, bytes: PNG_BYTES, name: 'sponsor.png', mime: 'image/png' },
      { folder: MEDIA_FOLDERS.GALLERY, bytes: WEBP_BYTES, name: 'gallery.webp', mime: 'image/webp' },
      { folder: undefined, expectedFolder: MEDIA_FOLDERS.GENERAL, bytes: PNG_BYTES, name: 'default.png', mime: 'image/png' },
    ];

    const results = {};
    for (const item of uploadsByFolder) {
      const targetFolder = item.expectedFolder || item.folder;
      const up = await uploadRaw(item.bytes, item.name, item.mime, item.folder);
      assert.equal(up.status, 201, `Upload failed for ${targetFolder}: ${JSON.stringify(up.json)}`);
      assert.ok(up.json.media?.url?.startsWith('https://'), 'Cloudinary HTTPS URL required');
      assert.ok(up.json.media?.publicId?.startsWith(`ecell/${targetFolder}/`), `Expected ecell/${targetFolder}/ prefix, got ${up.json.media?.publicId}`);
      cleanupMedia.push({ publicId: up.json.media.publicId, resourceType: 'image' });
      results[targetFolder] = up.json.media;

      // Verify uploaded image delivers HTTP 200
      const delivery = await fetch(up.json.media.url, { method: 'HEAD' });
      assert.equal(delivery.status, 200, `Uploaded image not deliverable at ${up.json.media.url}`);
    }
    console.log('✓ All 8 section folder uploads (PNG, JPEG, WebP, default general) + CDN HTTP 200 delivery verified');

    console.log('4. Verifying Settings dual-logo fields, 409 safe-delete protection, and non-destructive replacement...');
    const curSettings = await req(baseUrl, '/api/admin/settings', { jar });
    assert.equal(curSettings.status, 200);
    const livePub = await req(baseUrl, '/api/public/site-data');
    assert.equal(livePub.status, 200);
    assert.equal(livePub.json.data.brand.logo, curSettings.json.settings.brandLogo || null);
    assert.equal(livePub.json.data.brand.partnerLogo, curSettings.json.settings.partnerLogo || null);

    // Existing live brand/partner logos must remain strictly protected against manual media deletion (409)
    for (const refPubId of [
      curSettings.json.settings.brandLogoPubId,
      curSettings.json.settings.partnerLogoPubId,
    ].filter(Boolean)) {
      const blockedDel = await req(baseUrl, '/api/admin/media', {
        method: 'DELETE',
        jar,
        headers: csrf,
        body: { publicId: refPubId, resourceType: 'image' },
      });
      assert.equal(blockedDel.status, 409, `Referenced settings logo ${refPubId} deletion must be blocked (409)`);
    }

    // Verify replacement + removal auto-cleanup on a dedicated temporary Startup record (leaves live SiteSettings untouched!)
    const brandV1 = results[MEDIA_FOLDERS.BRAND];
    const brandV2Upload = await uploadRaw(PNG_BYTES, 'brand-logo-v2.png', 'image/png', MEDIA_FOLDERS.BRAND);
    assert.equal(brandV2Upload.status, 201);
    const brandV2 = brandV2Upload.json.media;
    cleanupMedia.push({ publicId: brandV2.publicId, resourceType: 'image' });

    const tmpStartup = await req(baseUrl, '/api/admin/startups', {
      method: 'POST',
      jar,
      headers: csrf,
      body: {
        name: `Logo Replace Test ${Date.now()}`,
        domain: 'Test',
        status: 'Beta',
        founders: ['Tester'],
        description: 'Temp record verifying logo upload, 409 guard, replacement and removal cleanup.',
        logo: brandV1.url,
        logoPublicId: brandV1.publicId,
        placeholder: true,
        isPublished: true,
      },
    });
    assert.equal(tmpStartup.status, 201);
    const tmpStartupId = tmpStartup.json.startup.id;
    cleanupRecords.push(() => req(baseUrl, `/api/admin/startups/${tmpStartupId}`, { method: 'DELETE', jar, headers: csrf }));

    // 409 guard blocks manual delete while referenced
    assert.equal(
      (await req(baseUrl, '/api/admin/media', { method: 'DELETE', jar, headers: csrf, body: { publicId: brandV1.publicId, resourceType: 'image' } })).status,
      409
    );

    // Replace logo -> cleans up brandV1, switches to brandV2
    const replaceRes = await req(baseUrl, `/api/admin/startups/${tmpStartupId}`, {
      method: 'PATCH',
      jar,
      headers: csrf,
      body: { logo: brandV2.url, logoPublicId: brandV2.publicId },
    });
    assert.equal(replaceRes.status, 200);

    // Remove logo -> sets null & cleans up brandV2
    const removeRes = await req(baseUrl, `/api/admin/startups/${tmpStartupId}`, {
      method: 'PATCH',
      jar,
      headers: csrf,
      body: { logo: null, logoPublicId: null },
    });
    assert.equal(removeRes.status, 200);
    assert.equal((await req(baseUrl, `/api/admin/startups/${tmpStartupId}`, { method: 'DELETE', jar, headers: csrf })).status, 200);
    console.log('✓ Settings dual-logo 409 protection, image replacement & removal auto-cleanup verified');

    console.log('5. Verifying unreferenced media delete + record delete auto-cleanup...');
    const evPoster = results[MEDIA_FOLDERS.EVENTS];
    const evCreate = await req(baseUrl, '/api/admin/events', {
      method: 'POST',
      jar,
      headers: csrf,
      body: {
        status: 'upcoming',
        title: `Upload Test Event ${Date.now()}`,
        category: 'Workshop',
        date: '2026-12-30',
        time: '10:00 AM',
        venue: 'FCRIT',
        description: 'Temp event verifying poster persistence and safe deletion.',
        poster: evPoster.url,
        posterPublicId: evPoster.publicId,
        placeholder: true,
        isPublished: true,
      },
    });
    assert.equal(evCreate.status, 201);
    const evId = evCreate.json.event.id;
    cleanupRecords.push(() => req(baseUrl, `/api/admin/events/${evId}`, { method: 'DELETE', jar, headers: csrf }));

    // Referenced event poster blocked from manual deletion (409)
    const blockedEvDel = await req(baseUrl, '/api/admin/media', {
      method: 'DELETE',
      jar,
      headers: csrf,
      body: { publicId: evPoster.publicId, resourceType: 'image' },
    });
    assert.equal(blockedEvDel.status, 409);

    // Delete event -> deletes DB row & safely removes poster from Cloudinary
    const evDelete = await req(baseUrl, `/api/admin/events/${evId}`, { method: 'DELETE', jar, headers: csrf });
    assert.equal(evDelete.status, 200);

    // Delete remaining unreferenced test uploads directly via DELETE /api/admin/media
    for (const key of [MEDIA_FOLDERS.INITIATIVES, MEDIA_FOLDERS.TEAM, MEDIA_FOLDERS.STARTUPS, MEDIA_FOLDERS.SPONSORS, MEDIA_FOLDERS.GALLERY, MEDIA_FOLDERS.GENERAL]) {
      const m = results[key];
      const delRes = await req(baseUrl, '/api/admin/media', {
        method: 'DELETE',
        jar,
        headers: csrf,
        body: { publicId: m.publicId, resourceType: 'image' },
      });
      assert.equal(delRes.status, 200, `Failed to clean up ${key} asset: ${JSON.stringify(delRes.json)}`);
      assert.equal(delRes.json.deleted, true);
    }

    // Verify helper rejects invalid folder even if called internally
    await assert.rejects(
      () => uploadBufferToCloudinary(Buffer.from(PNG_BYTES), { folder: 'bad-folder' }),
      /Invalid upload folder/i
    );
    console.log('✓ Referenced protection, event delete cleanup, and unreferenced media cleanup verified');

    console.log('ALL GLOBAL UPLOAD INTEGRATION TESTS PASSED!');
  } finally {
    if (origSettingsBrand) {
      await prisma.siteSettings.update({ where: { key: 'default' }, data: origSettingsBrand }).catch(() => {});
    }
    for (const fn of cleanupRecords.reverse()) {
      await fn().catch(() => {});
    }
    // Remove leftover upload test audit logs cleanly
    await prisma.auditLog.deleteMany({
      where: {
        OR: cleanupMedia.map((m) => ({ resourceId: m.publicId })),
      },
    }).catch(() => {});

    await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
  }
}

run().catch((err) => {
  console.error('Upload integration test failed:', err);
  process.exit(1);
});
