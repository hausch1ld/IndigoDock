import path from 'node:path';
import { appPrompt } from "./prompt";
import { childAllowed, childKind } from "../shared/service-windows";
import type { BrowserWindow } from "electron";
import { observeDiscordSession } from "./session-health";
import { discordPage } from "../shared/session-health";
import { sessionProfile } from "../shared/profiles";
import { sidebarWidth } from "../shared/sidebar";
import {
  BaseWindow,
  WebContentsView,
  shell,
  dialog,
  type WebContents,
} from "electron";

import { bounds } from "../shared/layout";

import type { Config, Service, Status } from "../shared/model";

import { validUrl, origin, restoreUrl } from "../shared/security";

import { PermissionManager } from "./permissions";

import { MediaController } from "./media";

import { serviceUserAgent, serviceStartUrl } from "../shared/compatibility";

import { elementPicker } from "./element-picker";

export class ViewManager {
  private hiddenStyles = new Map<string, string>();

  private picking = false;

  async applyHidden(s: Service) {
    const wc = this.views.get(s.id)?.webContents;

    if (!wc || wc.isDestroyed()) return;

    const old = this.hiddenStyles.get(s.id);

    if (old) await wc.removeInsertedCSS(old).catch(() => {});

    const selectors = s.hiddenElements
      .filter((r) => r.enabled && r.origin === origin(wc.getURL()))
      .map((r) => r.selector);

    if (selectors.length)
      this.hiddenStyles.set(
        s.id,
        await wc.insertCSS(
          selectors.map((sel) => `${sel}{display:none!important}`).join("\n"),
        ),
      );
  }

  async pickElement(s: Service) {
    if (this.picking) throw Error("The element picker is already open.");

    const wc = this.views.get(s.id)?.webContents;

    if (!wc || wc.isDestroyed()) throw Error("Start the service first.");

    const startOrigin = origin(wc.getURL());

    if (startOrigin !== origin(s.url))
      throw Error(
        "Elements can only be hidden on this service's website.",
      );

    this.picking = true;

    await this.setOverlay(false);

    try {
      const selector = await wc.executeJavaScriptInIsolatedWorld(1001, [
        { code: `(${elementPicker.toString()})(${JSON.stringify(this.config().settings.language)})` },
      ]);

      if (selector === "__INDIGODOCK_RESTORE__") {
        s.hiddenElements = [];
        await this.applyHidden(s);
        this.changed();
        return;
      }
      if (
        typeof selector === "string" &&
        selector.length <= 2048 &&
        /^[^{};@]+$/.test(selector) &&
        !wc.isDestroyed() &&
        origin(wc.getURL()) === startOrigin
      ) {
        if (s.hiddenElements.length >= 100)
          throw Error("A maximum of 100 hidden-element rules per service is supported.");

        if (
          !s.hiddenElements.some(
            (r) => r.selector === selector && r.origin === startOrigin,
          )
        )
          s.hiddenElements.push({
            selector,
            origin: startOrigin,
            enabled: true,
          });

        await this.applyHidden(s);

        this.changed();
      }
    } finally {
      this.picking = false;
    }
  }

  views = new Map<string, WebContentsView>();

  status: Record<string, Status> = {};

  overlay = false;

  captures: Record<string, string> = {};

  permissions: PermissionManager;

  media = new MediaController();

  focusId: string | null = null;

  constructor(
    private window: BaseWindow,

    private config: () => Config,

    private changed: () => void,

    private log: (s: string) => void,

    private ui: WebContentsView,
  ) {
    this.permissions = new PermissionManager(
      config,

      (wc) => this.serviceFor(wc),

      changed,

      window,

      log,
    );
  }

  serviceFor(wc: WebContents) {
    for (const [id, v] of this.views)
      if (v.webContents === wc)
        return this.config().services.find((s) => s.id === id);
  }

  async external(url: string) {
    if (!validUrl(url, true)) return;

    const r = await appPrompt(this.window, this.config(), {
      type: "question",

      title: "Open external link",

      message: "Open in your default browser?",

      detail: origin(url),

      buttons: ["Cancel", "Open"],

      defaultId: 0,

      cancelId: 0,
    });

    if (r.response === 1) await shell.openExternal(url);
  }

