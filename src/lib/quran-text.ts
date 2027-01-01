import { SURAHS } from "@/data/surahs";
import type { Ayah, QVerse } from "@/types/quran";
import { TOTAL_PAGES } from "@/lib/utils";

/** data/quran/<surah>.json: the checked text, see data/quran/REPORT.md. Never fetch words from quran.com directly. */
interface SurahFile {
  surah: number;
  verses: { n: number; page: number; juz: number; en: string; words: string[][] }[];
}

const FIRST_AYAH = SURAHS.map((_, i) => SURAHS.slice(0, i).reduce((n, s) => n + s.numberOfAyahs, 0));
const MANZIL_STARTS = [1, 5, 10, 17, 26, 37, 50];

/** Everything on one page of the mushaf, from our own files. Each surah is its own download. */
export async function loadPage(page: number): Promise<{ ayahs: Ayah[]; verses: QVerse[]; english: { key: string; text: string }[] }> {
  const onPage = SURAHS.filter((s, i) => s.startPage <= page && (SURAHS[i + 1]?.startPage ?? TOTAL_PAGES) >= page);
  const files: SurahFile[] = await Promise.all(onPage.map((s) => import(`../../data/quran/${s.number}.json`).then((m) => m.default)));

  const ayahs: Ayah[] = [];
  const verses: QVerse[] = [];
  const english: { key: string; text: string }[] = [];
  for (const f of files) {
    const { startPage: _, ...surah } = SURAHS[f.surah - 1];
    for (const v of f.verses) {
      if (v.page !== page) continue;
      const number = FIRST_AYAH[f.surah - 1] + v.n;
      const key = `${f.surah}:${v.n}`;
      const manzil = MANZIL_STARTS.filter((s) => s <= f.surah).length;
      ayahs.push({ number, text: v.words.map((w) => w[0]).join(" "), numberInSurah: v.n, juz: v.juz, manzil, page, surah });
      verses.push({
        id: number,
        verse_number: v.n,
        verse_key: key,
        words: [
          ...v.words.map(([text, meaning, sound], k) => ({
            id: number * 1000 + k + 1,
            position: k + 1, // also the number of the word's recording
            char_type_name: "word" as const,
            text,
            translation: { text: meaning },
            transliteration: { text: sound },
          })),
          { id: number * 1000, position: 0, char_type_name: "end" as const, text: "", translation: null, transliteration: null },
        ],
      });
      english.push({ key, text: v.en });
    }
  }
  return { ayahs, verses, english };
}

/** The mushaf page a verse is on, or null if there is no such verse */
export async function pageOf(surah: number, ayah: number): Promise<number | null> {
  if (!SURAHS[surah - 1]) return null;
  const file: SurahFile = (await import(`../../data/quran/${surah}.json`)).default;
  return file.verses[ayah - 1]?.page ?? null;
}

/** Arabic of a few verses, keyed "2:255" */
export async function arabicOf(list: { surah: number; ayah: number }[]): Promise<Record<string, string>> {
  const surahs = [...new Set(list.map((v) => v.surah))];
  const files: SurahFile[] = await Promise.all(surahs.map((n) => import(`../../data/quran/${n}.json`).then((m) => m.default)));
  return Object.fromEntries(list.map((v) => [`${v.surah}:${v.ayah}`, files[surahs.indexOf(v.surah)].verses[v.ayah - 1].words.map((w) => w[0]).join(" ")]));
}
