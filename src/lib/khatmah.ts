import { pressMark, type Marks } from "@/data/reading";

/** Reading progress shared by the khatmah page and the reader. Stored on this device. */
export interface KhatmahData {
  pagesRead: number[];
  dailyGoal: number;
  readDates: string[]; // "YYYY-MM-DD"
}

const KEY = "tqg-khatmah";

/** The reader's own calendar day. toISOString() would file a 1 a.m. reading in India under yesterday. */
export const localDay = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function loadKhatmah(): KhatmahData {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { pagesRead: saved.pagesRead || [], dailyGoal: saved.dailyGoal || 4, readDates: saved.readDates || [] };
  } catch {
    return { pagesRead: [], dailyGoal: 4, readDates: [] };
  }
}

export function saveKhatmah(data: KhatmahData) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

const MARKS = "tqg-marks";

export function loadMarks(): Marks {
  try {
    return JSON.parse(localStorage.getItem(MARKS) || "{}");
  } catch {
    return {};
  }
}

export const clearMarks = () => localStorage.removeItem(MARKS);

/** "Read till here": saves or takes back the marker, and keeps the khatmah pages in step */
export function saveMark(surah: number, ayah: number, pageOf: number[]): Marks {
  const data = loadKhatmah();
  const { marks, add, remove } = pressMark(loadMarks(), surah, ayah, pageOf, (p) => data.pagesRead.includes(p));
  localStorage.setItem(MARKS, JSON.stringify(marks));
  saveKhatmah({
    ...data,
    pagesRead: [...data.pagesRead.filter((p) => !remove.includes(p)), ...add],
    readDates: marks[surah] ? [...new Set([...data.readDates, localDay()])] : data.readDates,
  });
  return marks;
}
