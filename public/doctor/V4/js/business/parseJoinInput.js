export function parseJoinInput(rawValue) {
  const trimmed = String(rawValue || "").trim();
  if (!trimmed) return null;
  if (/^\d+$/.test(trimmed)) {
    const channelId = Number(trimmed);
    return Number.isSafeInteger(channelId) && channelId > 0 ? { channelId } : null;
  }
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed?.oid === "string" && parsed.oid.trim()) return { oid: parsed.oid.trim() };
      const channelId = Number(parsed?.channelId);
      if (Number.isSafeInteger(channelId) && channelId > 0) return { channelId };
    } catch { return null; }
  }
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      const oid = String(url.searchParams.get("oid") || "").trim();
      if (oid) return { oid };
      const channelId = Number(url.searchParams.get("channelId"));
      if (Number.isSafeInteger(channelId) && channelId > 0) return { channelId };
      return null;
    } catch { return null; }
  }
  return { oid: trimmed };
}
