import test from "node:test";
import assert from "node:assert/strict";
import {
  CONTACT_THEMES,
  CONTACT_LEVELS,
  CONTACT_LIMITS,
  isYogaTheme,
  getVisibleFieldNames,
  sanitizeSingleLine,
  isValidEmail,
  isValidOptionalPhone,
  validateContactForm,
  buildSubmissionPayload,
  resolvePreselectedTheme,
} from "../src/lib/contact-form-core.mjs";

const VALID_YOGA_INPUT = {
  name: "Claire Moreau",
  theme: "zoom_classes",
  level: "unsure",
  subject: "Horaires cours Zoom",
  message:
    "Bonjour, j'ai 68 ans avec une légère sensibilité aux genoux et je souhaite essayer un cours sur Zoom.",
  email: "claire.moreau+yoga@example.fr",
  phone: "+33 6 12 34 56 78",
  website: "",
};

test("CONTACT_THEMES, CONTACT_LEVELS, and isYogaTheme define canonical options without senior, photography, or workshops", () => {
  assert.deepEqual(
    CONTACT_THEMES.map((t) => t.id),
    [
      "studio_classes",
      "zoom_classes",
      "private_classes",
      "other",
    ]
  );
  assert.deepEqual(
    CONTACT_LEVELS.map((l) => l.id),
    ["beginner", "intermediate", "advanced", "unsure"]
  );

  assert.equal(isYogaTheme("studio_classes"), true);
  assert.equal(isYogaTheme("zoom_classes"), true);
  assert.equal(isYogaTheme("private_classes"), true);
  assert.equal(isYogaTheme("workshops"), false);
  assert.equal(isYogaTheme("other"), false);
  assert.equal(isYogaTheme("photography"), false);
  assert.equal(isYogaTheme(""), false);
  assert.equal(isYogaTheme("unknown"), false);
});

test("validateContactForm accepts valid yoga submission and requires valid level", () => {
  const ok = validateContactForm(VALID_YOGA_INPUT);
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});

  const missingLevel = validateContactForm({ ...VALID_YOGA_INPUT, level: "" });
  assert.equal(missingLevel.valid, false);
  assert.equal(missingLevel.errors.level, "required");

  const removedSenior = validateContactForm({ ...VALID_YOGA_INPUT, level: "senior" });
  assert.equal(removedSenior.valid, false);
  assert.equal(removedSenior.errors.level, "invalid");

  const removedPhotoTheme = validateContactForm({
    ...VALID_YOGA_INPUT,
    theme: "photography",
    level: "",
  });
  assert.equal(removedPhotoTheme.valid, false);
  assert.equal(removedPhotoTheme.errors.theme, "invalid");

  const removedWorkshopsTheme = validateContactForm({
    ...VALID_YOGA_INPUT,
    theme: "workshops",
    level: "beginner",
  });
  assert.equal(removedWorkshopsTheme.valid, false);
  assert.equal(removedWorkshopsTheme.errors.theme, "invalid");
});

test("non-yoga themes do not require level and buildSubmissionPayload strips stale level", () => {
  const otherValid = validateContactForm({
    ...VALID_YOGA_INPUT,
    theme: "other",
    level: "",
  });
  assert.equal(otherValid.valid, true);

  const staleLevelValid = validateContactForm({
    ...VALID_YOGA_INPUT,
    theme: "other",
    level: "intermediate",
  });
  assert.equal(staleLevelValid.valid, true);

  const otherPayload = buildSubmissionPayload(
    { ...VALID_YOGA_INPUT, theme: "other", level: "advanced" },
    { lang: "en", elapsedMs: 4100 }
  );
  assert.equal(otherPayload.level, "");
  assert.equal(otherPayload.lang, "en");
});

test("isValidEmail and sanitizeSingleLine reject TLD-less emails and strip CR/LF", () => {
  assert.equal(isValidEmail("susana.v+yoga@example.fr"), true);
  assert.equal(isValidEmail("alice@sub.domain.co.uk"), true);

  assert.equal(isValidEmail(""), false);
  assert.equal(isValidEmail("foo"), false);
  assert.equal(isValidEmail("user@localhost"), false);
  assert.equal(isValidEmail("a@b.c"), false);
  assert.equal(isValidEmail("user@example.com\r\nBcc: evil@example.com"), false);
  assert.equal(isValidEmail(`${"a".repeat(250)}@example.com`), false);

  assert.equal(
    sanitizeSingleLine("  Hello\r\nBcc: evil@example.com  "),
    "Hello Bcc: evil@example.com"
  );

  const payload = buildSubmissionPayload(
    {
      ...VALID_YOGA_INPUT,
      name: "Claire\r\nMoreau",
      subject: "Question\nCours",
    },
    { lang: "fr", elapsedMs: 3000 }
  );
  assert.equal(payload.name, "Claire Moreau");
  assert.equal(payload.subject, "Question Cours");
});

