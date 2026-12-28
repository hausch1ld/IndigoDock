# IndigoDock

IndigoDock brings web apps together in one Windows desktop window. Keep Steam Chat next to Discord during a game, or open Gmail alongside ChatGPT while planning a project. Save each arrangement as a group and switch between them from the dock.

**[Download for Windows x64](https://github.com/hausch1ld/IndigoDock/releases/latest)** · [Features](#features) · [Settings](#settings) · [Installation](#installation) · [Feedback](#feedback)

![Steam Chat and Discord in a split workspace with a bottom dock, weather, music and calendar](docs/indigodock.png)

*AI-edited demo with fictional profiles and messages. The smaller screenshots below show the IndigoDock interface with offline sample data and simulated web content. Select any image to enlarge it.*

## Features

| | What you can do |
| --- | --- |
| 🗂️ [Workspaces](#workspaces) | View one app or compare up to four side by side. Save the apps and column widths together. |
| 📌 [Dock](#dock-and-groups) | Move the dock to any edge, reorder icons, group running services and tuck away inactive ones. |
| 👥 [Multiple accounts](#services) | Run two accounts for the same site in separate profiles, or opt selected services into one shared browser profile. |
| 🔐 [Password manager](#passwords) | Save a login per service, fill supported sign-in forms and exclude sites you prefer to handle manually. |
| 🌐 [Custom services](#adding-a-service) | Pick a familiar app from the catalog, add your own URL or connect a local Home Assistant instance. |
| 🎛️ [Widgets](#sidebar) | Keep a calendar, notes, music controls, system usage, an audio mixer, a clock and weather beside any workspace. |
| 🎨 [Appearance](#appearance) | Choose interface colors and font size, change group behavior and show or hide column tabs. |
| ✂️ [Website controls](#website-controls) | Hide a banner, mute a site, restore its start page or open it in your regular browser. |
| 🖥️ [Calls and sharing](#calls-and-screen-sharing) | Set permissions per service, choose a screen or window to share, and pop out a Discord stream. |
| 🔄 [Session restore](#general) | Keep services running in the tray, restore the last layout and reuse local sign-ins across launches. |

### Workspaces

<img src="docs/screens/workspace.png" width="800" alt="Left-hand dock with Gmail and ChatGPT demo views, plus a calendar and notes on the right">

*Planning a design review with the dock on the left. The widget sidebar stays on the right and does not use a workspace column.*

1. Click **Gmail** to give it the workspace. Hold **Ctrl** and click **ChatGPT** to add a second column. Continue with up to two more apps.
2. Drag a divider to give a document or conversation more room.
3. Right-click a selected, ungrouped app and choose **Save as group**. Each column must have an active app.
4. Open another app on its own. Use the saved group to return to the split view and its column widths.

### Dock and groups

<img src="docs/screens/groups.png" width="390" alt="Create new group menu with one to four columns">

Prefer to choose the layout first? Click **Create group** in the dock, choose one to four columns and drag app icons into the empty slots. Dropping a stopped app into a workspace starts it. Drag icons along the dock to change their order.

| Group mode | Open the split view | Open one app |
| --- | --- | --- |
| **Icon + group** | Click the group icon inside the frame. | Click an app in the frame. |
| **Group only** | Click any member once. | Double-click a member. Click once to return to the group. |
| **Icon only** | Click the standalone group icon. | Click a regular app icon. |

Right-click a group or member to choose a Lucide icon in modes that show one. **Delete group** keeps the individual services. Click an empty part of the dock or press **Esc** to dismiss a menu.

### Website controls

| Service menu | Hide a website element |
| --- | --- |
| <img src="docs/screens/actions.png" width="190" alt="Gmail context menu with group and service actions"> | <img src="docs/screens/hide.png" width="530" alt="A newsletter banner selected with the parent container slider and Restore button"> |

- **Start / Stop** controls whether a service runs in the background. **Mute / Unmute** changes its sound without stopping it.
- **Reload** refreshes the current page. **Restore start URL** returns to the address saved for that service. **Open in browser** uses your external browser and its own sign-in session.
- **Hide element** lets you select a page element and move the slider to include a larger parent container. Drag the panel out of the way if needed. Choose **Hide**, **Select again** or **Cancel**.
- **Restore** removes the service’s hiding rules. To disable or delete just one, open **Service settings → Hidden website elements**. Rules can stop matching when a website changes its layout.

### Calls and screen sharing

<img src="docs/screens/share.png" width="460" alt="Screen sharing dialog with one window selected and system audio unchecked">

When a site requests screen sharing, select a window or display and click **Share**. Even with permission set to **Allow**, you still choose the source. If the site requests audio, **Share all Windows system audio** is off by default. Turning it on includes sound from other apps.

When watching a Discord stream, use Discord’s **Popout** button to open a separate window connected to the same Discord session.

## Settings

Open the gear in the title bar. **Apply** saves changes and keeps the window open. **Close** dismisses it. Service edits use their own **Save** button. Actions such as removing a service or checking for updates have their own controls.

These are the defaults for a **new profile**. An existing installation keeps its saved choices.

[General](#general) · [Appearance](#appearance) · [Services](#services) · [Sidebar](#sidebar) · [Passwords](#passwords) · [Advanced](#advanced)

### General

<img src="docs/screens/general.png" width="410" alt="General settings with the default language, startup, tray and notification options">

| Setting | Default | Effect |
| --- | --- | --- |
| Language | English | Choose English or German for IndigoDock. Websites control their own language. |
| Launch with Windows (installed app) | Off | Start IndigoDock when you sign in to Windows. |
| Start minimized | Off | Start without showing the main window. |
| Hide in tray when minimized | Off | Minimize to the Windows notification area instead of the taskbar. |
| Keep running in tray when closed | On | Closing the window keeps services running. Use **Advanced → Quit IndigoDock** to exit fully. |
| Restore window position | On | Reuse the saved window placement. |
| Allow desktop notifications | On | Enable desktop notifications globally. Each service also has a notification permission. |

### Appearance

<img src="docs/screens/appearance.png" width="44%" alt="Group mode, font size and color options"> <img src="docs/screens/layout.png" width="44%" alt="Lower Appearance panel with dock placement and workspace restoration options">

| Setting | Default | Effect |
| --- | --- | --- |
| Group mode | Icon + group | Choose how groups look and respond to clicks. See [Dock and groups](#dock-and-groups). |
| Font size | 16 px | Set the interface to 14, 16, 18 or 20 px. Use service zoom for website content. |
| Sidebar background | `#141a20` | Color behind the widgets. |
| Widget background | `#1d2730` | Fill color of each widget card. |
| Text color | `#e4ebf0` | Text inside the widget sidebar. |
| Accent color | `#75d9c4` | Highlights, active controls, primary buttons and sliders. |
| Dock background | `#101416` | Background of the dock and app dialogs. |
| Show column tab bars | On | Display the tab strip and reload control above each column. |
| Group running services | Off | Place running apps together ahead of inactive ones, separated by a divider. |
| Hide inactive apps | Off | Move stopped apps into a dock menu. Combine with grouping to put the menu after the divider. |
| Restore last workspace | On | Reopen the last arrangement at launch. |
| Restore column widths on startup | On | Keep adjusted proportions between launches. |
| Dock position | Bottom | Choose Bottom, Left, Right or Top. |
| Default column count | 1 | Start with one to four columns when **Restore last workspace** is off. |
| Reset layout assignments | Action | Clear workspace assignments and return to an empty layout with the current column count. Services remain available. |

### Services

<img src="docs/screens/services.png" width="44%" alt="Configured services with drag handles, status, delete and edit controls"> <img src="docs/screens/catalog.png" width="36%" alt="Add service catalog with Custom service first and known services in alphabetical order">

Drag rows to reorder services. The insertion line shows where a row will land. Below each name, the profile identifier and running state distinguish instances. New instances can have long generated identifiers.

**Edit** opens the service editor. **×** removes the instance after confirmation and preserves its profile on disk. Adding the service again creates a fresh instance. To erase local site data, use **Sign out / clear profile** before removing it.

#### Adding a service

Choose **Add service**, then select a catalog entry or **Custom service**. The **×** in the picker returns to Settings. **Add another instance** lets you use a second account without disturbing the first.

The built-in catalog includes ChatGPT, Discord, Facebook, Gmail, Home Assistant, iCloud, Instagram, Spotify, Steam Chat, WhatsApp, X and YouTube. Home Assistant needs your own server URL. **Edit catalog** opens `known-services.json` in the data directory. Use **Reload** after editing it.

#### Service editor

<img src="docs/screens/editor.png" width="38%" alt="Service name, profile sharing, start URL, zoom and icon settings"> <img src="docs/screens/permissions.png" width="38%" alt="Service permissions, hidden website rules and clear profile action">

| Setting | Default | Effect |
| --- | --- | --- |
| Name | Catalog name or New service | Label used in the dock and menus. |
| Allow shared profile | Off | Give this instance access to the shared browser profile. Switching restarts the service and preserves its previous profile. |
| Start URL | Catalog URL or blank | Page opened at startup or with **Restore start URL**. Stop the service before changing it. |
| Allow HTTP explicitly | Off | Permit an unencrypted HTTP address. Prefer HTTPS, especially for sign-ins. |
| Zoom | 100% | Scale this website from 50% to 200%. |
| Custom icon | Catalog icon or initial | Choose a PNG, JPEG or WebP file up to 140 KB. |
| Running | Off | Start or stop the service. |
| Show in dock | On | Make the service available in the dock, subject to inactive-app filtering. |
| Muted | Off | Silence this instance. |
| Microphone | Ask | Prompt before granting microphone access. |
| Camera | Ask | Prompt before granting camera access. |
| Notifications | Ask | Prompt before permitting site notifications. |
| Screen sharing | Ask | Prompt for capture permission. Source selection remains mandatory. |
| Hidden website elements | None | Toggle individual hiding rules or delete them. |
| Sign out / clear profile | Action | Stop affected services and clear the profile’s stored site data and cache. Check the list before confirming. |

Each permission offers **Ask**, **Allow** and **Deny** for the start URL’s origin. With **Allow shared profile** enabled on both Gmail and YouTube, a Google sign-in may carry over between them. Browser origin rules still apply. Clearing a shared profile affects **all services using it**. Websites decide when you must sign in again.

### Sidebar

<img src="docs/screens/sidebar.png" width="46%" alt="Sidebar settings with seven widget switches and a weather location gear"> <img src="docs/screens/widgets.png" width="23%" alt="Spotify controls, per-app volume, system usage and notes with demo values">

The sidebar starts **collapsed**. Click **Expand sidebar** at the end of the dock to open it. It stays on the right when you switch groups. Drag a widget by its background to reorder it. When collapsed, the clock appears in the title bar.

| Widget or setting | Default | What it does |
| --- | --- | --- |
| Clock and date | On | Show local time and date. |
| Spotify | On | Control the first running Spotify web player in IndigoDock. See track details and available artwork, play or pause, skip, shuffle, repeat, mute or adjust volume. The standalone Windows Spotify app is separate. |
| System usage | On | Show CPU, memory and GPU load where available. |
| Windows volume mixer | On | Adjust individual audio sessions on the Windows default output. |
| Notes | On, empty | Type a local note. The field scrolls after six lines and saves as you type. |
| Calendar | On | Browse months with the arrows and find today’s date. |
| Weather | Off | Show current conditions, today’s range and rain probability, plus a five-day outlook. |
| Set weather location | Unset | Use the gear beside **Weather** or choose a location from the empty widget. |

Weather uses [Open-Meteo](https://open-meteo.com/) without a personal API key. Searching sends the location query to the geocoding service. Forecast requests use the selected coordinates. Widget colors are under **Appearance**.

### Passwords

<img src="docs/screens/passwords.png" width="480" alt="Passwords settings showing a saved Discord login and an excluded Steam Chat instance, both using demo data">

Already signed in? Open **Settings → Passwords → Add login**, choose the service and enter your credentials in the IndigoDock dialog. You can do this without signing out. Each service instance can keep a separate login, even if you have two Discord accounts.

When IndigoDock detects a supported sign-in form, choose **Save & fill**, **Not now** or **Never save**. Enter credentials you want to save in the IndigoDock dialog. Check the displayed site address before saving. IndigoDock leaves the final sign-in click and any two-factor verification to you.

| Setting | Default | Effect |
| --- | --- | --- |
| Offer to save passwords | On | Offer to save a login when a supported form appears. Saving requires your approval. |
| Fill saved logins automatically | On | Fill an empty password field and the matching username on a recognized, focused form. |
| Add login | No saved logins | Choose an HTTPS service and save a login manually. |
| Saved logins | Empty | Edit or delete an entry. The list shows the site and profile mode without displaying the password. |
| Excluded sites | Empty | **Never save** suppresses prompts for that instance and profile. Select **Allow again** and reload the page to reconsider. |
| Delete all passwords | Action | Remove all saved logins after confirmation. Site exclusions remain in place. |

**Where autofill works.** The service instance, profile and exact HTTPS origin must match. Forms in frames, separate identity-provider sites and multi-step flows with the username and password on different pages are outside the current scope. Reload the sign-in page after changing preferences. Saving a password does not extend a provider’s session.

**Local storage.** IndigoDock encrypts usernames and passwords with Electron `safeStorage` under your Windows account. The encrypted file stays in `%APPDATA%\multidock\passwords.v1.bin`. It is separate from site cookies. To remove a saved login, delete it here even if you have already cleared the browser profile. See [Privacy](docs/PRIVACY.md#saved-passwords) for limitations.

### Advanced

<img src="docs/screens/advanced.png" width="430" alt="Advanced tab with version, update check, data folder, log and quit controls">

This tab contains information and actions. It has no persistent switches.

| Item | Default or availability | What it does |
| --- | --- | --- |
| Version | Installed version | Identify the build when reporting a problem. |
| Group icons | Lucide | Open the icon source and license information. |
| Weather data and license | Open-Meteo, CC BY 4.0 | Open the provider and license pages. Displayed temperatures are rounded. |
| Check for updates | Manual | Check GitHub Releases for a newer build. |
| Download update | When available | Download the offered update. |
| Restart and update | After download | Close the app and install the update. Finish calls and save work first. |
| Open data directory | `%APPDATA%\multidock` | Open local configuration and browser profiles in Explorer. |
| Show diagnostic log | On request | Inspect local diagnostics. Review and redact details before sharing an excerpt. |
| Quit IndigoDock | On request | Fully exit, including services running in the tray. |

## Installation

### Windows installer

1. Open the **[latest GitHub release](https://github.com/hausch1ld/IndigoDock/releases/latest)** and expand **Assets**. Windows 11 x64 is recommended.
2. Download **`IndigoDock-Setup-<version>.exe`**. For version 1.10.0, use [IndigoDock-Setup-1.10.0.exe](https://github.com/hausch1ld/IndigoDock/releases/download/v1.10.0/IndigoDock-Setup-1.10.0.exe). The **Source code** archives are for developers.
3. Run Setup, choose the installation directory and finish the wizard. Release 1.10.0 has no Windows publisher certificate. The Castlabs streaming signature serves a separate purpose.
4. Launch IndigoDock from the desktop shortcut. Click a dock icon to open a service and sign in. To change the language, open **Settings → General → Language**, select **Deutsch** or **English**, then click **Apply**.
5. For later updates, use **Settings → Advanced → Check for updates**. If installing manually, quit IndigoDock fully first.

### Other release files

| Asset | When to use it |
| --- | --- |
| `IndigoDock-<version>-portable.exe` | Launch without the installation wizard. |
| `IndigoDock-<version>-win-x64.zip` | Extract the entire folder and run `IndigoDock.exe` inside it. Keep the files together. |
| `latest.yml` and `.blockmap` | Used by the updater. No manual download needed. |

All three builds keep settings and browser data under `%APPDATA%\multidock` for the current Windows user. The portable executable does not carry your accounts to another PC. Replacing the application files leaves this directory in place.

Some providers restrict embedded sign-in. If a site rejects it, **Open in browser** opens a separate browser session. Protected Spotify playback requires a compatible Widevine runtime and streaming signature. See [Compatibility](docs/COMPATIBILITY.md) and [Privacy](docs/PRIVACY.md).

## Build and test

For development, use Windows x64 and Node.js 24 LTS. From the project root, run these commands to install dependencies, test, build and launch the app.

```powershell
npm install
npm test
npm run build
npm start
```

Use `npm run dist:dir` for an unpacked build or `npm run dist` for Windows packages. Keep runtime licensing files intact. Production DRM playback requires Castlabs EVS signing. Never commit signing credentials.

[Architecture](docs/ARCHITECTURE.md) · [Testing guide](docs/TESTING.md) · [Test results](docs/TEST-RESULTS.md) · [Release history](https://github.com/hausch1ld/IndigoDock/releases)

## Feedback

Which apps do you use together? What takes more clicks than it should? [Open a GitHub issue](https://github.com/hausch1ld/IndigoDock/issues/new) to suggest a feature or report a bug. Check [existing issues](https://github.com/hausch1ld/IndigoDock/issues) first so you can add details to an ongoing discussion.

For a bug, include your IndigoDock version from **Advanced**, Windows version, affected service, steps to reproduce, expected result and what happened. For a feature request, describe the task you want to make easier.

Please remove names, avatars, messages, locations, private URLs and account details from screenshots. Never attach your profile folder, cookies or credentials.
