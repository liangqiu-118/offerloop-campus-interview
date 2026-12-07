import { OfferLoopState } from "@/types/offerloop";

const STORAGE_KEY = "offerloop_state_v1";

export function loadOfferLoopState(): OfferLoopState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OfferLoopState;
    if (!parsed || !parsed.resume || !parsed.versions) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveOfferLoopState(state: OfferLoopState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function clearOfferLoopState(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
