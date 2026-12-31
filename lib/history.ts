import type { HistoryItem } from "./types";

const STORAGE_KEY = "saveit_history_v1";
const MAX_ITEMS = 24;

export function loadHistory(): HistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_ITEMS).filter(isValidHistoryItem);
  } catch {
    return [];
  }
}

export function saveHistoryItem(item: HistoryItem): HistoryItem[] {
  const existing = loadHistory();
  // Deduplicate by URL + format label, keeping the newest save at the top
  const filtered = existing.filter(
    (entry) => !(entry.url === item.url && entry.formatLabel === item.formatLabel)
  );
  const next = [item, ...filtered].slice(0, MAX_ITEMS);
  persistHistory(next);
  return next;
}

export function removeHistoryItem(id: string): HistoryItem[] {
  const next = loadHistory().filter((entry) => entry.id !== id);
  persistHistory(next);
  return next;
}

export function clearHistory(): HistoryItem[] {
  persistHistory([]);
  return [];
}

function persistHistory(items: HistoryItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Handle quota exceeded or disabled storage gracefully
  }
}

function isValidHistoryItem(val: unknown): val is HistoryItem {
  if (!val || typeof val !== "object") return false;
  const v = val as Partial<HistoryItem>;
  return (
    typeof v.id === "string" &&
    typeof v.url === "string" &&
    typeof v.title === "string" &&
    typeof v.platform === "string" &&
    typeof v.formatLabel === "string" &&
    typeof v.savedAt === "number"
  );
}
