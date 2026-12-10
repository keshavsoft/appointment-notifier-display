import test from "node:test";
import assert from "node:assert/strict";
import { listAvailableChannels } from "../channels/listAvailableChannels.js";
import { registerConnection, resetConnections } from "../registry.js";
import { listDoctorChannels } from "../messages/listDoctorChannels.js";

function createSocket() {
  return {
    connected: true,
    data: {},
    sent: [],
    emit(event, payload) { this.sent.push({ event, payload }); },
    join() {},
    leave() {},
    disconnect() { this.connected = false; }
  };
}

test("lists only online Displays with valid channel IDs", () => {
  const store = {
    listDisplays: () => [
      { oid: "online-b", huid: 202, channelId: 29, doctorHuid: null },
      { oid: "offline", huid: 203, channelId: 33, doctorHuid: null },
      { oid: "invalid", huid: 204, channelId: 0, doctorHuid: null },
      { oid: "online-a", huid: 201, channelId: 27, doctorHuid: 99 }
    ]
  };
  const live = new Map([
    ["online-a", { role: "display", socket: { connected: true }, huid: 201 }],
    ["online-b", { role: "display", socket: { connected: true }, huid: 202 }],
    ["offline", { role: "display", socket: { connected: false }, huid: 203 }],
    ["invalid", { role: "display", socket: { connected: true }, huid: 204 }]
  ]);

  const channels = listAvailableChannels(store, (oid) => live.get(oid));
  assert.deepEqual(channels.map(({ channelId }) => channelId), [27, 29]);
  assert.equal(channels[0].isPaired, true);
  assert.equal(channels[1].isPaired, false);
});

test("Doctor can request the available channel list after initialization", () => {
  resetConnections();
  const doctorSocket = createSocket();
  const store = {
    allocateHuid: () => 501,
    listDisplays: () => [
      { oid: "display-1", huid: 150, channelId: 27, doctorHuid: null }
    ]
  };
  registerConnection(doctorSocket, "doctor", { store });

  const displaySocket = { connected: true };
  listDoctorChannels(doctorSocket, {
    store,
    getConnection: (oid) => oid === "display-1"
      ? { role: "display", socket: displaySocket, huid: 150 }
      : null
  });

  const response = doctorSocket.sent.at(-1)?.payload;
  assert.equal(response.type, "doctor.channels.list.result");
  assert.deepEqual(response.channels.map(({ channelId }) => channelId), [27]);
  resetConnections();
});

test("uninitialized sockets cannot request available channels", () => {
  const socket = createSocket();
  listDoctorChannels(socket, { store: { listDisplays: () => [] } });
  assert.equal(socket.sent.at(-1)?.payload?.code, "doctor.initialize.required");
});
