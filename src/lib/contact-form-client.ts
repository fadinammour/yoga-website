import {
  ALL_FIELD_NAMES,
  CONTACT_LIMITS,
  buildSubmissionPayload,
  getVisibleFieldNames,
  isYogaTheme,
  resolvePreselectedTheme,
  validateContactForm,
} from "./contact-form-core.mjs";

export type FieldName = "name" | "theme" | "level" | "subject" | "message" | "email" | "phone";

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export interface ContactClientCopy {
  submitLabel: string;
  submittingLabel: string;
  successTitle: string;
  successBody: string;
  errorGeneric: string;
  errorRateLimited: string;
  errorTooFast: string;
  errorUnavailable: string;
  errors: {
    nameRequired: string;
    nameTooShort: string;
    nameTooLong: string;
    themeRequired: string;
    levelRequired: string;
    subjectRequired: string;
    subjectTooShort: string;
    subjectTooLong: string;
    messageRequired: string;
    messageTooShort: string;
    messageTooLong: string;
    emailRequired: string;
    emailInvalid: string;
    phoneInvalid: string;
  };
}

interface ServerResponse {
  ok?: boolean;
  code?: string;
  fields?: Partial<Record<FieldName, string>>;
}

interface FormElements {
  fields: Record<FieldName, FormControl>;
  errorNodes: Record<FieldName, HTMLElement>;
  levelWrapper: HTMLElement;
  website: HTMLInputElement;
  submitBtn: HTMLButtonElement;
  statusBox: HTMLElement;
}

const REQUEST_TIMEOUT_MS = 20_000;
const FIELD_NAMES = ALL_FIELD_NAMES as readonly FieldName[];

const ERROR_COPY_KEYS: Record<FieldName, Record<string, keyof ContactClientCopy["errors"]>> = {
  name: { required: "nameRequired", too_short: "nameTooShort", too_long: "nameTooLong" },
  theme: { required: "themeRequired", invalid: "themeRequired" },
  level: { required: "levelRequired", invalid: "levelRequired" },
  subject: { required: "subjectRequired", too_short: "subjectTooShort", too_long: "subjectTooLong" },
  message: { required: "messageRequired", too_short: "messageTooShort", too_long: "messageTooLong" },
  email: { required: "emailRequired", invalid: "emailInvalid", too_long: "emailInvalid" },
  phone: { invalid: "phoneInvalid" },
};

function resolveElements(form: HTMLFormElement): FormElements | null {
  const byId = <T extends HTMLElement>(id: string): T | null =>
    form.querySelector<T>(`#${id}`);

  const name = byId<HTMLInputElement>("contact-name");
  const theme = byId<HTMLSelectElement>("contact-theme");
  const level = byId<HTMLSelectElement>("contact-level");
  const subject = byId<HTMLInputElement>("contact-subject");
  const message = byId<HTMLTextAreaElement>("contact-message");
  const email = byId<HTMLInputElement>("contact-email");
  const phone = byId<HTMLInputElement>("contact-phone");
  const levelWrapper = byId<HTMLElement>("contact-level-field");
  const website = byId<HTMLInputElement>("contact-hp");
  const submitBtn = byId<HTMLButtonElement>("contact-submit");
  const statusBox = byId<HTMLElement>("contact-status");

  if (
    !name ||
    !theme ||
    !level ||
    !subject ||
    !message ||
    !email ||
    !phone ||
    !levelWrapper ||
    !website ||
    !submitBtn ||
    !statusBox
  ) {
    return null;
  }

  const errorNodes = {} as Record<FieldName, HTMLElement>;
  for (const field of FIELD_NAMES) {
    const node = byId<HTMLElement>(`contact-${field}-error`);
    if (!node) return null;
    errorNodes[field] = node;
  }

  return {
    fields: { name, theme, level, subject, message, email, phone },
    errorNodes,
    levelWrapper,
    website,
    submitBtn,
    statusBox,
  };
}

function getErrorMessage(copy: ContactClientCopy, field: FieldName, code: string): string {
  const key = ERROR_COPY_KEYS[field]?.[code];
  return key ? copy.errors[key] : copy.errorGeneric;
}

