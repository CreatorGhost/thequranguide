export interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  surah: {
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    revelationType: string;
    numberOfAyahs: number;
  };
}

// ─── Checked words, from data/quran ───
export interface QWord {
  id: number;
  position: number;
  char_type_name: "word" | "end";
  text: string;
  translation: { text: string } | null;
  transliteration: { text: string } | null;
}

export interface QVerse {
  id: number;
  verse_number: number;
  verse_key: string;
  words: QWord[];
}

export type ViewMode = "reading" | "translation" | "word-by-word";

export interface SurahInfo {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  startPage: number;
  revelationType: "Meccan" | "Medinan";
}

export interface JuzInfo {
  number: number;
  startPage: number;
  startSurah: number;
  startAyah: number;
}

export interface SurahGroup {
  surah: Ayah["surah"];
  ayahs: Ayah[];
}

export interface VersesGroup {
  chapterId: number;
  verses: QVerse[];
}

export interface AyahPlayData {
  ayahNum: number;
  verseKey: string;
  words: QWord[];
}
