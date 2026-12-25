const HANDOFF_KEY = "fut_handoff_text_v1";

export function setHandoffText(text: string): void {
  if (typeof window === "undefined" || !text) return;
  try {
    window.sessionStorage.setItem(HANDOFF_KEY, text.slice(0, 200_000));
  } catch {
    // ignore storage quota/privacy restrictions
  }
}

export function consumeHandoffText(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.sessionStorage.getItem(HANDOFF_KEY);
    if (val !== null) {
      window.sessionStorage.removeItem(HANDOFF_KEY);
      return val;
    }
    return null;
  } catch {
    return null;
  }
}
