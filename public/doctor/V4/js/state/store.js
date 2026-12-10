import { getSavedTargetOid } from "../storage/oidStorage.js";

const params = new URLSearchParams(location.search);
const initialUrlOid = String(params.get("oid") || "").trim();

export const doctorState = {
  socket: null,
  doctorReady: false,
  initialUrlOid,
  targetOid: initialUrlOid || getSavedTargetOid(),
  targetChannelId: null,
  channelId: null,
  displayHuid: null,
  currentDigits: "",
  lastSentNumber: 0,
  pendingSentNumber: "",
  activeCall: null
};

export function resetDoctorSession() {
  doctorState.doctorReady = false;
  doctorState.targetChannelId = null;
  doctorState.channelId = null;
  doctorState.displayHuid = null;
}
