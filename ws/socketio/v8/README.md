# Socket.IO Backend V8

## Files and paths

Copy the `ws/socketio/v8/` folder into the existing project:

```text
appointment-notifier-v1/
└── ws/
    └── socketio/
        ├── v7/                 # Existing — untouched
        └── v8/                 # NEW
```

Replace the supplied `app.js` and `package.json` at the project root.

## What V8 adds

- Independent backend version copied from the existing Socket.IO V7 implementation.
- `doctor.channels.list` request, restricted to initialized Doctor connections.
- Returns only Displays that currently have a live Socket.IO connection and a valid Channel ID.
- Channel records include `channelId`, `displayHuid`, `displayOid`, `isPaired`, `doctorHuid`, and `status`.
- Duplicate live Display connections using the same Display OID are cleaned up before the new connection is registered.
- Existing V7 display registration, channel switching, doctor joining, channel messaging, persistence, and dashboard behavior are retained in V8.

## Frontend protocol

Doctor V2 sends:

```js
{ type: "doctor.channels.list" }
```

V8 responds on the existing Socket.IO `message` event:

```js
{
  type: "doctor.channels.list.result",
  channels: [
    {
      channelId: 27,
      displayHuid: 150,
      displayOid: "display-uuid",
      isPaired: false,
      doctorHuid: null,
      status: "available"
    }
  ],
  requestedBy: 501,
  generatedAt: "2026-12-09T00:00:00.000Z"
}
```

Doctor V2 selects a channel by sending the existing V7-compatible join message:

```js
{ type: "doctor.channel.join", channelId: 27 }
```

## Runtime integration

`app.js` attaches only V8 at:

```text
/socket.io/v8
```

The existing V1 frontend folders are not modified. The new Display V2 and Doctor V2 folders should both connect to `/socket.io/v8`.

V8 deliberately reuses the existing display persistence file (`data/displays-v12.json`, with the existing legacy fallback) so registered Display identities and Channel IDs remain available after upgrading. V7 source files are not edited.

## Install and test

From the project root:

```bash
npm install
npm run test:socketio:v8
npm start
```

Open:

- Display V2: `/socketio/display/v2/`
- Doctor V2: `/socketio/doctor/v2/`

## Scope

This is a single-process in-memory Socket.IO registry with JSON persistence for Display records. It improves live connection cleanup and channel discovery, but it is not multi-process clustering. Horizontal scaling would require shared state and a Socket.IO adapter.
