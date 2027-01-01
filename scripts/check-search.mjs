// node scripts/check-search.mjs : fails if everyday searches stop finding well-known verses
import { readFileSync } from "node:fs";
import assert from "node:assert";
import { searchVerses, stem } from "../src/lib/search.ts";
const index = JSON.parse(readFileSync(new URL("../data/quran/en.json", import.meta.url)));
assert.equal(index.flat().length, 6236);
assert.equal(stem("forgiveness"), stem("forgiving"));
for (const [q, want] of [
  ["verses about patience", "2:153"], ["what does the Quran say about charity", "2:271"], ["mercy of Allah", "39:53"], ["verses about forgiveness", "39:53"],
  ["paradise in the Quran", "3:133"], ["gratitude and thankfulness", "14:7"], ["ease hardship", "94:5"], ["ramadan", "2:185"], ["musa", "20:9"], ["Lord of the worlds", "1:2"],
]) {
  const { hits, total } = searchVerses(index, q, 1e4);
  const at = hits.findIndex((h) => `${h.surah}:${h.ayah}` === want);
  console.log(q.padEnd(40), String(total).padStart(4), "found,", want, at < 0 ? "MISSING" : "#" + (at + 1), "| top:", hits.slice(0, 3).map((h) => `${h.surah}:${h.ayah}`).join(" "));
  assert(at >= 0, q);
}
assert.equal(searchVerses(index, "the verses of").total, 0);
assert.equal(searchVerses(index, "xyzzy").total, 0);