test("isValidOptionalPhone accepts French and international formats and rejects garbage", () => {
  assert.equal(isValidOptionalPhone(""), true);
  assert.equal(isValidOptionalPhone("   "), true);
  assert.equal(isValidOptionalPhone("+33 6 12 34 56 78"), true);
  assert.equal(isValidOptionalPhone("+47 412 34 567"), true);
  assert.equal(isValidOptionalPhone("(212) 555-0199"), true);
  assert.equal(isValidOptionalPhone("06.12.34.56.78"), true);

  assert.equal(isValidOptionalPhone("call me"), false);
  assert.equal(isValidOptionalPhone("12345"), false);
  assert.equal(isValidOptionalPhone("+1234567890123456"), false);
  assert.equal(isValidOptionalPhone("+33 6 12 34 56 78 90 12 34 56 78 90"), false);
});

test("validateContactForm enforces required fields and length bounds", () => {
  const empty = validateContactForm({
    name: "",
    theme: "",
    level: "",
    subject: "",
    message: "",
    email: "",
    phone: "",
  });
  assert.equal(empty.valid, false);
  assert.equal(empty.errors.name, "required");
  assert.equal(empty.errors.theme, "required");
  assert.equal(empty.errors.level, undefined);
  assert.equal(empty.errors.subject, "required");
  assert.equal(empty.errors.message, "required");
  assert.equal(empty.errors.email, "required");
  assert.equal(empty.errors.phone, undefined);

  const tooShort = validateContactForm({
    ...VALID_YOGA_INPUT,
    name: "A",
    subject: "Hi",
    message: "Court",
    phone: "abc",
  });
  assert.equal(tooShort.valid, false);
  assert.equal(tooShort.errors.name, "too_short");
  assert.equal(tooShort.errors.subject, "too_short");
  assert.equal(tooShort.errors.message, "too_short");
  assert.equal(tooShort.errors.phone, "invalid");

  const tooLong = validateContactForm({
    ...VALID_YOGA_INPUT,
    name: "A".repeat(CONTACT_LIMITS.nameMax + 1),
    subject: "S".repeat(CONTACT_LIMITS.subjectMax + 1),
    message: "M".repeat(CONTACT_LIMITS.messageMax + 1),
    email: `${"e".repeat(250)}@example.com`,
  });
  assert.equal(tooLong.valid, false);
  assert.equal(tooLong.errors.name, "too_long");
  assert.equal(tooLong.errors.subject, "too_long");
  assert.equal(tooLong.errors.message, "too_long");
  assert.equal(tooLong.errors.email, "too_long");
});

test("buildSubmissionPayload preserves honeypot, normalizes lang and elapsedMs", () => {
  const payload = buildSubmissionPayload(
    {
      ...VALID_YOGA_INPUT,
      email: "  Claire@Example.FR ",
      phone: "  +33 6 12 34 56 78 ",
      website: "https://bot.invalid",
    },
    { lang: "de", elapsedMs: -50 }
  );
  assert.equal(payload.email, "Claire@Example.FR");
  assert.equal(payload.phone, "+33 6 12 34 56 78");
  assert.equal(payload.website, "https://bot.invalid");
  assert.equal(payload.lang, "fr");
  assert.equal(payload.elapsedMs, 0);
  assert.equal(CONTACT_LIMITS.minElapsedMs, 2500);
});

test("isValidEmail rejects trailing punctuation, double dots, and malformed domain labels", () => {
  assert.equal(isValidEmail("user@xn--bcher-kva.example"), true);

  assert.equal(isValidEmail("alice@gmail.com,"), false);
  assert.equal(isValidEmail("alice@gmail..com"), false);
  assert.equal(isValidEmail("alice@example.com;foo"), false);
  assert.equal(isValidEmail(".alice@example.com"), false);
  assert.equal(isValidEmail("alice.@example.com"), false);
  assert.equal(isValidEmail("alice..bob@example.com"), false);
  assert.equal(isValidEmail("alice@-example.com"), false);
  assert.equal(isValidEmail("alice@example-.com"), false);
  assert.equal(isValidEmail("alice@example.123"), false);
});

test("getVisibleFieldNames omits level unless a yoga theme is selected", () => {
  assert.equal(getVisibleFieldNames("").includes("level"), false);
  assert.equal(getVisibleFieldNames("photography").includes("level"), false);
  assert.equal(getVisibleFieldNames("other").includes("level"), false);
  assert.equal(getVisibleFieldNames("zoom_classes").includes("level"), true);
  assert.equal(getVisibleFieldNames("studio_classes").includes("level"), true);
});

test("resolvePreselectedTheme accepts canonical themes and rejects unknown or legacy values", () => {
  assert.equal(resolvePreselectedTheme("?theme=zoom_classes"), "zoom_classes");
  assert.equal(resolvePreselectedTheme("?theme=private_classes"), "private_classes");
  assert.equal(resolvePreselectedTheme("theme=studio_classes&utm=home"), "studio_classes");
  assert.equal(resolvePreselectedTheme("?theme=other"), "other");
  assert.equal(resolvePreselectedTheme("?theme=photography"), "");
  assert.equal(resolvePreselectedTheme("?theme=workshops"), "");
  assert.equal(resolvePreselectedTheme("?theme=<script>"), "");
  assert.equal(resolvePreselectedTheme(""), "");
});
