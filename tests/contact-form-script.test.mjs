import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";

const SCRIPT_PATH = path.resolve("scripts/google-apps-script/ContactForm.gs");

function loadContactFormScript(options = {}) {
  const source = fs.readFileSync(SCRIPT_PATH, "utf-8");
  const sentEmails = [];
  const cacheStore = new Map();
  let nowSec = options.nowSec ?? 1_700_000_000;

  const cache = {
    get(key) {
      const entry = cacheStore.get(key);
      if (!entry) return null;
      if (nowSec >= entry.expiresAt) {
        cacheStore.delete(key);
        return null;
      }
      return entry.value;
    },
    put(key, value, ttlSec) {
      cacheStore.set(key, { value: String(value), expiresAt: nowSec + Number(ttlSec || 600) });
    },
  };

  const OrigDate = Date;
  const FakeDate = function (...args) {
    if (args.length === 0) return new OrigDate(nowSec * 1000);
    return new OrigDate(...args);
  };
  FakeDate.now = () => nowSec * 1000;
  FakeDate.UTC = OrigDate.UTC;
  FakeDate.parse = OrigDate.parse;
  FakeDate.prototype = OrigDate.prototype;

  const lockEvents = [];
  const lockAcquiredResult = options.lockAcquired !== undefined ? options.lockAcquired : true;

  const sandbox = {
    Date: FakeDate,
    LockService: {
      getScriptLock() {
        return {
          tryLock(ms) {
            lockEvents.push({ op: "tryLock", ms });
            return lockAcquiredResult;
          },
          releaseLock() {
            lockEvents.push({ op: "releaseLock" });
          },
        };
      },
    },
    MailApp: {
      sendEmail(opts) {
        sentEmails.push(opts);
      },
    },
    CacheService: {
      getScriptCache() {
        return cache;
      },
    },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput(text) {
        return {
          _text: text,
          _mimeType: null,
          setMimeType(mime) {
            this._mimeType = mime;
            return this;
          },
          getContent() {
            return this._text;
          },
        };
      },
    },
    Session: {
      getEffectiveUser() {
        return {
          getEmail() {
            return options.ownerEmail !== undefined ? options.ownerEmail : "owner@example.com";
          },
        };
      },
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: "SHA_256" },
      computeDigest(_alg, value) {
        return Array.from(crypto.createHash("sha256").update(String(value)).digest());
      },
      base64EncodeWebSafe(bytes) {
        return Buffer.from(bytes).toString("base64url");
      },
    },
  };

  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: SCRIPT_PATH });

  function post(payload) {
    const res = sandbox.doPost({
      postData: { contents: typeof payload === "string" ? payload : JSON.stringify(payload) },
    });
    return JSON.parse(res.getContent());
  }

  return {
    source,
    sentEmails,
    lockEvents,
    post,
    advanceSeconds(delta) {
      nowSec += delta;
    },
  };
}

const VALID_YOGA_PAYLOAD = {
  name: "Claire Moreau",
  theme: "zoom_classes",
  level: "unsure",
  subject: "Horaires cours Zoom",
  message:
    "Bonjour, j'ai 70 ans et une légère sensibilité aux genoux. Quels créneaux Zoom proposez-vous ?",
  email: "claire.moreau@example.fr",
  phone: "+33 6 12 34 56 78",
  website: "",
  lang: "fr",
  elapsedMs: 6500,
};

test("ContactForm.gs is strictly isolated from Google Drive and CMS secrets", () => {
  const { source } = loadContactFormScript();
  assert.doesNotMatch(source, /\bDriveApp\b/);
  assert.doesNotMatch(source, /\bDocumentApp\b/);
  assert.doesNotMatch(source, /\bAPI_TOKEN\b/);
  assert.doesNotMatch(source, /\bROOT_FOLDER_ID\b/);
});

test("doPost sends formatted email for valid yoga inquiry using effective user fallback", () => {
  const { post, sentEmails } = loadContactFormScript({ ownerEmail: "susana@example.fr" });
  const res = post(VALID_YOGA_PAYLOAD);

  assert.deepEqual(res, { ok: true });
  assert.equal(sentEmails.length, 1);
  const mail = sentEmails[0];
  assert.equal(mail.to, "susana@example.fr");
  assert.equal(mail.replyTo, "claire.moreau@example.fr");
  assert.equal(mail.subject, "[Contact · Cours en ligne sur Zoom] Horaires cours Zoom");
  assert.match(mail.body, /Je ne sais pas/);
  assert.match(mail.body, /\+33 6 12 34 56 78/);
  assert.match(mail.body, /sensibilité aux genoux/);
});

test("doPost omits level line for non-yoga themes even if stale level was sent", () => {
  const { post, sentEmails } = loadContactFormScript();
  const res = post({
    ...VALID_YOGA_PAYLOAD,
    theme: "photography",
    level: "advanced",
    subject: "Tirage photo",
    lang: "en",
  });

  assert.deepEqual(res, { ok: true });
  assert.equal(sentEmails.length, 1);
  assert.equal(sentEmails[0].subject, "[Contact · Photography] Tirage photo");
  assert.doesNotMatch(sentEmails[0].body, /Niveau|Level|Avancé|Advanced/);
});

test("doPost silently accepts filled honeypot without sending email", () => {
  const { post, sentEmails } = loadContactFormScript();
  const res = post({
    ...VALID_YOGA_PAYLOAD,
    website: "https://spam.invalid",
  });

  assert.deepEqual(res, { ok: true });
  assert.equal(sentEmails.length, 0);
});

test("doPost rejects too-fast submissions without sending email", () => {
  const { post, sentEmails } = loadContactFormScript();
  const res = post({
    ...VALID_YOGA_PAYLOAD,
    elapsedMs: 900,
  });

  assert.equal(res.ok, false);
  assert.equal(res.code, "too_fast");
  assert.equal(sentEmails.length, 0);
});

