import { doctorState } from "../../state/store.js";
import { joinChannelWithOid } from "../../business/joinChannel.js";
import { openPairingModal } from "../../dom/modalView.js";

export function handleDoctorReady() {
  doctorState.doctorReady = true;

  const autoOid = doctorState.initialUrlOid || doctorState.targetOid;
  if (autoOid) {
    joinChannelWithOid(autoOid);
    return;
  }

  openPairingModal();
}
