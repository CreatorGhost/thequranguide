// node scripts/check-reading.mjs : fails if a page would end anywhere but at a surah or para end, or a marker miscounts
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import assert from "node:assert";
registerHooks({ resolve: (s, c, next) => { try { return next(s, c); } catch { return next(`${s}.ts`, c); } } });
const { SECTIONS, sectionIndex, pressMark, lastMark, stamp, markText } = await import("../src/data/reading.ts");
const { JUZ } = await import("../src/data/juz.ts");
const pages = (s) => JSON.parse(readFileSync(new URL(`../data/quran/${s}.json`, import.meta.url))).verses.map((v) => v.page);

// Sections cover every ayah once, in order
let count = 0;
SECTIONS.forEach((x, i) => {
  const prev = SECTIONS[i - 1];
  assert(x.from === 1 ? !prev || prev.surah === x.surah - 1 : prev.surah === x.surah && prev.to === x.from - 1, `${x.surah}:${x.from}`);
  assert(x.from === 1 || JUZ.some((j) => j.startSurah === x.surah && j.startAyah === x.from));
  assert(x.para === (prev?.para ?? 1) || x.para === prev.para + 1);
  count += x.to - x.from + 1;
});
assert.equal(count, 6236);
for (const j of JUZ) assert.equal(SECTIONS[sectionIndex(j.startSurah, j.startAyah)].from, j.startAyah, `para ${j.number}`);
for (const j of JUZ) assert.equal(pages(j.startSurah)[j.startAyah - 1], j.startPage, `para ${j.number} page`);
assert.equal(sectionIndex(2, 287), -1);

// Markers
const none = () => false;
let r = pressMark({}, 2, 20, pages(2), none);
assert.deepEqual(r.add, [2, 3]); // 2:20 is on page 4, not finished
const read = new Set(r.add);
r = pressMark(r.marks, 2, 24, pages(2), (p) => read.has(p));
assert.deepEqual([r.add, r.remove, r.marks[2].ayah], [[4], [], 24]);
assert.deepEqual(pressMark(r.marks, 2, 18, pages(2), (p) => p <= 4).remove, [4]); // moved back
const off = pressMark(r.marks, 2, 24, pages(2), none);
assert.deepEqual([off.marks, off.remove], [{}, [4]]); // pressed again
assert.deepEqual(pressMark({}, 108, 3, pages(108), none).add, [602]); // last surah on its page
assert.deepEqual(pressMark({}, 107, 7, pages(107), none).add, []); // page goes on with the next surah
assert.deepEqual(pressMark({}, 114, 6, pages(114), none).add, [604]);

// Reading the whole Quran section by section finishes all 604 pages, each once
const all = [];
for (const x of SECTIONS) all.push(...pressMark({}, x.surah, x.to, pages(x.surah), (p) => all.includes(p)).add);
assert.equal(new Set(all).size, all.length);
assert.equal(all.length, 604);

const m = { 2: { ayah: 5, at: "2027-01-01T10:00:00Z", pages: [] }, 36: { ayah: 83, at: "2027-01-02T10:00:00Z", pages: [] } };
assert.equal(lastMark(m).surah, 36);
assert.equal(lastMark({}), null);
assert.match(stamp(m[2].at), /^\d+ Jan 2027, \d+:\d\d [ap]m$/i);
assert.match(markText(36, m[36]), /^Completed · /);
const long = SECTIONS.map((x) => x.to - x.from + 1).sort((a, b) => b - a);
console.log(`OK  ${SECTIONS.length} sections, ${count} ayahs, longest ${long[0]}; ${markText(2, m[2])}`);