  start(s: Service) {
    if (s.kind === "widgets") {
      s.running = true;
      this.status[s.id] = { state: "ready" };
      this.changed();
      return;
    }
    if (this.views.has(s.id)) return;

    if (!validUrl(s.url, s.allowHttp))
      throw Error("Configure a valid service URL first.");

    const v = new WebContentsView({
      webPreferences: {
        session: this.permissions.get(sessionProfile(s)),
        preload:path.join(__dirname,"login-preload.cjs"),

        nodeIntegration: false,

        contextIsolation: true,

        sandbox: true,

        webSecurity: true,

        backgroundThrottling: false,

        spellcheck: true,
      },
    });

    this.views.set(s.id, v);

    this.window.contentView.addChildView(v);

    v.setVisible(false);

    v.setBackgroundColor("#191c21");

    const wc = v.webContents;
    if (discordPage(s.url)) observeDiscordSession(wc, this.log);
    if (origin(s.url) === "https://chatgpt.com") {
      wc.on("dom-ready", () => {
        if (origin(wc.getURL()) !== "https://chatgpt.com") return;
        void wc.executeJavaScriptInIsolatedWorld(1002, [{code:
          "location.origin === 'https://chatgpt.com' && navigator.storage.persist()"
        }]).catch(() => this.log("ChatGPT storage protection unavailable."));
      });
    }

    const originalAgent = wc.getUserAgent();

    const setAgent = (url: string) =>
      wc.setUserAgent(serviceUserAgent(originalAgent, url));

    wc.setAudioMuted(s.muted);

    wc.setZoomFactor(s.zoom);

    s.running = true;

    this.status[s.id] = { state: "loading" };

    const status = (state: Status["state"], error?: string) => {
      this.status[s.id] = { state, error, audible: wc.isCurrentlyAudible() };

      this.layout();

      this.changed();
    };

    wc.on("dom-ready", () => {
      void this.applyHidden(s).catch(() =>
        this.log(`${s.id}: Ausblendregel konnte nicht angewendet werden.`),
      );
    });

    wc.on("did-start-loading", () => status("loading"));

    wc.on("did-stop-loading", () => {
      if (this.status[s.id]?.state !== "error") status("ready");
    });

    wc.on("did-fail-load", (_e, code, _description, _url, main) => {
      if (main && code !== -3) {
        status(
          "error",

          `Network error ${code}. Check your connection and reload.`,
        );

        this.log(`${s.id}: load ${code}`);
      }
    });

    wc.on("render-process-gone", (_e, details) => {
      status(
        "error",

        `Service process ended: ${details.reason}. Please reload.`,
      );

      this.log(`${s.id}: renderer ${details.reason}`);
    });

    wc.on("did-navigate", (_e, url) => {
      if (validUrl(url, s.allowHttp)) {
        s.currentUrl = restoreUrl(url);

        this.changed();
      }
    });

    wc.on("did-navigate-in-page", (_e, url, main) => {
      if (main && validUrl(url, s.allowHttp)) {
        s.currentUrl = restoreUrl(url);

        this.changed();
      }
    });

    const navigate = (event: Electron.Event, url: string) => {
      setAgent(url);

      if (!validUrl(url, s.allowHttp)) {
        event.preventDefault();

        return;
      }

      // HTTPS redirects are necessary for identity providers. HTTP never expands beyond configured origin.

      if (new URL(url).protocol === "http:" && origin(url) !== origin(s.url)) {
        event.preventDefault();

        void this.external(url);
      }
    };

    wc.on("will-navigate", navigate);

    wc.on("will-redirect", navigate);

    const children = new Set<BrowserWindow>();
    wc.setWindowOpenHandler(({ url }) => {
      const kind = childKind(s.url, wc.getURL(), url);
      if (kind) return {
        action: "allow",
        overrideBrowserWindowOptions: {
          width: kind === "stream" ? 960 : 520, height: kind === "stream" ? 600 : 740,
          autoHideMenuBar: true, backgroundColor: "#191c21", frame: true,
          webPreferences: { session: wc.session, sandbox: true, contextIsolation: true,
            nodeIntegration: false, webSecurity: true, backgroundThrottling: false },
        },
      };
      void this.external(url);

      return { action: "deny" };
    });
    wc.on("did-create-window", (child, details) => {
      const kind = childKind(s.url, wc.getURL(), details.url);
      if (!kind || child.webContents.session !== wc.session) { child.destroy(); return; }
      children.add(child);
      child.setMenu(null);
      const view = child.webContents;
      view.setAudioMuted(wc.isAudioMuted());
      const guard = (event: Electron.Event, url: string) => {
        if (!childAllowed(kind, url)) event.preventDefault();
      };
      view.on("will-navigate", guard);
      view.on("will-redirect", guard);
      view.setWindowOpenHandler(({url}) => {
        if (kind === "stream") void this.external(url);
        return {action:"deny"};
      });
      child.once("closed", () => {
        children.delete(child);
        if (!wc.isDestroyed()) void this.checkpoint();
      });
    });
    wc.once("destroyed", () => {
      for (const child of children) if (!child.isDestroyed()) child.destroy();
    });

    wc.on("focus", () => {
      this.focusId = s.id;

      this.media.focus(s.id);
    });

    wc.on("before-input-event", (e, input) => {
      if (
        input.type !== "keyDown" ||
        !input.control ||
        input.alt ||
        input.shift
      )
        return;

      if (input.key.toLowerCase() === "r") {
        e.preventDefault();

        wc.reload();
      }

      if (["+", "=", "-", "0"].includes(input.key)) {
        e.preventDefault();

        s.zoom =
          input.key === "0"
            ? 1
            : Math.max(
                0.5,

                Math.min(2, s.zoom + (input.key === "-" ? -0.1 : 0.1)),
              );

        wc.setZoomFactor(s.zoom);

        this.changed();
      }
    });

    this.media.attach(s.id, wc, () => {
      if (this.status[s.id])
        this.status[s.id].audible = wc.isCurrentlyAudible();

      this.changed();
    });

    const target = serviceStartUrl(
      s.url,

      validUrl(s.currentUrl, s.allowHttp) ? s.currentUrl : s.url,
    );

    setAgent(target);

    void wc.loadURL(target).catch(() => {});

    this.layout();

    this.changed();
  }

