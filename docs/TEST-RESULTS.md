# Validation results

## 1.9.0

Production compilation and 49 automated tests passed. An isolated Windows run used synthetic HTTPS pages to verify separate Discord and ChatGPT sessions, storage protection and retained data after a second process launch. The Discord popout could access its original same-origin opener and the ChatGPT sign-in window retained its service session. The test did not use private accounts, play a real stream, simulate Windows shutdown or measure multi-week login duration.

## 1.8.1 session persistence update

- 46 automated tests passed; production compilation passed.
- Isolated Electron test passed 5 checks on first launch and 6 on a second process launch: same-origin persistent storage, restart retention, unrelated-origin denial, login navigation, existing current-user response classification, and fixed-label-only logs.
- Test HTTPS responses were served locally through the isolated session protocol. No real Discord account or network authentication was used.
- Installed 1.8.1 archive matches the build; production EVS streaming signature verified. The installed Discord view reported `storage=protected` after restart.
- Multi-week Discord login lifetime cannot be verified in a short test. This improves local storage protection and adds evidence for future investigations; it does not override Discord session expiration.

## 1.8.0

- TypeScript checking and production compilation passed.
- 43 automated tests passed.
- 24 native desktop checks passed, including a real second-process restart.
- English/German switching, larger UI text, settings Apply without closing, nested service catalog, group-mode width and non-preselected layout creation passed.
- A real `getDisplayMedia` request returned a live video track with decoded, nonzero video dimensions from the chosen synthetic local window. Cancellation rejected the request cleanly. No captured frames were transmitted or saved.
- External-link confirmation used the configured dock background and cancelled without opening a browser.
- Private and explicitly shared browser storage, group icons and column widths survived process restart.
- The source privacy pattern check passed. Historical source review found public dependency metadata and synthetic test fixtures, with no detected private account data. Existing author metadata remains by the owner's choice; see PRIVACY.md.

These tests do not prove provider-specific authentication lifetime or delivery of screen-sharing video to another participant in a real Discord call. Those remain manual integration checks. GPU/driver variations, system-audio capture on every device and publisher-signing behavior are not covered by the synthetic fixture test.
