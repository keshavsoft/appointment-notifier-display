import { clearSavedDisplayUuid } from "../../storage/uuidStorage.js";
import { connectDisplaySocket } from "../connect.js";

export function handleDisplayRetired() {
  clearSavedDisplayUuid();
  connectDisplaySocket();
}