  async stop(s: Service) {
    const v = this.views.get(s.id);

    if (v) {
      v.webContents.session.flushStorageData();

      void v.webContents.session.cookies

        .flushStore()

        .catch(() =>
          this.log(
            "Could not fully save session data while stopping.",
          ),
        );

      this.window.contentView.removeChildView(v);

      this.views.delete(s.id);

      await this.closeContents(v.webContents);
    }

    s.running = false;

    this.status[s.id] = { state: "stopped" };

    this.changed();
  }

  async checkpoint() {
    const sessions = [
      ...new Set(
        [...this.views.values()]
          .filter((v) => !v.webContents.isDestroyed())
          .map((v) => v.webContents.session),
      ),
    ];
    await Promise.all(
      sessions.map(async (ses) => {
        try {
          ses.flushStorageData();
          await ses.cookies.flushStore();
        } catch {
          this.log("Session-Checkpoint konnte nicht gespeichert werden.");
        }
      }),
    );
  }

  repaint() {
    if (this.window.isDestroyed()) return;
    // Restore stacking order and invalidate Chromium surfaces without a reload.
    this.window.contentView.addChildView(this.ui, this.overlay ? undefined : 0);
    this.ui.setVisible(true);
    this.ui.webContents.invalidate();
    for (const v of this.views.values())
      if (v.getVisible() && !v.webContents.isDestroyed())
        v.webContents.invalidate();
  }

  layout() {
    const c = this.config(),
      b = this.window.getContentBounds(),
      rects = bounds(
        b.width,

        b.height,

        c.layouts[c.count].ratios,

        c.settings.showColumnTabs,

        c.settings.dockPosition,
        sidebarWidth(b.width, c.sidebar.open),
      );

    const visible = new Set<string>();

    c.layouts[c.count].columns.forEach((col, i) => {
      if (!col.active) return;

      const v = this.views.get(col.active);

      if (v) {
        v.setBounds(rects[i]);

        visible.add(col.active);
      }
    });

    for (const [id, v] of this.views)
      v.setVisible(visible.has(id) && this.status[id]?.state !== "error");
  }

  async setOverlay(visible: boolean) {
    this.overlay = visible;

    // Keep native services live; a transparent UI layer receives menu input.

    this.window.contentView.addChildView(this.ui, visible ? undefined : 0);

    this.layout();
  }

  private async closeContents(wc: WebContents) {
    if (wc.isDestroyed()) return;

    const ses = wc.session;

    await new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        this.log("Service did not respond while closing; forced shutdown.");

        if (!wc.isDestroyed()) wc.close({ waitForBeforeUnload: false });

        resolve();
      }, 5000);

      wc.once("destroyed", () => {
        clearTimeout(timer);

        resolve();
      });

      // The user already requested Stop/Quit; run the page's save handlers,

      // but do not let it veto that explicit request.

      wc.once("will-prevent-unload", (event) => event.preventDefault());

      wc.close({ waitForBeforeUnload: true });
    });

    ses.flushStorageData();

    await ses.cookies

      .flushStore()

      .catch(() =>
        this.log("Could not save session data after closing."),
      );
  }

  async close() {
    const pending = this.checkpoint();
    const closing = [...this.views.values()].map((v) =>
      this.closeContents(v.webContents),
    );

    this.views.clear();

    await Promise.all([pending, ...closing]);
  }
}
