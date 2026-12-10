import { initializeClient } from "../connections/registerConnection.js";
import { sendError } from "../utils/send.js";

export function initializeDisplay(socket, message = {}, options = {}) {
  const requestedOid = String(message?.uuid || message?.oid || "").trim();
  const result = initializeClient(socket, "display", { ...options, oid: requestedOid });
  if (result?.error) return sendError(socket, result.error, result.message);
  return result;
}

export function initializeDoctor(socket, options = {}) {
  const result = initializeClient(socket, "doctor", options);
  if (result?.error) return sendError(socket, result.error, result.message);
  return result;
}
