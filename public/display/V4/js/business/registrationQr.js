export function buildDoctorInviteUrl(oid) {
  const doctorUrl = new URL("/doctor/V4/", location.origin);
  doctorUrl.searchParams.set("oid", oid);
  return doctorUrl.href;
}

export function renderQrCode(container, url) {
  if (!container) return;
  container.replaceChildren();

  if (window.QRCode) {
    new window.QRCode(container, {
      text: url,
      width: 200,
      height: 200,
      colorDark: "#07131d",
      colorLight: "#ffffff",
      correctLevel: window.QRCode.CorrectLevel.M
    });
    return;
  }

  container.textContent = "QR library unavailable. Copy the OID or URL below.";
}
