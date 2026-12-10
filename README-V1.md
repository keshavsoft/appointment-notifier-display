# CareCall direct-display V1

This is an isolated first implementation of direct display targeting. It contains no channel registry, channel IDs, channel join flow, or shared frontend folder.

## Added files
- `ws/v1/attachSocketIoServer.js` — direct Socket.IO server, `/socket.io/v1`.
- `app.js` — keeps V8 attached and adds V1 on a separate Socket.IO path.
- `public/display/V1/index.html` — display UI based on the existing V5 visual design.
- `public/doctor/V1/index.html` — standalone doctor UI with live display selection and token keypad.

## Server hookup
The included `app.js` attaches both V8 and V1 on separate paths. The existing V8 implementation file is not modified.

## URLs
- Display: `/display/V1/`
- Doctor: `/doctor/V1/`

Display identity is generated once and stored in localStorage. The doctor receives the list of currently connected displays and selects one. Token messages are sent directly to that display socket.

V1 currently keeps display presence in memory; a display appears when online and disappears on disconnect.
