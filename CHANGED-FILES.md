# CareCall Socket.IO Lab V3 — changed files

This patch contains only frontend files. No backend files, dependencies, or protocol handlers are changed.

## Copy these paths into your project

1. `public/index.html` — adds the Socket.IO Lab entry link.
2. `public/socketio/` — the standalone Socket.IO area:
   - `index.html` — Socket.IO version selector.
   - `v2/` — the existing V2 separate-page lab, relocated under `public/socketio/`.
   - `v3/` — V2 workflow carried forward plus the new Connection Map experiment.

## V3 pages

- `/socketio/v3/` — V3 workspace launcher.
- `/socketio/v3/display.html` — Display workflow.
- `/socketio/v3/doctor.html` — Doctor workflow.
- `/socketio/v3/socket.html` — overall event log.
- `/socketio/v3/connections.html` — visualization experiments:
  - Topology view
  - Display / Doctor role groups
  - Connection table
  - Event timeline

## Important scope note

The current V8 backend does not expose a server-wide connection snapshot/list event. Therefore, the V3 Connection Map is deliberately labelled as an **observed V3 Lab view**: it visualizes identities and events captured by the V3 Display/Doctor tabs in the same browser profile using local storage and BroadcastChannel. It must not be interpreted as a complete inventory of every server connection or every browser/device. A true server-wide live map would require a later read-only backend reporting event/API; this patch does not change the backend.

## Test notes

JavaScript syntax checks were run on the new V3 modules. HTML/CSS and asset paths were reviewed. A live browser/server integration test was not run in this environment.
