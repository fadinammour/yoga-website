/**
 * Pure contact form schema, validation, and payload builder.
 * Shared between ContactView.astro client code and Node unit tests.
 */

export const CONTACT_THEMES = Object.freeze([
  Object.freeze({ id: "studio_classes", yoga: true }),
  Object.freeze({ id: "zoom_classes", yoga: true }),
  Object.freeze({ id: "private_classes", yoga: true }),
  Object.freeze({ id: "other", yoga: false }),
]);

export const CONTACT_LEVELS = Object.freeze([
  Object.freeze({ id: "beginner" }),
  Object.freeze({ id: "intermediate" }),
  Object.freeze({ id: "advanced" }),
  Object.freeze({ id: "unsure" }),
]);

export const ALL_FIELD_NAMES = Object.freeze([
  "name",
  "theme",
  "level",
  "subject",
  "message",
  "email",
  "phone",
]);

export const CONTACT_LIMITS = Object.freeze({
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
  minElapsedMs: 2500,
});

const THEME_MAP = new Map(CONTACT_THEMES.map((item) => [item.id, item]));
const LEVEL_SET = new Set(CONTACT_LEVELS.map((item) => item.id));

const LOCAL_PART_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const DOMAIN_LABEL_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;
const TLD_RE = /^(?:[A-Za-z]{2,}|xn--[A-Za-z0-9-]{2,})$/;
const PHONE_CHARS_RE = /^[+\d\s().-]+$/;

function validateTextLength(value, min, max) {
  if (!value) return "required";
  if (value.length < min) return "too_short";
  if (value.length > max) return "too_long";
  return null;
}

export function isYogaTheme(theme) {
  const entry = THEME_MAP.get(String(theme ?? "").trim());
  return Boolean(entry && entry.yoga);
}

export function resolvePreselectedTheme(search) {
  const params = new URLSearchParams(String(search ?? ""));
  const candidate = String(params.get("theme") ?? "").trim();
  return THEME_MAP.has(candidate) ? candidate : "";
}

export function getVisibleFieldNames(theme) {
  return isYogaTheme(theme)
    ? [...ALL_FIELD_NAMES]
    : ALL_FIELD_NAMES.filter((field) => field !== "level");
}

export function sanitizeSingleLine(value) {
  return String(value ?? "")
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isValidEmail(email) {
  const raw = String(email ?? "");
  if (/[\r\n]/.test(raw)) return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > CONTACT_LIMITS.emailMax) return false;

  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0 || atIndex !== trimmed.lastIndexOf("@")) return false;

  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  if (!local || local.length > 64 || !domain || domain.length > 253) return false;
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  if (!LOCAL_PART_RE.test(local)) return false;

  const labels = domain.split(".");
  if (labels.length < 2) return false;
  for (const label of labels) {
    if (!DOMAIN_LABEL_RE.test(label)) return false;
  }
  return TLD_RE.test(labels[labels.length - 1]);
}

export function isValidOptionalPhone(phone) {
  const raw = String(phone ?? "");
  if (/[\r\n]/.test(raw)) return false;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.length > CONTACT_LIMITS.phoneMaxLen) return false;
  if (!PHONE_CHARS_RE.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "").length;
  return digits >= CONTACT_LIMITS.phoneMinDigits && digits <= CONTACT_LIMITS.phoneMaxDigits;
}

export function validateContactForm(input = {}) {
  const errors = {};

  const nameError = validateTextLength(
    sanitizeSingleLine(input.name),
    CONTACT_LIMITS.nameMin,
    CONTACT_LIMITS.nameMax
  );
  if (nameError) errors.name = nameError;

  const theme = String(input.theme ?? "").trim();
  if (!theme) {
    errors.theme = "required";
  } else if (!THEME_MAP.has(theme)) {
    errors.theme = "invalid";
  }

  if (isYogaTheme(theme)) {
    const level = String(input.level ?? "").trim();
    if (!level) {
      errors.level = "required";
    } else if (!LEVEL_SET.has(level)) {
      errors.level = "invalid";
    }
  }

  const subjectError = validateTextLength(
    sanitizeSingleLine(input.subject),
    CONTACT_LIMITS.subjectMin,
    CONTACT_LIMITS.subjectMax
  );
  if (subjectError) errors.subject = subjectError;

  const messageError = validateTextLength(
    String(input.message ?? "").trim(),
    CONTACT_LIMITS.messageMin,
    CONTACT_LIMITS.messageMax
  );
  if (messageError) errors.message = messageError;

  const emailRaw = String(input.email ?? "");
  const emailTrimmed = emailRaw.trim();
  if (!emailTrimmed) {
    errors.email = "required";
  } else if (emailTrimmed.length > CONTACT_LIMITS.emailMax) {
    errors.email = "too_long";
  } else if (!isValidEmail(emailRaw)) {
    errors.email = "invalid";
  }

  if (!isValidOptionalPhone(input.phone)) {
    errors.phone = "invalid";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildSubmissionPayload(input = {}, meta = {}) {
  const theme = String(input.theme ?? "").trim();
  const level = isYogaTheme(theme) ? String(input.level ?? "").trim() : "";
  const rawElapsed = Number(meta.elapsedMs);
  const elapsedMs = Number.isFinite(rawElapsed) && rawElapsed > 0 ? Math.round(rawElapsed) : 0;

  return {
    name: sanitizeSingleLine(input.name),
    theme,
    level,
    subject: sanitizeSingleLine(input.subject),
    message: String(input.message ?? "").trim(),
    email: sanitizeSingleLine(input.email),
    phone: sanitizeSingleLine(input.phone),
    website: String(input.website ?? "").trim(),
    lang: meta.lang === "en" ? "en" : "fr",
    elapsedMs,
  };
}
