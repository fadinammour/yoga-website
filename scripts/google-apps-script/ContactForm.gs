/**
 * Standalone Google Apps Script email relay for the private contact form
 * of fadinammour/yoga-website.
 *
 * Security & Privacy:
 * - Strictly isolated from Code.gs: ZERO Google Drive or Document permissions.
 * - Uses only MailApp + CacheService + ContentService under the owner's account.
 * - Owner email address is never exposed in the static website HTML/JS.
 * - Accepts CORS-safe POST requests with Content-Type: text/plain;charset=utf-8
 *   containing a JSON body (avoids CORS OPTIONS preflight unsupported by Apps Script).
 *
 * One-time deployment (3 minutes):
 * 1. Go to https://script.google.com/ -> New project (separate from the Drive CMS script).
 * 2. Paste this file into Code.gs.
 * 3. Optional: set RECIPIENT_EMAIL below if you want messages sent to a different
 *    address than the Google account running this script. Leave "" to use your own Gmail.
 * 4. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 5. Authorize the MailApp permission when prompted, then copy the Web app URL into
 *    GitHub repository Variable CONTACT_FORM_URL (Settings -> Secrets and variables -> Actions -> Variables).
 */

const RECIPIENT_EMAIL = "";
const MAX_PER_HOUR = 15;
const EMAIL_COOLDOWN_SECONDS = 60;
const MIN_ELAPSED_MS = 2500;

const LIMITS_ = {
  nameMin: 2,
  nameMax: 100,
  subjectMin: 3,
  subjectMax: 150,
  messageMin: 10,
  messageMax: 3000,
  emailMax: 254,
  phoneMinDigits: 7,
  phoneMaxDigits: 15,
  phoneMaxLen: 30,
};

const THEME_CONFIG_ = {
  studio_classes: {
    yoga: true,
    fr: "Cours collectifs à Paris",
    en: "Paris group classes",
  },
  zoom_classes: {
    yoga: true,
    fr: "Cours en ligne sur Zoom",
    en: "Live Zoom classes",
  },
  private_classes: {
    yoga: true,
    fr: "Cours privés",
    en: "Private sessions",
  },
  workshops: {
    yoga: true,
    fr: "Stages",
    en: "Workshops",
  },
  photography: {
    yoga: false,
    fr: "Photographie",
    en: "Photography",
  },
  other: {
    yoga: false,
    fr: "Autre",
    en: "Other",
  },
};

const LEVEL_CONFIG_ = {
  beginner: { fr: "Débutant·e", en: "Beginner" },
  intermediate: { fr: "Intermédiaire", en: "Intermediate" },
  advanced: { fr: "Avancé·e", en: "Advanced" },
  unsure: { fr: "Je ne sais pas", en: "Not sure" },
};

const LOCAL_PART_RE_ = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const DOMAIN_LABEL_RE_ = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;
const TLD_RE_ = /^(?:[A-Za-z]{2,}|xn--[A-Za-z0-9-]{2,})$/;
const PHONE_CHARS_RE_ = /^[+\d\s().-]+$/;

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function sanitizeSingleLine_(value) {
  return String(value === undefined || value === null ? "" : value)
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isValidEmail_(value) {
  const raw = String(value === undefined || value === null ? "" : value);
  if (/[\r\n]/.test(raw)) return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > LIMITS_.emailMax) return false;

  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0 || atIndex !== trimmed.lastIndexOf("@")) return false;

  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  if (!local || local.length > 64 || !domain || domain.length > 253) return false;
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  if (!LOCAL_PART_RE_.test(local)) return false;

  const labels = domain.split(".");
  if (labels.length < 2) return false;
  for (let i = 0; i < labels.length; i += 1) {
    if (!DOMAIN_LABEL_RE_.test(labels[i])) return false;
  }
  return TLD_RE_.test(labels[labels.length - 1]);
}

function isValidOptionalPhone_(value) {
  const raw = String(value === undefined || value === null ? "" : value);
  if (/[\r\n]/.test(raw)) return false;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.length > LIMITS_.phoneMaxLen) return false;
  if (!PHONE_CHARS_RE_.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "").length;
  return digits >= LIMITS_.phoneMinDigits && digits <= LIMITS_.phoneMaxDigits;
}

function validatePayload_(data) {
  const fields = {};

  const name = sanitizeSingleLine_(data.name);
  if (!name) {
    fields.name = "required";
  } else if (name.length < LIMITS_.nameMin) {
    fields.name = "too_short";
  } else if (name.length > LIMITS_.nameMax) {
    fields.name = "too_long";
  }

  const theme = String(data.theme || "").trim();
  const themeEntry = Object.prototype.hasOwnProperty.call(THEME_CONFIG_, theme)
    ? THEME_CONFIG_[theme]
    : null;
  if (!theme) {
    fields.theme = "required";
  } else if (!themeEntry) {
    fields.theme = "invalid";
  }

  let level = "";
  if (themeEntry && themeEntry.yoga) {
    level = String(data.level || "").trim();
    if (!level) {
      fields.level = "required";
    } else if (!Object.prototype.hasOwnProperty.call(LEVEL_CONFIG_, level)) {
      fields.level = "invalid";
    }
  }

  const subject = sanitizeSingleLine_(data.subject);
  if (!subject) {
    fields.subject = "required";
  } else if (subject.length < LIMITS_.subjectMin) {
    fields.subject = "too_short";
  } else if (subject.length > LIMITS_.subjectMax) {
    fields.subject = "too_long";
  }

  const message = String(data.message === undefined || data.message === null ? "" : data.message).trim();
  if (!message) {
    fields.message = "required";
  } else if (message.length < LIMITS_.messageMin) {
    fields.message = "too_short";
  } else if (message.length > LIMITS_.messageMax) {
    fields.message = "too_long";
  }

  const emailRaw = String(data.email === undefined || data.email === null ? "" : data.email);
  const emailTrimmed = emailRaw.trim();
  if (!emailTrimmed) {
    fields.email = "required";
  } else if (emailTrimmed.length > LIMITS_.emailMax) {
    fields.email = "too_long";
  } else if (!isValidEmail_(emailRaw)) {
    fields.email = "invalid";
  }

  if (!isValidOptionalPhone_(data.phone)) {
    fields.phone = "invalid";
  }

  const lang = data.lang === "en" ? "en" : "fr";

  return {
    valid: Object.keys(fields).length === 0,
    fields: fields,
    clean: {
      name: name,
      theme: theme,
      themeEntry: themeEntry,
      level: level,
      subject: subject,
      message: message,
      email: emailTrimmed,
      phone: sanitizeSingleLine_(data.phone),
      lang: lang,
    },
  };
}

