const DOCTOR_OID_KEY = "carecall.doctor.displayUuid";

export function getSavedTargetOid() {
  const params = new URLSearchParams(location.search);
  if (params.get("fresh") === "1") {
    localStorage.removeItem(DOCTOR_OID_KEY);
    return "";
  }
  return String(localStorage.getItem(DOCTOR_OID_KEY) || "").trim();
}

export function saveTargetOid(oid) {
  const clean = String(oid || "").trim();
  if (clean) localStorage.setItem(DOCTOR_OID_KEY, clean);
}

export function clearSavedTargetOid() {
  localStorage.removeItem(DOCTOR_OID_KEY);
}
