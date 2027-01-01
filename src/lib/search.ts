/** Keyword search over the English meaning of the Quran. Runs in the browser, no backend. */

/** data/quran/en.json: one list of verses per surah */
export type EnglishIndex = string[][];
export interface Hit { surah: number; ayah: number; text: string; words: string[] }

// Words people wrap around what they are really looking for
const FILLER = new Set(
  "a about all an and any are ayah ayahs ayat be by can did do does find for from give holy how i in is it koran me my of on or please quran quranic qur'an said say says show some story stories surah tell that the their them there these they this to verse verses was we were what when where which who why will with you your".split(" ")
);

// Common searches whose word is not the one this translation uses
const ALSO: Record<string, string[]> = {
  charity: ["zakah", "spend"], gratitude: ["grateful", "thank"], thankfulness: ["grateful", "thank"], grateful: ["thank"],
  paradise: ["garden"], heaven: ["garden", "paradise"], jannah: ["garden", "paradise"], hell: ["fire", "hellfire"], jahannam: ["hellfire", "fire"],
  god: ["allah"], sabr: ["patien"], patience: ["patien", "persever"], salah: ["prayer"], namaz: ["prayer"], fasting: ["fast"], ramadan: ["ramadhan"], ramzan: ["ramadhan"],
  jesus: ["jesus", "messiah"], isa: ["jesus"], musa: ["moses"], ibrahim: ["abraham"], yusuf: ["joseph"], nuh: ["noah"], maryam: ["mary"], dawud: ["david"], sulayman: ["solomon"], adam: ["adam"],
  parents: ["parent", "mother", "father"], anxiety: ["fear", "grieve", "distress"], sadness: ["grieve", "grief"], marriage: ["marry", "wives", "spouse"], death: ["die", "dead"],
};

const clean = (t: string) => t.toLowerCase().replace(/[^a-z' ]/g, " ");

/** "forgiveness", "forgiving" and "forgive" all become "forgiv" */
export function stem(w: string) {
  const s = w.replace(/'s$|'/g, "").replace(/(fulness|iveness|ness|ience|ance|ingly|ing|ful|ed|es|ly|s|y|e)$/, (m) => (m === "iveness" ? "iv" : m === "ience" ? "ien" : ""));
  return s.length >= 3 ? s : w;
}

export function searchVerses(index: EnglishIndex, query: string, limit = 60): { hits: Hit[]; total: number } {
  const asked = clean(query).split(/\s+/).filter((w) => w.length > 1 && !FILLER.has(w));
  if (!asked.length) return { hits: [], total: 0 };
  // For each word asked: the beginnings that count as a match
  const groups = [...new Set(asked)].map((w) => [stem(w), ...(ALSO[w] ?? [])]);

  const found: (Hit & { score: number })[] = [];
  index.forEach((verses, s) =>
    verses.forEach((text, a) => {
      const tokens = clean(text).split(/\s+/);
      const matched = groups.map(([own, ...also]) => {
        const direct = tokens.filter((t) => t.startsWith(own)).length;
        return direct ? 10 + Math.min(direct, 3) : tokens.some((t) => also.some((x) => t.startsWith(x))) ? 6 : 0;
      });
      const n = matched.filter(Boolean).length;
      if (!n) return;
      // Verses with every word come first; among those, the ones that say it in fewer words
      const score = n * 100 + matched.reduce((x, y) => x + y, 0) - Math.min(tokens.length, 120) / 20;
      found.push({ surah: s + 1, ayah: a + 1, text, words: groups.flat(), score });
    })
  );
  const best = found.some((f) => f.score >= groups.length * 100 - 6) ? groups.length : 0;
  const keep = best ? found.filter((f) => f.score >= best * 100 - 6) : found;
  keep.sort((x, y) => y.score - x.score);
  return { hits: keep.slice(0, limit), total: keep.length };
}
