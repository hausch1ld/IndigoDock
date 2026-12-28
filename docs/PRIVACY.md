# Privacy

## Local data

IndigoDock stores its configuration, browser profiles, notes, weather location and bounded diagnostic logs under `%APPDATA%\multidock`. Updating the application does not copy these files into the installation directory or source repository. Browser cookies and other authentication data remain in Chromium's persistent profile storage.

There is no IndigoDock analytics, telemetry upload, cloud backup or account-sync service. Embedded sites still communicate with their own providers. Weather sends the typed location search and selected forecast coordinates to Open-Meteo. Update checks contact GitHub only on request. Castlabs/Widevine component management can contact its upstream services.

## Saved passwords

The optional password manager stores an encrypted vault separately from the browser profiles. It never writes a plaintext fallback if encryption is unavailable. Deleting a service or clearing its browser profile leaves its saved login in the vault. Delete the entry in **Settings → Passwords** as well if you no longer want it stored.

On Windows, [Electron safeStorage](https://www.electronjs.org/docs/latest/api/safe-storage) uses DPAPI. This protects the file from other Windows accounts. Other programs running as your Windows user may still be able to decrypt it. There is no separate master password or Windows Hello prompt. A website can access values filled into its own form. Disable automatic filling if you prefer to enter credentials manually.

Never publish the vault, its temporary files or screenshots containing real login details.

## Publication boundaries

Never publish user-data directories, cookies, local storage, account databases, screenshots of signed-in services, diagnostic logs, EVS credentials, signing keys or environment files. The build packages only compiled application files, public assets and package metadata. Test fixtures use synthetic local data; test results and profiles are excluded from source publishing.

Run `npm run check:privacy` before publishing. In a Git checkout, `node scripts/check-privacy.mjs --history` also checks reachable historical blobs. This pattern scan reports paths, not matching secret values. It is a guardrail, not a proof that arbitrary unknown secrets cannot exist.

The November 2026 review checked 145 reachable historical text blobs for credential patterns, personal Windows paths, email addresses and known personal identifiers. Findings were a public dependency-author email and synthetic test fixtures. No account passwords, tokens, cookies, personal weather location or real local user paths were found in those files. Existing commit metadata was separately reviewed: the repository owner chose to retain historical author metadata. New local commits use the public GitHub username `hausch1ld` and a non-personal email address. The public GitHub account and repository ownership remain visible.

Release binaries require a separate check: inspect the packaged application archive and ensure no user-data/profile files or local test outputs are included. The 1.8.0 packaged archive (4,589 files) and the v1.1.0 portable release archive (4,586 files) were additionally scanned for profile filenames, known personal identifiers and credential patterns, with no matches. The historical installer and externally retained Git objects were not independently audited; these checks do not prove the absence of arbitrary unknown secrets.

## Screen sharing

Every request requires selecting a specific source in an app-owned dialog. No source is preselected. Sharing system audio is off by default and explicitly labeled as all Windows system audio. Cancellation grants nothing. The selected origin and live frame are checked again before capture is returned. Tests capture only a local synthetic window and do not transmit captured frames.

## Session diagnostics

Since 1.9.0, Discord and ChatGPT request storage protection on load. The Discord view writes a constant marker (the same value for everyone) in its own local storage. Only the presence or initialization of this marker is logged, along with shutdown outcomes. A missing marker can mean a new profile or removed site data. A present marker does not prove credentials are valid. Popouts use their originating service's profile. The README image was captured using offline demo data.

Configured HTTPS services may request persistent storage only for their own origin. Discord requests this protection on document load; it protects against storage eviction, not server-side authentication expiry.

The local, size-bounded diagnostic log records only fixed categories: view started, workspace/login/other page, storage protection status, and accepted/rejected responses from Discord's existing current-user API requests. No additional authentication requests are sent. The probe never reads authentication storage, cookies, tokens, account IDs, response bodies, headers or message content. Events contain no URLs or profile identifiers. Closing the service stops the probe.

A rejected response is evidence that the request was not authenticated, not proof of why. A login-page transition or failed storage probe alone does not establish session expiry or data loss. No credential backup, replay or artificial extension of token lifetimes is performed.

## Limits

Sign-in persistence is controlled partly by each provider. Local checkpoints preserve stored sessions but cannot prevent provider-side expiry or revocation. IndigoDock does not extract or replay credentials to bypass a sign-in requirement.
