import type { QWord } from "@/types/quran";

const ARABIC_DIGITS = ["\u0660", "\u0661", "\u0662", "\u0663", "\u0664", "\u0665", "\u0666", "\u0667", "\u0668", "\u0669"];

export function toArabicNum(n: number): string {
  return String(n)
    .split("")
    .map((c) => ARABIC_DIGITS[parseInt(c)] || c)
    .join("");
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "");
}

export function getWordAudioUrl(word: QWord, verseKey: string): string {
  const [chapter, verse] = verseKey.split(":");
  return `https://audio.qurancdn.com/wbw/${chapter.padStart(3, "0")}_${verse.padStart(3, "0")}_${String(word.position).padStart(3, "0")}.mp3`;
}

export function getAyahAudioUrl(globalAyahNum: number, reciter = "ar.alafasy"): string {
  const reciterMap: Record<string, string> = {
    "ar.alafasy": "https://cdn.islamic.network/quran/audio/128/ar.alafasy",
    "ar.abdulbasit": "https://cdn.islamic.network/quran/audio/192/ar.abdulbasitmurattal",
    "ar.sudais": "https://cdn.islamic.network/quran/audio/192/ar.abdurrahmaansudais",
  };
  const base = reciterMap[reciter] || reciterMap["ar.alafasy"];
  return `${base}/${globalAyahNum}.mp3`;
}

// Indo-Pak text (quran.com, 1:1): the PDMS font misplaces marks on Uthmani-encoded text
export const BISMILLAH = "بِسۡمِ اللهِ الرَّحۡمٰنِ الرَّحِيۡمِ";

export const TOTAL_PAGES = 604;

/** For matching names however people type them: "yasin", "ya sin" and "Ya-Sin" are the same */
export const plain = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, "");

/** "2:255" or "2 255" */
export function parseVerse(t: string): { surah: number; ayah: number } | null {
  const m = t.trim().match(/^(\d{1,3})\s*[:\s]\s*(\d{1,3})$/);
  return m ? { surah: +m[1], ayah: +m[2] } : null;
}
