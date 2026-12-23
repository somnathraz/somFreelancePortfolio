// Each chat message spends Gemini quota, so cap how many one visitor can send.
// Kept in memory, so it applies per server instance, not globally.

const WINDOW_MS = 60 * 60 * 1000;
const MAX_MESSAGES_PER_IP = 30;

const messageTimes = new Map<string, number[]>();

/** Counts this message, or returns false when the IP has sent too many. */
export function allowChatMessage(ip: string): boolean {
  const now = Date.now();
  for (const [key, times] of messageTimes) {
    const recent = times.filter((time) => now - time < WINDOW_MS);
    if (recent.length) messageTimes.set(key, recent);
    else messageTimes.delete(key);
  }

  const recent = messageTimes.get(ip) ?? [];
  if (recent.length >= MAX_MESSAGES_PER_IP) return false;
  messageTimes.set(ip, [...recent, now]);
  return true;
}
