export const displayState = {
  socket: null,
  oid: "",
  huid: null,
  channelId: null,
  doctorInviteUrl: "",
  activeCall: null,
  voiceEnabled: true,
  audioCtx: null,
  audioCache: {},
  joinedChannels: new Set()
};

export function resetDisplaySession() {
  displayState.oid = "";
  displayState.huid = null;
  displayState.channelId = null;
  displayState.doctorInviteUrl = "";
  displayState.joinedChannels.clear();
}
