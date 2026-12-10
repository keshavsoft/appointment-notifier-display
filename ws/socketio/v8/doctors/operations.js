import { initializeDoctor } from "../messages/initialize.js";
import { doctorJoinChannel } from "../messages/doctorJoinChannel.js";

export const registerDoctor = (socket, options) => initializeDoctor(socket, options);
export const joinDoctorToChannel = (message, socket, options) => doctorJoinChannel(message, socket, options);
