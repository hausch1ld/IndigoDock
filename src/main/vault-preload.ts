import { ipcRenderer } from "electron";
ipcRenderer.once("vault-init", (_event, d) => {
  const t = (en: string, de: string) => (d.de ? de : en);
  const style = document.createElement("style");
  style.textContent =
    "*{box-sizing:border-box}body{margin:0;padding:24px;color:#eef3f6;font:15px Segoe UI;background:" +
    d.bg +
    "}h2{font-size:21px;margin:0 0 8px}p{color:#c0cdd4;overflow-wrap:anywhere;margin:8px 0 14px}input{display:block;width:100%;margin:5px 0 12px;padding:10px;font:inherit;color:white;border:1px solid #536571;border-radius:8px;background:#151b20}button{border:1px solid #536571;border-radius:8px;padding:10px 12px;background:transparent;color:inherit;font:inherit}button:last-child{background:" +
    d.accent +
    ";color:#101416}footer{display:flex;justify-content:space-between;gap:8px;margin-top:20px}";
  document.head.append(style);
  const add = (tag: string, s: string, parent: HTMLElement = document.body) => {
    const e = document.createElement(tag);
    e.textContent = s;
    parent.append(e);
    return e;
  };
  add(
    "h2",
    d.edit
      ? t("Save login", "Anmeldedaten speichern")
      : t("Save login in IndigoDock?", "Anmeldung in IndigoDock speichern?"),
  );
  add("p", d.name + " · " + d.origin);
  add(
    "p",
    d.edit
      ? t("Enter your login details.", "Gib deine Anmeldedaten ein.")
      : t(
          "Enter once to save locally and fill this form. You still sign in yourself.",
          "Einmal eingeben, lokal speichern und das Formular ausfüllen. Anmelden klickst du selbst.",
        ),
  );
  const input = (label: string, type: string, n: number) => {
    const e = document.createElement("input");
    e.type = type;
    e.autocomplete = "off";
    e.maxLength = n;
    add("label", label).append(e);
    return e;
  };
  const u = input(
    t("Username or email", "Benutzername oder E-Mail"),
    "text",
    512,
  );
  const p = input(t("Password", "Passwort"), "password", 4096);
  const footer = add("footer", "");
  const send = (action: string) => {
    if (action === "save" && (!u.value.trim() || !p.value)) {
      (!u.value.trim() ? u : p).focus();
      return;
    }
    ipcRenderer.send(
      "vault-result",
      action,
      action === "save"
        ? { user: u.value.trim(), password: p.value }
        : undefined,
    );
    p.value = "";
  };
  const button = (label: string, a: string) => {
    add("button", label, footer).onclick = () => send(a);
  };
  if (!d.edit) button(t("Never save", "Nie speichern"), "never");
  button(
    d.edit ? t("Cancel", "Abbrechen") : t("Not now", "Nicht jetzt"),
    "cancel",
  );
  button(
    d.edit ? t("Save", "Speichern") : t("Save & fill", "Speichern & ausfüllen"),
    "save",
  );
  document.onkeydown = (e) => {
    if (e.key === "Escape") send("cancel");
    if (e.key === "Enter" && e.target === p) send("save");
  };
  u.focus();
});