function hashEmail_(email) {
  const bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(email || "").trim().toLowerCase()
  );
  return Utilities.base64EncodeWebSafe(bytes).slice(0, 24);
}

function hourBucketKey_() {
  return "cf_hour_" + Math.floor(Date.now() / 3600000);
}

function checkRateLimit_(email) {
  const cache = CacheService.getScriptCache();
  const emailKey = "cf_email_" + hashEmail_(email);
  if (cache.get(emailKey)) {
    return false;
  }

  const hourCount = parseInt(cache.get(hourBucketKey_()) || "0", 10);
  if (hourCount >= MAX_PER_HOUR) {
    return false;
  }

  return true;
}

function recordRateLimit_(email) {
  const cache = CacheService.getScriptCache();
  const emailKey = "cf_email_" + hashEmail_(email);
  cache.put(emailKey, "1", EMAIL_COOLDOWN_SECONDS);

  const hourKey = hourBucketKey_();
  const hourCount = parseInt(cache.get(hourKey) || "0", 10);
  cache.put(hourKey, String(hourCount + 1), 3700);
}

function formatEmailBody_(clean) {
  const lang = clean.lang;
  const themeLabel = clean.themeEntry[lang];
  const lines = [
    "Nouveau message reçu depuis le formulaire de contact du site :",
    "",
    "Langue : " + (lang === "en" ? "Anglais (EN)" : "Français (FR)"),
    "Nom : " + clean.name,
    "E-mail : " + clean.email,
  ];

  if (clean.phone) {
    lines.push("Téléphone : " + clean.phone);
  }

  lines.push("Thème : " + themeLabel);

  if (clean.themeEntry.yoga && clean.level) {
    const levelEntry = LEVEL_CONFIG_[clean.level];
    lines.push("Niveau : " + (levelEntry ? levelEntry[lang] : clean.level));
  }

  lines.push("Sujet : " + clean.subject);
  lines.push("");
  lines.push("Message :");
  lines.push("----------------------------------------");
  lines.push(clean.message);
  lines.push("----------------------------------------");

  return lines.join("\n");
}

function resolveRecipient_() {
  const configured = String(RECIPIENT_EMAIL || "").trim();
  if (configured) return configured;
  try {
    return String(Session.getEffectiveUser().getEmail() || "").trim();
  } catch (_err) {
    return "";
  }
}

function doPost(e) {
  const lock = typeof LockService !== "undefined" ? LockService.getScriptLock() : null;
  let lockAcquired = false;

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, code: "invalid_request", message: "Missing body" });
    }

    let data;
    try {
      data = JSON.parse(e.postData.contents);
    } catch (_parseErr) {
      return jsonResponse_({ ok: false, code: "invalid_request", message: "Invalid JSON" });
    }

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return jsonResponse_({ ok: false, code: "invalid_request", message: "Invalid payload" });
    }

    // Honeypot: silently succeed without sending email so bots do not retry.
    if (String(data.website || "").trim() !== "") {
      return jsonResponse_({ ok: true });
    }

    // Minimum human fill duration check.
    const elapsedMs = Number(data.elapsedMs);
    if (!Number.isFinite(elapsedMs) || elapsedMs < MIN_ELAPSED_MS) {
      return jsonResponse_({ ok: false, code: "too_fast" });
    }

    const validation = validatePayload_(data);
    if (!validation.valid) {
      return jsonResponse_({
        ok: false,
        code: "validation_error",
        fields: validation.fields,
      });
    }

    const recipient = resolveRecipient_();
    if (!recipient || !isValidEmail_(recipient)) {
      return jsonResponse_({ ok: false, code: "server_error" });
    }

    if (lock) {
      lockAcquired = lock.tryLock(5000);
      if (!lockAcquired) {
        return jsonResponse_({ ok: false, code: "rate_limited" });
      }
    }

    if (!checkRateLimit_(validation.clean.email)) {
      return jsonResponse_({ ok: false, code: "rate_limited" });
    }

    const themeLabel = validation.clean.themeEntry[validation.clean.lang];
    const subjectLine = sanitizeSingleLine_(
      "[Contact · " + themeLabel + "] " + validation.clean.subject
    );

    MailApp.sendEmail({
      to: recipient,
      replyTo: validation.clean.email,
      name: validation.clean.name,
      subject: subjectLine,
      body: formatEmailBody_(validation.clean),
    });

    recordRateLimit_(validation.clean.email);

    return jsonResponse_({ ok: true });
  } catch (_err) {
    return jsonResponse_({ ok: false, code: "server_error" });
  } finally {
    if (lock && lockAcquired) {
      lock.releaseLock();
    }
  }
}
