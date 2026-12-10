import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createDisplayStore } from "../storage/displayStore.js";
import { resetConnections } from "../registry.js";
import { resetChannels, getChannel } from "../channels/registry.js";
import { onMessage } from "../messages/onMessage.js";
import { onDisconnect } from "../handlers/onDisconnect.js";
function fakeSocket(id) { return { id, connected: true, data: {}, rooms: new Set(), received: [], join(room) { this.rooms.add(room); }, leave(room) { this.rooms.delete(room); }, emit(event,data) { this.received.push({event,data}); } }; }
function lastMessage(socket,type) { return [...socket.received].reverse().find((item)=>item.data?.type===type)?.data; }
test("two Displays get persistent IDs and Doctors join the correct Display by Channel ID",()=>{
 const dir=mkdtempSync(join(tmpdir(),"cc-v6-")); const path=join(dir,"displays.json");
 try { resetConnections(); resetChannels(); const store=createDisplayStore(path); const d1=fakeSocket("d1"),d2=fakeSocket("d2");
  onMessage({type:"display.register"},d1,{store}); onMessage({type:"display.register"},d2,{store}); const r1=lastMessage(d1,"display.ready"),r2=lastMessage(d2,"display.ready"); assert.equal(r1.channelId,1); assert.equal(r2.channelId,2);
  const m1=fakeSocket("m1"),m2=fakeSocket("m2"); onMessage({type:"doctor.init"},m1,{store}); onMessage({type:"doctor.init"},m2,{store}); onMessage({type:"doctor.channel.join",channelId:2},m2,{store}); onMessage({type:"doctor.channel.join",channelId:1},m1,{store});
  assert.equal(lastMessage(m1,"doctor.channel.ready").displayOid,r1.oid); assert.equal(lastMessage(m2,"doctor.channel.ready").displayOid,r2.oid); assert.ok(getChannel(1).members.has(m1)); assert.ok(getChannel(2).members.has(m2));
  onMessage({type:"channel.message",channelId:2,data:{type:"token.call",number:"25"}},m2,{store}); assert.equal(lastMessage(d2,"channel.message").data.number,"25"); assert.equal(lastMessage(d1,"channel.message"),undefined);
  const saved=JSON.parse(readFileSync(path,"utf8")); assert.equal(saved.displays[r1.oid].channelId,1); assert.equal(saved.displays[r2.oid].channelId,2);
 } finally { resetConnections(); resetChannels(); rmSync(dir,{recursive:true,force:true}); }
});
test("legacy Display with null Channel ID is assigned once and retains it after reconnect",()=>{
 const dir=mkdtempSync(join(tmpdir(),"cc-v6-migrate-")); const path=join(dir,"displays.json");
 try { resetConnections(); resetChannels(); const oid="legacy-display"; writeFileSync(path,JSON.stringify({nextHuid:8,nextChannelId:7,displays:{[oid]:{oid,huid:7,channelId:null,doctorHuid:null,createdAt:"2026-01-01T00:00:00.000Z",updatedAt:"2026-01-01T00:00:00.000Z"}}})); const store=createDisplayStore(path); const d1=fakeSocket("old"); onMessage({type:"display.register",uuid:oid},d1,{store}); assert.equal(lastMessage(d1,"display.ready").channelId,7); d1.connected=false; onDisconnect(d1); const d2=fakeSocket("new"); onMessage({type:"display.register",uuid:oid},d2,{store}); assert.equal(lastMessage(d2,"display.ready").channelId,7);
 } finally { resetConnections(); resetChannels(); rmSync(dir,{recursive:true,force:true}); }
});
test("unknown Channel ID returns protocol error",()=>{ const dir=mkdtempSync(join(tmpdir(),"cc-v6-missing-")); try { resetConnections(); resetChannels(); const store=createDisplayStore(join(dir,"displays.json")); const m=fakeSocket("doctor"); onMessage({type:"doctor.init"},m,{store}); onMessage({type:"doctor.channel.join",channelId:999},m,{store}); assert.equal(lastMessage(m,"system.error").code,"channel.not.found"); } finally { resetConnections(); resetChannels(); rmSync(dir,{recursive:true,force:true}); } });


test("Display detach preserves its Channel ID and allows a new Doctor to reconnect by that ID", () => {
  const dir = mkdtempSync(join(tmpdir(), "cc-v6-detach-"));
  const path = join(dir, "displays.json");
  try {
    resetConnections(); resetChannels();
    const store = createDisplayStore(path);
    const display = fakeSocket("display");
    onMessage({ type: "display.register" }, display, { store });
    const oid = lastMessage(display, "display.ready").oid;
    const channelId = lastMessage(display, "display.ready").channelId;
    const doctorOne = fakeSocket("doctor-one");
    onMessage({ type: "doctor.init" }, doctorOne, { store });
    onMessage({ type: "doctor.channel.join", channelId }, doctorOne, { store });
    onMessage({ type: "display.channel.detach" }, display, { store });
    assert.equal(store.getDisplay(oid).channelId, channelId);
    assert.equal(store.getDisplay(oid).doctorHuid, null);
    const doctorTwo = fakeSocket("doctor-two");
    onMessage({ type: "doctor.init" }, doctorTwo, { store });
    onMessage({ type: "doctor.channel.join", channelId }, doctorTwo, { store });
    assert.equal(lastMessage(doctorTwo, "doctor.channel.ready").channelId, channelId);
  } finally {
    resetConnections(); resetChannels(); rmSync(dir, { recursive: true, force: true });
  }
});
