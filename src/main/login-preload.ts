// Isolated world only. No page-facing bridge, submission hooks or password collection.
import { ipcRenderer } from "electron";
function visible(el: HTMLInputElement) {
  const box = el.getBoundingClientRect();
  return (
    !el.disabled &&
    !el.readOnly &&
    !el.closest("[inert],[hidden],[aria-hidden=true]") &&
    el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
    box.width > 15 &&
    box.height > 8 &&
    box.top < innerHeight &&
    box.bottom > 0 &&
    box.left < innerWidth &&
    box.right > 0
  );
}
function loginFields() {
  if (
    document.visibilityState !== "visible" ||
    !document.hasFocus() ||
    window.top !== window ||
    location.protocol !== "https:"
  )
    return;
  if (
    /register|sign[-_]?up|reset[-_]?password|change[-_]?password|forgot[-_]?password/i.test(
      location.pathname,
    )
  )
    return;
  const matches: HTMLInputElement[][] = [];
  for (const form of Array.from(document.forms)) {
    if (form.querySelectorAll('input[type="password"]').length !== 1) continue;
    if (
      Array.from(form.querySelectorAll("[formaction]")).some(
        (el) =>
          new URL(el.getAttribute("formaction")!, location.href).origin !==
          location.origin,
      )
    )
      continue;
    if (
      form.action &&
      new URL(form.action, location.href).origin !== location.origin
    )
      continue;
    if (
      form.querySelector(
        '[autocomplete*="new-password"],[autocomplete*="one-time-code"]',
      )
    )
      continue;
    const inputs = Array.from(form.querySelectorAll("input")).filter(
      (i) => i.form === form && visible(i),
    );
    const pw = inputs.filter((i) => i.type === "password");
    const user = inputs.filter(
      (i) =>
        ["email", "text", "tel"].includes(i.type) &&
        /email|user|login|phone|identifier|account/i.test(
          [
            i.type,
            i.name,
            i.id,
            i.autocomplete,
            i.getAttribute("aria-label"),
          ].join(" "),
        ),
    );
    if (
      pw.length !== 1 ||
      user.length !== 1 ||
      pw[0].value.length ||
      /otp|pin|code|confirm|repeat/i.test(pw[0].name)
    )
      continue;
    if (
      !pw[0].autocomplete.includes("current-password") &&
      !/login|sign[-_]?in|auth/i.test(
        location.pathname + " " + form.id + " " + form.action,
      )
    )
      continue;
    matches.push([user[0], pw[0]]);
  }
  return matches.length === 1 ? matches[0] : undefined;
}
function fill(field: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set?.call(field, value);
  field.dispatchEvent(new Event("input", { bubbles: true }));
  field.dispatchEvent(new Event("change", { bubbles: true }));
}
if (process.isMainFrame && location.protocol === "https:") {
  let handled: HTMLInputElement | undefined,
    busy = false;
  const check = async () => {
    if (busy || (handled?.isConnected && handled.type === "password")) return;
    const pair = loginFields();
    if (!pair || pair[1] === handled) return;
    const [user, pass] = pair,
      href = location.href;
    busy = true;
    try {
      const result = await ipcRenderer.invoke("login-form");
      if (result?.retry) return;
      handled = pass;
      if (!result?.password || location.href !== href) return;
      // A native dialog may still be returning focus to the service.
      for (let i = 0; i < 20 && !document.hasFocus(); i++)
        await new Promise((r) => setTimeout(r, 50));
      const current = loginFields();
      if (
        location.href !== href ||
        current?.[0] !== user ||
        current[1] !== pass ||
        (user.value && user.value !== result.user)
      )
        return;
      if (!user.value) fill(user, result.user);
      if (
        location.href === href &&
        loginFields()?.[1] === pass &&
        user.value === result.user
      )
        fill(pass, result.password);
    } finally {
      busy = false;
    }
  };
  const scan = () => {
    void check().catch(() => {});
  };
  window.addEventListener("focus", scan);
  window.addEventListener("DOMContentLoaded", scan);
  setInterval(() => {
    if (document.hasFocus() && document.visibilityState === "visible") scan();
  }, 1200);
}
