import type { JuzInfo } from "@/types/quran";

/**
 * The 30 paras as South Asian mushafs divide them, to go with our Indo-Pak text. Each is named after its opening words.
 * Madinah mushafs start juz 4, 7, 11, 20, 21 and 23 a few ayahs away, so the `juz` in data/quran can differ there.
 * Checked on 2 January 2027 against dawateislami.net/quran/para-1 to para-30. Para 14 opens at 15:2 in print;
 * it is 15:1 here so the surah isn't split after one ayah.
 */
export const JUZ: JuzInfo[] = [
  { number: 1, startPage: 1, startSurah: 1, startAyah: 1 },
  { number: 2, startPage: 22, startSurah: 2, startAyah: 142 },
  { number: 3, startPage: 42, startSurah: 2, startAyah: 253 },
  { number: 4, startPage: 62, startSurah: 3, startAyah: 92 },
  { number: 5, startPage: 82, startSurah: 4, startAyah: 24 },
  { number: 6, startPage: 102, startSurah: 4, startAyah: 148 },
  { number: 7, startPage: 121, startSurah: 5, startAyah: 83 },
  { number: 8, startPage: 142, startSurah: 6, startAyah: 111 },
  { number: 9, startPage: 162, startSurah: 7, startAyah: 88 },
  { number: 10, startPage: 182, startSurah: 8, startAyah: 41 },
  { number: 11, startPage: 202, startSurah: 9, startAyah: 94 },
  { number: 12, startPage: 222, startSurah: 11, startAyah: 6 },
  { number: 13, startPage: 242, startSurah: 12, startAyah: 53 },
  { number: 14, startPage: 262, startSurah: 15, startAyah: 1 },
  { number: 15, startPage: 282, startSurah: 17, startAyah: 1 },
  { number: 16, startPage: 302, startSurah: 18, startAyah: 75 },
  { number: 17, startPage: 322, startSurah: 21, startAyah: 1 },
  { number: 18, startPage: 342, startSurah: 23, startAyah: 1 },
  { number: 19, startPage: 362, startSurah: 25, startAyah: 21 },
  { number: 20, startPage: 382, startSurah: 27, startAyah: 60 },
  { number: 21, startPage: 401, startSurah: 29, startAyah: 45 },
  { number: 22, startPage: 422, startSurah: 33, startAyah: 31 },
  { number: 23, startPage: 441, startSurah: 36, startAyah: 22 },
  { number: 24, startPage: 462, startSurah: 39, startAyah: 32 },
  { number: 25, startPage: 482, startSurah: 41, startAyah: 47 },
  { number: 26, startPage: 502, startSurah: 46, startAyah: 1 },
  { number: 27, startPage: 522, startSurah: 51, startAyah: 31 },
  { number: 28, startPage: 542, startSurah: 58, startAyah: 1 },
  { number: 29, startPage: 562, startSurah: 67, startAyah: 1 },
  { number: 30, startPage: 582, startSurah: 78, startAyah: 1 },
];
