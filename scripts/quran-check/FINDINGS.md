# Quran content check: findings so far (1 January 2027)

Working data (not in git): `/private/tmp/claude-501/-Users-adityapratapsingh--viewcode-projects-quran-guide/ec1f8cd1-164a-43f1-b639-26827e59a2ed/scratchpad/q` (`pages/*.json` = quran.com words for all 604 pages, `tanzil.json`, `quran-uthmani.json`, `quran-simple.json`, `en.sahih.json`, `en.transliteration.json`, `indopak_verses.json`, `cat.json`, `left.json`, `pm.json`, `secs.json`). Scans: `/private/tmp/claude-501/-Users-adityapratapsingh--viewcode-projects-quran-guide/ec1f8cd1-164a-43f1-b639-26827e59a2ed/scratchpad/eqi/p###.gif`. Python with Pillow: `/private/tmp/claude-501/-Users-adityapratapsingh--viewcode-projects-quran-guide/ec1f8cd1-164a-43f1-b639-26827e59a2ed/scratchpad/pv/bin/python` if present.

## Sources
- Ours: api.quran.com v4 `text_indopak` (word copy and verse copy), meanings, transliteration.
- Independent text: Tanzil (via tanzil.net), alquran.cloud.
- Print reference chosen by the owner: equraninstitute.com, scanned pages of the 15-line Indo-Pak mushaf. Images at `/quranreading/quraan_images/p###.gif`, also `p###_2.gif` etc. where a surah starts mid-page. **Pictures only: no meanings, no pronunciation.** robots.txt allows access; curl is refused, so use the EgoLite browser (task space "quran institute check"), at most 3 requests at once, only pages that are needed. A failed fetch saves an HTML file: check with `file`.

## Proven
- 6,236 verses, 77,429 words. No missing or changed consonant in the verse text against Tanzil. No word without a meaning or pronunciation.
- Word audio: our numbering (word position) is right. quran.com's own `audio_url` is wrong after pause marks (2:2 has 7 words and files 001 to 007; quran.com points to 009, which is a 404). Whole-Quran check: `audio.py`, results in `q/audio.json` when finished.

## Errors in the source that must be corrected
1. Words out of step with meaning, pronunciation and audio: 56:45, 59:4, 65:10, 74:46, 93:7, 103:3, 107:3, 109:5 (Indo-Pak word split in two, last two words merged). Also "wa" attached to the previous word: 3:50 (12/13), 3:129 (10/11), 49:10 (6/7).
2. Verse copy (`/quran/verses/indopak`): 820 verses have stray or missing spaces, e.g. 36:23. Do not use it. Build verses from corrected words.
3. Likely typing mistakes, to settle against the scans: 2:142/20, 5:7/8, 6:46/16, 12:1/5, 18:47/4, 19:7/4, 21:84/10, 33:7/16, 33:38/10, 35:2/16, 35:11/18, 35:43/5, 37:30/6, 38:88/4, 43:46/7, 46:35/13, 53:10/2, 79:28/3, 11:32/6. Pause mark missing in 36:20/7.
4. Pronunciation: t followed by h is written "th" (jaathum), about 110 words, also s followed by h as "sh" (3:174/7, 24:35/31). The same source writes d'h and k'h, so use t'h and s'h.
5. Phrase meanings repeated on both words, e.g. min + duni both "besides Allah". List in `pm.json` ("mean"). Not wrong, but clumsy.

## Normal differences between the two scripts, not errors
Tanween split before a joined word (small noon), doubling carried from the previous word, opening vowel written out, hamza seats, 30:54 dhu'f, 72:16, 18:1 with saktah, 21:88.

## Update, 1 January 2027 (second pass)
Result of the full check is in `data/quran/REPORT.md`. The corrected data is `data/quran/<surah>.json`; every change is in `data/quran/corrections.json`.
- Rebuild: `build.py SRC`. Check: `verify.py --tanzil SRC/q/tanzil.json`. Lists for a person: `review.py`. Changes: `make_corrections.py`.
- Errors 1: 12 verses re-cut (5:7 was new). Errors 3: 9 marks added; 6:46/16, 35:2/16, 35:11/18 (and 5:7/8) are NOT errors: the source uses the private-use glyph U+E003 for the mark under ha. 4 items need a scholar.
- Errors 4: 74 words fixed (t'h, s'h). New: about 1,270 pronunciations leave out a doubled letter (not applied; list and proposals in review.json).
- Audio: 6,236 of 6,236 verses line up; Whisper test 79 of 82.