test("doPost rejects invalid email, removed senior level, garbage phone, and strips CR/LF in subject", () => {
  const { post, sentEmails } = loadContactFormScript();

  const badEmail = post({ ...VALID_YOGA_PAYLOAD, email: "user@localhost" });
  assert.equal(badEmail.ok, false);
  assert.equal(badEmail.code, "validation_error");
  assert.equal(badEmail.fields.email, "invalid");

  const badLevel = post({ ...VALID_YOGA_PAYLOAD, level: "senior" });
  assert.equal(badLevel.ok, false);
  assert.equal(badLevel.code, "validation_error");
  assert.equal(badLevel.fields.level, "invalid");

  const badPhone = post({ ...VALID_YOGA_PAYLOAD, phone: "abc" });
  assert.equal(badPhone.ok, false);
  assert.equal(badPhone.code, "validation_error");
  assert.equal(badPhone.fields.phone, "invalid");

  const crlfSubject = post({
    ...VALID_YOGA_PAYLOAD,
    name: "Claire\r\nMoreau",
    subject: "Hello\r\nBcc: evil@example.com",
  });
  assert.deepEqual(crlfSubject, { ok: true });
  assert.equal(sentEmails.length, 1);
  assert.doesNotMatch(sentEmails[0].subject, /[\r\n]/);
  assert.doesNotMatch(sentEmails[0].name, /[\r\n]/);
});

test("doPost enforces per-email cooldown and global hourly cap", () => {
  const { post, sentEmails, advanceSeconds } = loadContactFormScript();

  const first = post(VALID_YOGA_PAYLOAD);
  assert.deepEqual(first, { ok: true });

  // Same email within 60s -> rate_limited
  const second = post({ ...VALID_YOGA_PAYLOAD, email: "CLAIRE.MOREAU@example.fr" });
  assert.equal(second.ok, false);
  assert.equal(second.code, "rate_limited");
  assert.equal(sentEmails.length, 1);

  // After 61s -> allowed again
  advanceSeconds(61);
  const third = post(VALID_YOGA_PAYLOAD);
  assert.deepEqual(third, { ok: true });
  assert.equal(sentEmails.length, 2);

  // Fill up to global MAX_PER_HOUR (15 total)
  for (let i = 3; i <= 15; i += 1) {
    const r = post({ ...VALID_YOGA_PAYLOAD, email: `visitor${i}@example.fr` });
    assert.deepEqual(r, { ok: true });
  }
  assert.equal(sentEmails.length, 15);

  // 16th distinct sender within same hour -> rate_limited
  const sixteenth = post({ ...VALID_YOGA_PAYLOAD, email: "visitor16@example.fr" });
  assert.equal(sixteenth.ok, false);
  assert.equal(sixteenth.code, "rate_limited");
  assert.equal(sentEmails.length, 15);
});

test("doPost returns server_error if owner recipient email cannot be resolved", () => {
  const { post, sentEmails } = loadContactFormScript({ ownerEmail: "" });
  const res = post(VALID_YOGA_PAYLOAD);
  assert.equal(res.ok, false);
  assert.equal(res.code, "server_error");
  assert.equal(sentEmails.length, 0);
});

test("doPost rejects malformed email punctuation and double dots as validation_error", () => {
  const { post, sentEmails } = loadContactFormScript();
  for (const bad of ["alice@gmail.com,", "alice@gmail..com", "alice@example.com;foo"]) {
    const res = post({ ...VALID_YOGA_PAYLOAD, email: bad });
    assert.equal(res.ok, false, `Expected failure for ${bad}`);
    assert.equal(res.code, "validation_error", `Expected validation_error for ${bad}`);
    assert.equal(res.fields.email, "invalid", `Expected email=invalid for ${bad}`);
  }
  assert.equal(sentEmails.length, 0);
});

test("doPost uses fixed-hour buckets so steady low-frequency traffic never hits sliding TTL lockout", () => {
  const { post, sentEmails, advanceSeconds } = loadContactFormScript({
    nowSec: 1_700_002_800,
  });

  // 16 legitimate inquiries spaced 45 minutes apart (>11 hours total, <=2 per clock hour)
  for (let i = 1; i <= 16; i += 1) {
    const res = post({ ...VALID_YOGA_PAYLOAD, email: `steady${i}@example.fr` });
    assert.deepEqual(res, { ok: true }, `Inquiry #${i} should not be rate-limited across hours`);
    advanceSeconds(45 * 60);
  }
  assert.equal(sentEmails.length, 16);
});

test("doPost rejects JSON array payloads as invalid_request", () => {
  const { post, sentEmails } = loadContactFormScript();
  const res = post([]);
  assert.equal(res.ok, false);
  assert.equal(res.code, "invalid_request");
  assert.equal(sentEmails.length, 0);
});

test("doPost acquires and releases LockService lock and rejects when lock is unavailable", () => {
  const okRun = loadContactFormScript({ lockAcquired: true });
  assert.deepEqual(okRun.post(VALID_YOGA_PAYLOAD), { ok: true });
  assert.deepEqual(
    okRun.lockEvents.map((e) => e.op),
    ["tryLock", "releaseLock"]
  );

  const busyRun = loadContactFormScript({ lockAcquired: false });
  const busyRes = busyRun.post(VALID_YOGA_PAYLOAD);
  assert.equal(busyRes.ok, false);
  assert.equal(busyRes.code, "rate_limited");
  assert.equal(busyRun.sentEmails.length, 0);
  assert.deepEqual(
    busyRun.lockEvents.map((e) => e.op),
    ["tryLock"]
  );
});
