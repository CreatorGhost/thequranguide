import type { Section } from "@/data/reading";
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

/** One section of the reader, from our own files, with the mushaf page of every ayah in its surah */
export async function loadSection({ surah: n, from, to }: Section): Promise<{ ayahs: Ayah[]; verses: QVerse[]; english: { key: string; text: string }[]; pageOf: number[] }> {
  const f: SurahFile = (await import(`../../data/quran/${n}.json`)).default;
  const { startPage: _, ...surah } = SURAHS[n - 1];

  const ayahs: Ayah[] = [];
  const verses: QVerse[] = [];
  const english: { key: string; text: string }[] = [];
  for (const v of f.verses.slice(from - 1, to)) {
    const number = FIRST_AYAH[n - 1] + v.n;
    const key = `${n}:${v.n}`;
    const manzil = MANZIL_STARTS.filter((s) => s <= n).length;
    ayahs.push({ number, text: v.words.map((w) => w[0]).join(" "), numberInSurah: v.n, juz: v.juz, manzil, page: v.page, surah });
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
  return { ayahs, verses, english, pageOf: f.verses.map((v) => v.page) };
}

/** The first ayah on a page of the 604-page mushaf */
export async function firstOnPage(page: number): Promise<{ surah: number; ayah: number } | null> {
  for (const s of SURAHS.filter((x, i) => x.startPage <= page && (SURAHS[i + 1]?.startPage ?? TOTAL_PAGES) >= page)) {
    const f: SurahFile = (await import(`../../data/quran/${s.number}.json`)).default;
    const v = f.verses.find((x) => x.page === page);
    if (v) return { surah: s.number, ayah: v.n };
  }
  return null;
}

/** Arabic of a few verses, keyed "2:255" */
export async function arabicOf(list: { surah: number; ayah: number }[]): Promise<Record<string, string>> {
  const surahs = [...new Set(list.map((v) => v.surah))];
  const files: SurahFile[] = await Promise.all(surahs.map((n) => import(`../../data/quran/${n}.json`).then((m) => m.default)));
  return Object.fromEntries(list.map((v) => [`${v.surah}:${v.ayah}`, files[surahs.indexOf(v.surah)].verses[v.ayah - 1].words.map((w) => w[0]).join(" ")]));
}
