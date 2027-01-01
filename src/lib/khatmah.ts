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

/** Marks or unmarks a page and returns whether it is now read */
export function togglePage(page: number): boolean {
  const data = loadKhatmah();
  const read = !data.pagesRead.includes(page);
  const pagesRead = read ? [...data.pagesRead, page] : data.pagesRead.filter((p) => p !== page);
  const readDates = read ? [...new Set([...data.readDates, localDay()])] : data.readDates;
  saveKhatmah({ ...data, pagesRead, readDates });
  return read;
}
