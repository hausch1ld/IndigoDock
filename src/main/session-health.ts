import type { WebContents } from "electron";
import { discordPage } from "../shared/session-health";

// Fixed labels only: no credentials, account IDs, profile names or website text.
export function observeDiscordSession(wc: WebContents, log: (message: string) => void) {
  let lastPage: string | undefined, lastStorage: string | undefined;
  let busy = false;
  const sample = async (requestPersistence: boolean) => {
    if (wc.isDestroyed()) return;
    const page = discordPage(wc.getURL());
    if (!page) return;
    if (page !== lastPage) {
      lastPage = page;
      log(`Discord session: page=${page}`);
    }
    if (busy) return;
    busy = true;
    try {
      // Check only our constant, non-identifying marker. Never enumerate site data.
      if (requestPersistence) {
        const present = await wc.executeJavaScriptInIsolatedWorld(1002, [{code: `
          (() => {
            if (location.origin !== 'https://discord.com') return;
            const key = 'indigodock.storage-check.v1';
            const found = localStorage.getItem(key) === '1';
            if (!found) localStorage.setItem(key, '1');
            return found;
          })()`}]);
        if (typeof present === "boolean") log(present ? "Discord session: marker=present" : "Discord session: marker=initialized");
      }
      const state: unknown = await wc.executeJavaScriptInIsolatedWorld(1002, [{ code: `
        (async () => {
          if (location.origin !== 'https://discord.com') return 'unavailable';
          if (!navigator.storage?.persisted) return 'unsupported';
          let persisted = await navigator.storage.persisted();
          if (!persisted && ${requestPersistence} && navigator.storage.persist)
            persisted = await navigator.storage.persist();
          return persisted ? 'protected' : 'best-effort';
        })()` }]);
      if (wc.isDestroyed() || !discordPage(wc.getURL())) return;
      if (typeof state === "string" && ["protected", "best-effort", "unsupported", "unavailable"].includes(state) && state !== lastStorage) {
        lastStorage = state;
        log(`Discord session: storage=${state}`);
      }
    } catch {
      // A navigation can cancel the probe; it does not prove storage corruption.
      if (!wc.isDestroyed() && lastStorage !== "probe-unavailable") {
        lastStorage = "probe-unavailable";
        log("Discord session: storage=probe-unavailable");
      }
    } finally { busy = false; }
  };
  wc.on("dom-ready", () => { void sample(true); });
  wc.on("did-navigate-in-page", (_event, _url, main) => {
    if (!main) return;
    void sample(false);
    if (discordPage(wc.getURL()) === "workspace") {
      const ses = wc.session;
      ses.flushStorageData();
      void ses.cookies.flushStore().catch(() => log("Discord session: checkpoint failed."));
    }
  });
  const timer = setInterval(() => { void sample(false); }, 60000);
  timer.unref();
  wc.once("destroyed", () => clearInterval(timer));
  log("Discord session: view-started");
}
