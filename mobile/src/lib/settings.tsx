import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { pressMark, type Marks } from "@content/reading";
import { loadSurah, type Reciter } from "./quran";

export type ThemeName = "dark" | "light" | "sepia";
export type ReadMode = "translation" | "arabic" | "words";

export interface Settings {
  theme: ThemeName;
  textScale: number;
  mode: ReadMode;
  reciter: Reciter;
  last: { surah: number; ayah: number } | null;
  goal: number;
  /** page → day it was read, "YYYY-MM-DD" */
  pages: Record<string, string>;
  /** surah → where "Read till here" was last pressed */
  marks: Marks;
}

const DEFAULTS: Settings = { theme: "dark", textScale: 1, mode: "translation", reciter: "alafasy", last: null, goal: 4, pages: {}, marks: {} };
const KEY = "quran-guide-settings";

const Ctx = createContext<{ s: Settings; set: (p: Partial<Settings>) => void }>({ s: DEFAULTS, set: () => {} });
export const useSettings = () => useContext(Ctx);

export function SettingsProvider({ children, onReady }: { children: ReactNode; onReady: () => void }) {
  const [s, setS] = useState<Settings | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setS({ ...DEFAULTS, ...(raw ? JSON.parse(raw) : null) }))
      .catch(() => setS(DEFAULTS))
      .finally(onReady);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = useCallback((p: Partial<Settings>) => {
    setS((old) => {
      const next = { ...(old ?? DEFAULTS), ...p };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  return s ? <Ctx.Provider value={{ s, set }}>{children}</Ctx.Provider> : null;
}

/** Local calendar day, not UTC: reading at 1 a.m. belongs to today */
export const day = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** What changes when "Read till here" is pressed: the marker, and the pages it finishes or takes back */
export function pressed(s: Settings, surah: number, ayah: number): Partial<Settings> {
  const { marks, add, remove } = pressMark(s.marks, surah, ayah, loadSurah(surah).verses.map((v) => v.page), (p) => !!s.pages[p]);
  const pages = { ...s.pages };
  for (const p of remove) delete pages[p];
  for (const p of add) pages[p] = day();
  return { marks, pages };
}

/** Days with any reading */
export const readDays = (s: Settings) => new Set([...Object.values(s.pages), ...Object.values(s.marks).map((m) => day(new Date(m.at)))]);

export function streak(days: Set<string>, today = new Date()) {
  const d = new Date(today);
  if (!days.has(day(d))) d.setDate(d.getDate() - 1); // today isn't over yet
  let n = 0;
  while (days.has(day(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
