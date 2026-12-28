import {
  app,
  BrowserWindow,
  ipcMain,
  safeStorage,
  type BaseWindow,
  type IpcMainInvokeEvent,
} from "electron";
import path from "node:path";
import { appPrompt } from "./prompt";
import type { Config } from "../shared/model";
import type { ViewManager } from "./views";
import { credentials, Vault, key, loginSite, type Site } from "./vault";

export function installPasswords(
  win: BaseWindow,
  views: ViewManager,
  config: () => Config,
  trusted: (e: IpcMainInvokeEvent) => void,
) {
  const vault = new Vault(app.getPath("userData"), safeStorage);
  const de = () => config().settings.language === "de";
  let busy = false;
  const error = () =>
    appPrompt(win, config(), {
      message: de()
        ? "Passwortspeicher nicht verfügbar. Es wurde nichts gespeichert."
        : "Password storage unavailable. Nothing was saved.",
      buttons: ["OK"],
    });
  const ask = async (
    site: Site,
    name: string,
    edit: boolean,
    valid: () => boolean,
  ) => {
    if (busy) return;
    busy = true;
    try {
      const result = await new Promise<{
        action: string;
        login?: { user: string; password: string };
      }>((resolve, reject) => {
        const dialog = new BrowserWindow({
          parent: win,
          modal: true,
          width: 550,
          height: 475,
          show: false,
          autoHideMenuBar: true,
          title: "IndigoDock",
          backgroundColor: config().settings.dockColor,
          webPreferences: {
            sandbox: true,
            contextIsolation: true,
            nodeIntegration: false,
            devTools: false,
            spellcheck: false,
            preload: path.join(__dirname, "vault-preload.cjs"),
          },
        });
        dialog.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
        dialog.webContents.on("will-navigate", (e) => e.preventDefault());
        dialog.webContents.ipc.once("vault-result", (e, a, login) => {
          if (e.senderFrame !== dialog.webContents.mainFrame) return;
          const parsed = credentials.safeParse(login);
          resolve(
            a === "save" && parsed.success
              ? { action: a, login: parsed.data }
              : { action: a === "never" && !edit ? "never" : "cancel" },
          );
          dialog.destroy();
        });
        dialog.once("closed", () => resolve({ action: "cancel" }));
        const html =
          "<html><head><meta charset=\"utf-8\"><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; form-action 'none'\"></head><body></body></html>";
        dialog
          .loadURL("data:text/html;charset=utf-8," + encodeURIComponent(html))
          .then(() => {
            if (dialog.isDestroyed()) return;
            const { accentColor: accent, dockColor: bg } = config().settings;
            dialog.webContents.send("vault-init", {
              edit,
              name,
              origin: site.origin,
              de: de(),
              accent,
              bg,
            });
            dialog.show();
          })
          .catch(() => {
            reject(Error("Dialog unavailable"));
            if (!dialog.isDestroyed()) dialog.destroy();
          });
      });
      if (!valid()) return;
      if (result.action === "never") vault.set(site, null);
      if (result.login) {
        vault.set(site, result.login);
        return result.login;
      }
    } finally {
      busy = false;
    }
  };
  ipcMain.handle("login-form", async (e) => {
    const wc = e.sender,
      frame = e.senderFrame,
      s = views.serviceFor(wc);
    if (!s || !frame || frame !== wc.mainFrame || wc.isDestroyed()) return;
    const site = loginSite(s, frame.url);
    if (!site || wc.getURL() !== frame.url) return;
    const active = () =>
      !wc.isDestroyed() &&
      wc.mainFrame === frame &&
      views.serviceFor(wc) === s &&
      !views.overlay &&
      views.views.get(s.id)?.getVisible() &&
      win.isVisible() &&
      !win.isMinimized() &&
      loginSite(s, wc.getURL())?.origin === site.origin &&
      key(loginSite(s, wc.getURL())!) === key(site);
    if (!active() || !win.isFocused() || !wc.isFocused() || busy)
      return { retry: true };
    const prefs = config().settings;
    if (!prefs.offerPasswords && !prefs.fillPasswords) return;
    try {
      const login = vault.get(site);
      if (login !== undefined) return prefs.fillPasswords ? login : undefined;
      if (!prefs.offerPasswords) return;
      const saved = await ask(site, s.name, false, () => !!active());
      if (active()) {
        wc.focus();
        return saved;
      }
    } catch {
      await error();
    }
  });
  ipcMain.handle("manage-passwords", async (e, action, id) => {
    trusted(e);
    try {
      const rows = vault.list();
      const row = rows.find((r) => key(r) === id);
      if (action === "add") {
        const s = config().services.find((s) => s.id === id);
        const site = s && loginSite(s, s.url);
        if (s && site && vault.get(site) === undefined)
          await ask(
            site,
            s.name,
            true,
            () =>
              config().services.includes(s) && vault.get(site) === undefined,
          );
      } else if (action === "edit" && row && !row.excluded) {
        const service = config().services.find((s) => s.id === row.id);
        await ask(row, service?.name ?? "IndigoDock", true, () => true);
      } else if (action === "forget" && row && row.excluded)
        vault.set(row, undefined);
      else if (action === "clear" || (action === "forget" && row)) {
        const result = await appPrompt(win, config(), {
          message:
            action === "clear"
              ? de()
                ? "Alle gespeicherten Passwörter löschen?"
                : "Delete all saved passwords?"
              : de()
                ? "Gespeichertes Passwort löschen?"
                : "Delete saved password?",
          detail: row?.origin,
          buttons: ["Cancel", "Delete"],
          cancelId: 0,
        });
        if (result.response === 1) {
          if (action === "clear") vault.clear();
          else if (row) vault.set(row, undefined);
        }
      }
      return vault.list().map((r) => ({
        id: key(r),
        service: r.id,
        shared: r.profile === "shared-global",
        origin: r.origin,
        excluded: r.excluded,
      }));
    } catch {
      return null;
    }
  });
}
