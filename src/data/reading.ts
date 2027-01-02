// Shared by the website and the app: what counts as one page, and the "Read till here" marker.
import { JUZ } from "./juz";
import { SURAHS } from "./surahs";

/** One page of the reader. It ends only where the surah or the para ends. */
export interface Section {
  surah: number;
  from: number;
  to: number;
  para: number;
}

export const SECTIONS: Section[] = SURAHS.flatMap((s) => {
  const starts = [1, ...JUZ.filter((j) => j.startSurah === s.number && j.startAyah > 1).map((j) => j.startAyah)];
  return starts.map((from, i) => ({
    surah: s.number,
    from,
    to: (starts[i + 1] ?? s.numberOfAyahs + 1) - 1,
    para: JUZ.filter((j) => j.startSurah < s.number || (j.startSurah === s.number && j.startAyah <= from)).length,
  }));
});

/** -1 if there is no such ayah */
export const sectionIndex = (surah: number, ayah: number) => SECTIONS.findIndex((x) => x.surah === surah && ayah >= x.from && ayah <= x.to);

/** What the button to section i says */
export const sectionName = (i: number, besideSurah: number) =>
  SECTIONS[i].surah === besideSurah ? `Para ${SECTIONS[i].para}` : SURAHS[SECTIONS[i].surah - 1].englishName;

/** Where the reader stopped in a surah, and when. `pages` are the mushaf pages this press counted as read. */
export interface Mark {
  ayah: number;
  at: string;
  pages: number[];
}
export type Marks = Record<number, Mark>;

/**
 * Pressing "Read till here". It counts every mushaf page finished since the last marker, or since the section began.
 * Pressing the marked ayah again takes the marker back. `pageOf` is the mushaf page of each ayah of the surah, in order.
 */
export function pressMark(marks: Marks, surah: number, ayah: number, pageOf: number[], isRead: (page: number) => boolean, now = new Date()) {
  const { [surah]: old, ...rest } = marks;
  if (old?.ayah === ayah) return { marks: rest as Marks, add: [], remove: old.pages };

  const start = SECTIONS[sectionIndex(surah, ayah)].from;
  const from = old && old.ayah >= start && old.ayah < ayah ? old.ayah + 1 : start;
  const done: number[] = [];
  for (let n = from; n <= ayah; n++) {
    const next = pageOf[n] ?? SURAHS[surah]?.startPage; // page of the following ayah
    if (next !== pageOf[n - 1]) done.push(pageOf[n - 1]);
  }
  const back = old && old.ayah > ayah ? old.pages : []; // moved back: pages past the new place no longer count
  const add = done.filter((p) => !isRead(p));
  const mark = { ayah, at: now.toISOString(), pages: [...back.filter((p) => done.includes(p)), ...add] };
  return { marks: { ...rest, [surah]: mark } as Marks, add, remove: back.filter((p) => !done.includes(p)) };
}

/** "2 Jan 2027, 4:15 pm" */
export const stamp = (at: string) =>
  new Date(at).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });

export const markText = (surah: number, mark: Mark) =>
  `${mark.ayah === SURAHS[surah - 1].numberOfAyahs ? "Completed" : `Read till ayah ${mark.ayah}`} · ${stamp(mark.at)}`;

/** The most recent marker of all surahs */
export function lastMark(marks: Marks): { surah: number; mark: Mark } | null {
  const [surah, mark] = Object.entries(marks).sort((a, b) => b[1].at.localeCompare(a[1].at))[0] ?? [];
  return mark ? { surah: Number(surah), mark } : null;
}
