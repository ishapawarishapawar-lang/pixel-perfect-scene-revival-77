import { useSyncExternalStore } from "react";
import { SEED } from "./seed";
import type { State, User } from "./types";

// Phase 1 demo store: everything lives in the browser (localStorage). Phase 2 replaces this module
// and actions.ts with real API calls; components only talk to useDb() and the action functions.
const KEY = "csr-connected-portal-demo-v1";

let state: State = SEED;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the demo keeps working in memory.
  }
}

function isState(v: unknown): v is State {
  if (typeof v !== "object" || v === null) return false;
  const keys = Object.keys(SEED).filter((k) => k !== "hydrated");
  return keys.every((k) => k in v) && "users" in v && Array.isArray(v.users);
}

export const getState = (): State => state;

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Loads saved demo data once the page is running in the browser. */
export function hydrate(): void {
  if (state.hydrated) return;
  let next: State = { ...structuredClone(SEED), hydrated: true };
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (isState(parsed)) next = { ...parsed, hydrated: true };
  } catch {
    // Unreadable saved data: start from the sample data.
  }
  state = next;
  emit();
}

export function mutate(fn: (draft: State) => void): void {
  const draft = structuredClone(state);
  fn(draft);
  state = draft;
  persist();
  emit();
}

export function resetDemo(): void {
  state = { ...structuredClone(SEED), hydrated: true };
  persist();
  emit();
}

export function useDb(): State {
  return useSyncExternalStore(subscribe, getState, () => SEED);
}

export function useCurrentUser(): User | null {
  const db = useDb();
  return db.users.find((u) => u.id === db.sessionUserId) ?? null;
}