async function postContactPayload(
  endpoint: string,
  payload: ReturnType<typeof buildSubmissionPayload>
): Promise<{ ok: boolean; data: ServerResponse }> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
      signal: controller.signal,
    });

    let data: ServerResponse = {};
    try {
      data = (await response.json()) as ServerResponse;
    } catch {
      data = {};
    }

    return { ok: response.ok, data };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function initContactForm(form: HTMLFormElement, copy: ContactClientCopy): void {
  const els = resolveElements(form);
  if (!els) return;

  const endpoint = (form.dataset.endpoint || "").trim();
  const lang = form.dataset.lang === "en" ? "en" : "fr";
  const loadedAt = Date.now();
  const touched = new Set<FieldName>();

  function readValues() {
    return {
      name: els!.fields.name.value,
      theme: els!.fields.theme.value,
      level: els!.fields.level.value,
      subject: els!.fields.subject.value,
      message: els!.fields.message.value,
      email: els!.fields.email.value,
      phone: els!.fields.phone.value,
      website: els!.website.value,
    };
  }

  function setFieldError(field: FieldName, message: string) {
    const control = els!.fields[field];
    const errNode = els!.errorNodes[field];
    if (message) {
      control.setAttribute("aria-invalid", "true");
      errNode.textContent = message;
      errNode.classList.remove("hidden");
    } else {
      control.removeAttribute("aria-invalid");
      errNode.textContent = "";
      errNode.classList.add("hidden");
    }
  }

  function clearStatus() {
    els!.statusBox.className = "text-sm leading-relaxed";
    els!.statusBox.textContent = "";
  }

  function showStatus(kind: "success" | "error", title: string, detail?: string) {
    els!.statusBox.className =
      kind === "success"
        ? "surface-accent p-4 text-sm leading-relaxed text-[var(--color-ink)]"
        : "surface-warm p-4 text-sm leading-relaxed text-[var(--color-ink)]";
    els!.statusBox.textContent = "";

    if (detail) {
      const heading = document.createElement("p");
      heading.className = "font-editorial font-semibold text-base text-[var(--color-ink)]";
      heading.textContent = title;
      const body = document.createElement("p");
      body.className = "mt-1 text-[var(--color-muted)]";
      body.textContent = detail;
      els!.statusBox.append(heading, body);
      return;
    }

    const body = document.createElement("p");
    body.textContent = title;
    els!.statusBox.append(body);
  }

  function syncLevelVisibility() {
    const wasHidden = els!.levelWrapper.classList.contains("hidden");
    const showLevel = isYogaTheme(els!.fields.theme.value);
    const levelControl = els!.fields.level;

    if (showLevel) {
      els!.levelWrapper.classList.remove("hidden");
      levelControl.disabled = false;
      levelControl.required = true;
      if (wasHidden) {
        touched.delete("level");
        setFieldError("level", "");
      }
      return;
    }

    els!.levelWrapper.classList.add("hidden");
    levelControl.disabled = true;
    levelControl.required = false;
    levelControl.value = "";
    touched.delete("level");
    setFieldError("level", "");
  }

  function renderErrors(
    errors: Partial<Record<FieldName, string>>,
    onlyTouched: boolean
  ): FieldName | null {
    let firstInvalid: FieldName | null = null;
    for (const field of FIELD_NAMES) {
      if (onlyTouched && !touched.has(field)) continue;
      const code = errors[field];
      if (code) {
        setFieldError(field, getErrorMessage(copy, field, code));
        if (!firstInvalid) firstInvalid = field;
      } else {
        setFieldError(field, "");
      }
    }
    return firstInvalid;
  }

  function revalidateTouched() {
    const { errors } = validateContactForm(readValues());
    renderErrors(errors, true);
  }

  function resetFormState() {
    form.reset();
    touched.clear();
    for (const field of FIELD_NAMES) {
      setFieldError(field, "");
    }
    syncLevelVisibility();
  }

  function handleServerResponse(ok: boolean, data: ServerResponse) {
    if (ok && data.ok === true) {
      resetFormState();
      showStatus("success", copy.successTitle, copy.successBody);
      return;
    }

    if (data.code === "validation_error" && data.fields) {
      const firstInvalid = renderErrors(data.fields, false);
      if (firstInvalid) {
        els!.fields[firstInvalid].focus();
      } else {
        showStatus("error", copy.errorGeneric);
      }
      return;
    }

    if (data.code === "rate_limited") {
      showStatus("error", copy.errorRateLimited);
    } else if (data.code === "too_fast") {
      showStatus("error", copy.errorTooFast);
    } else {
      showStatus("error", copy.errorGeneric);
    }
  }

  els.fields.theme.addEventListener("change", () => {
    touched.add("theme");
    syncLevelVisibility();
    revalidateTouched();
  });

  for (const field of FIELD_NAMES) {
    const control = els.fields[field];
    control.addEventListener("blur", () => {
      touched.add(field);
      revalidateTouched();
    });
    control.addEventListener("input", () => {
      if (touched.has(field)) revalidateTouched();
    });
  }

  if (!els.fields.theme.value && typeof window !== "undefined") {
    const preselected = resolvePreselectedTheme(window.location.search);
    if (preselected) {
      els.fields.theme.value = preselected;
    }
  }

  syncLevelVisibility();

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearStatus();

    const values = readValues();
    const { valid, errors } = validateContactForm(values);

    for (const field of getVisibleFieldNames(values.theme) as FieldName[]) {
      touched.add(field);
    }

    const firstInvalid = renderErrors(errors, false);
    if (!valid) {
      if (firstInvalid) els.fields[firstInvalid].focus();
      return;
    }

    if (!endpoint) {
      showStatus("error", copy.errorUnavailable);
      return;
    }

    const elapsedMs = Date.now() - loadedAt;
    if (elapsedMs < CONTACT_LIMITS.minElapsedMs) {
      showStatus("error", copy.errorTooFast);
      return;
    }

    els.submitBtn.disabled = true;
    els.submitBtn.textContent = copy.submittingLabel;

    try {
      const payload = buildSubmissionPayload(values, { lang, elapsedMs });
      const result = await postContactPayload(endpoint, payload);
      handleServerResponse(result.ok, result.data);
    } catch {
      showStatus("error", copy.errorGeneric);
    } finally {
      els.submitBtn.disabled = false;
      els.submitBtn.textContent = copy.submitLabel;
    }
  });
}
