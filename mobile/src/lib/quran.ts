import { SURAHS } from "@content/surahs";
import { FILES, type SurahFile } from "./quran-files";

export { SURAHS };
export type { Verse, Word } from "./quran-files";

export const TOTAL_PAGES = 604;
export const surahInfo = (n: number) => SURAHS[n - 1];
export const loadSurah = (n: number): SurahFile => FILES[n]();

const offsets = SURAHS.reduce<number[]>((acc, s, i) => [...acc, (acc[i] ?? 0) + s.numberOfAyahs], [0]);
/** Position of a verse in the whole Quran, 1 to 6236 */
export const globalAyah = (surah: number, ayah: number) => offsets[surah - 1] + ayah;

const p3 = (n: number) => String(n).padStart(3, "0");
/** Recordings are numbered by word position. quran.com's own links skip numbers after pause marks. */
export const wordAudio = (s: number, a: number, w: number) => `https://audio.qurancdn.com/wbw/${p3(s)}_${p3(a)}_${p3(w)}.mp3`;

export const RECITERS = {
  alafasy: { name: "Mishary Alafasy", path: "128/ar.alafasy" },
  abdulbasit: { name: "Abdul Basit", path: "192/ar.abdulbasitmurattal" },
  sudais: { name: "Abdurrahman As-Sudais", path: "192/ar.abdurrahmaansudais" },
} as const;
export type Reciter = keyof typeof RECITERS;
export const ayahAudio = (r: Reciter, s: number, a: number) =>
  `https://cdn.islamic.network/quran/audio/${RECITERS[r].path}/${globalAyah(s, a)}.mp3`;

const DIGITS = "٠١٢٣٤٥٦٧٨٩";
export const arabicNumber = (n: number) => String(n).replace(/\d/g, (d) => DIGITS[+d]);

/** The Quran font's own space is too narrow, so words run together without extra ones */
export const GAP = "   ";
export const spaced = (t: string) => t.replace(/ +/g, GAP);
export const BISMILLAH = spaced("بِسۡمِ اللهِ الرَّحۡمٰنِ الرَّحِيۡمِ");
