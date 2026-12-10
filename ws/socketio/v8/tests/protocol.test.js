import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createDisplayStore } from "../storage/displayStore.js";
import { resetConnections } from "../registry.js";
import { resetChannels } from "../channels/registry.js";
import { onMessage } from "../messages/onMessage.js";
import { onDisconnect } from "../handlers/onDisconnect.js";

function fakeSocket(id) {
  return {
    id,
    connected: true,
    data: {},
    rooms: new Set(),
    received: [],
    join(room) { this.rooms.add(room); },
    emit(event, data) { this.received.push({ event, data }); }
  };
}

function lastMessage(socket, type) {
  return [...socket.received].reverse().find((item) => item.data?.type === type)?.data;
}

test("display UUID persists in displays.json and auto-restores channel across reload and store restart", () => {
  const dir = mkdtempSync(join(tmpdir(), "carecall-v4-"));
  const storePath = join(dir, "displays.json");

  try {
    resetConnections();
    resetChannels();
    const store1 = createDisplayStore(storePath);

    // 1. Fresh Display connects without UUID
    const display1 = fakeSocket("disp-1");
    onMessage({ type: "display.register" }, display1, { store: store1 });

    const ready1 = lastMessage(display1, "display.ready");
    assert.ok(ready1.oid);
    assert.equal(ready1.huid, 1);
    assert.equal(ready1.channelId, 1);
    assert.equal(ready1.restored, false);

    // 2. Doctor joins Display OID -> uses the Channel ID allocated at registration
    const doctor1 = fakeSocket("doc-1");
    onMessage({ type: "doctor.init" }, doctor1, { store: store1 });
    onMessage({ type: "doctor.channel.join", oid: ready1.oid }, doctor1, { store: store1 });

    const docCh1 = lastMessage(doctor1, "doctor.channel.ready");
    assert.equal(docCh1.channelId, 1);

    const savedJson = JSON.parse(readFileSync(storePath, "utf8"));
    assert.equal(savedJson.displays[ready1.oid].channelId, 1);
    assert.equal(savedJson.displays[ready1.oid].huid, 1);

    // 3. Display reloads (new socket) sending ONLY saved UUID from localStorage
    display1.connected = false;
    onDisconnect(display1);

    const display2 = fakeSocket("disp-2");
    onMessage({ type: "display.register", uuid: ready1.oid }, display2, { store: store1 });

    const ready2 = lastMessage(display2, "display.ready");
    const chReady2 = lastMessage(display2, "display.channel.ready");
    assert.equal(ready2.oid, ready1.oid);
    assert.equal(ready2.huid, 1);
    assert.equal(ready2.channelId, 1);
    assert.equal(ready2.restored, true);
    assert.equal(chReady2.channelId, 1);
    assert.equal(chReady2.restored, true);

    // 4. Existing Doctor sends message on channel 1 -> reaches restored Display
    onMessage({
      type: "channel.message",
      channelId: 1,
      data: { type: "token.call", number: "7" }
    }, doctor1, { store: store1 });

    const delivered = lastMessage(display2, "channel.message");
    assert.equal(delivered.data.number, "7");

    // 5. Simulate full server restart (fresh RAM + fresh store instance reading same displays.json)
    resetConnections();
    resetChannels();
    const store2 = createDisplayStore(storePath);

    const display3 = fakeSocket("disp-3");
    onMessage({ type: "display.register", uuid: ready1.oid }, display3, { store: store2 });
    const ready3 = lastMessage(display3, "display.ready");
    assert.equal(ready3.oid, ready1.oid);
    assert.equal(ready3.huid, 1);
    assert.equal(ready3.channelId, 1);
    assert.equal(ready3.restored, true);

    // Doctor reconnects and joins same OID -> still gets channelId 1 (not 2)
    const doctor2 = fakeSocket("doc-2");
    onMessage({ type: "doctor.init" }, doctor2, { store: store2 });
    onMessage({ type: "doctor.channel.join", oid: ready1.oid }, doctor2, { store: store2 });
    const docCh2 = lastMessage(doctor2, "doctor.channel.ready");
    assert.equal(docCh2.channelId, 1);

    onMessage({
      type: "channel.message",
      channelId: 1,
      data: { type: "token.call", number: "12" }
    }, doctor2, { store: store2 });
    assert.equal(lastMessage(display3, "channel.message").data.number, "12");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
