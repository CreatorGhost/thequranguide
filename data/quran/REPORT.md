# Quran data check: report

1 January 2027. For the owner of The Quran Guide. This is a check, not a certificate. A scholar must still review the open items below before anyone says the data is correct.

## Update after the check: doubled letters are fixed

The pronunciation text wrote doubled letters once in 1,258 words, for example *l-ḥaqi* for `ٱلْحَقِّ`, which is *l-ḥaqqi*. This is now corrected. The spelling was calculated twice, by two separate programs. They agreed on 1,201 words, and the other 57 were read one by one (`scripts/quran-check/double_check.py`). Stray spaces inside single words were also removed. The sections below describe the state before this update where they mention doubled letters.

## What was checked, and against what

| Check | Against | Result |
|---|---|---|
| Every verse and word: 6,236 verses, 77,429 words | Tanzil (a separate source), word by word | Same letters everywhere. See "Differences that are only spelling style". |
| Words, vowels and pause signs | The 15-line Indo-Pak print, as page images | Compared by eye on about 50 pages. See "How much of the print I read". |
| Meaning and pronunciation present for every word | The data | Yes, all 77,429. |
| Pronunciation vs the Arabic letters | The Arabic of each word | 74 wrong spellings fixed. 28 words are letter names (see below). Doubled letters and long vowels are the lists above and below. |
| Meanings in the right place | The same Arabic word elsewhere, and Sahih International for each verse | No meaning found on the wrong word. 0 swapped neighbours. |
| Audio file for each word | The audio server, plus listening tests | All 6,236 verses line up. 79 of 82 test clips matched the word. |

## What was wrong, and what I fixed

All changes are in `corrections.json`. Each one has the verse, word number, before, after, reason and evidence. 134 changes in total.

| Type | Count | What it was |
|---|---|---|
| Words out of step with their meaning, pronunciation and audio | 51 words in 12 verses | The Indo-Pak word was cut in the wrong place. Verses: 3:50, 3:129, 5:7, 49:10, 56:45, 59:4, 65:10, 74:46, 93:7, 103:3, 107:3, 109:5. Each cut now sits on the Arabic word boundary. No letter was added or lost. I checked this in the program. 5:7 was not on the earlier list. |
| Pronunciation `th` / `sh` that is really two letters | 74 words | For example *jāathum*, which is now *jāat'hum*, and *yamsashum*, now *yamsas'hum*. The source already writes *d'h* and *k'h* this way. After this fix every *th, sh, dh, kh* in the pronunciation matches a single Arabic letter. |
| A mark missing in the Indo-Pak word that Tanzil has | 9 words | 2:142 (fatha), 12:1 (kasra), 33:7 (fatha), 33:38 (fatha), 37:30 and 38:88 (tanween), 43:46 (mark under the last letter), 46:35 (fatha), 53:10 (kasra). How sure I am for each one is in `review.json` > `print_check_items`. |
| Cleaning | whole data | Zero-width characters removed. Spaces at the start or end of 497 meanings removed. The private-use marks of your app font were kept. |

Meanings: **no change**. I found nothing that was clearly on the wrong word.

## Found, and not an error

- **Four words use a special font character (U+E003) for the mark under the last "ha"**: 5:7, 6:46, 35:2, 35:11. The earlier list counted them as missing marks. The app font draws the mark, and the print shows it. Do not change them.
- **Some words have a space inside** (for example `و مِثۡلَهُمۡ`, `ذٰ لِكُمۡ`, `اَ لَّا`). The print does the same. Where I could see the print, it also breaks the line after a lone *waw*. I kept this. Display code must treat it as one word. This applies to 18:47 and 21:84, and I fixed the same pattern at 3:50, 3:129, 49:10, 103:3, 107:3 and 109:5.
- **Differences that are only spelling style.** These are in `known_differences.json`, and `verify.py` accepts only these. They are:
  - 26 words where the hamza is seated differently.
  - 2 words with letter conventions: 21:88 (small noon) and 72:16.
  - 4 words that Tanzil writes as two (*ba'da ma* and *Ilyasin*).
  - 232 words with a vowel-mark convention. About 160 of these are the same pattern: alif-madda written with a small alef in Indo-Pak and as hamza on a tatweel in Tanzil.
- **Pause signs differ between the two texts**, as they do between printings. They are in `pause-marks.json` and are **not changed**:
  - 2,964 words only in ours.
  - 403 words only in Tanzil.
  - 3,352 words with a different sign.
  - On the print I saw one case: 36:20 has a stop sign between *yas'ā* and *qāla*, which ours and Tanzil do not have.

## Needs a scholar (not decided by me)

1. **19:7 word 4** (*bi-ghulāmin*): the last letter has no vowel in ours. It could be kasra (the next word carries the small noon) or tanween. The print is too small to tell.
2. **35:43 word 5** (*al-sayyi'i*): the doubled ya has no kasra in ours, and the hamza seat is written unusually.
3. **79:28 word 3** (*fa-sawwāhā*): ours lacks the small alef after the doubled waw. Compare 2:29. I could not see one on the print.
4. **11:32 word 6** (*jidālanā*): ours has a tatweel where the fatha on the lam should be.
5. **43:46 word 7**: I added the missing mark under the last letter. The sign above (U+06EB here, U+06DF in 7:103 and 23:46) still needs a decision.
6. **Marks I added where the print could not confirm them** (matches Tanzil and the same word elsewhere in the source): 33:7, 33:38, 46:35. Please confirm these three. 43:46 (item 5) belongs here too.
7. **Pronunciation of the letter-name openings** of surahs, for example "tta-ha", "hha-meem", "ain-seen-qaf" (28 words). They are spelled as letter names, not letter by letter, and the "tta" and "hha" style is odd.
8. **The doubled-letter list** (the top of this report) and the **long-vowel list**. 111 words are listed, but most are my rules being too simple (for example *shayʾ*). Only 14 look like a real missing long vowel.
9. **Meanings flagged as doubtful**: 606 words. The meaning is unusual for that Arabic word and shares no word with Sahih International. They are mostly synonyms ("their own selves" vs "themselves"), not errors. They are listed so a reader can look.
10. **Phrase meanings written on two neighbouring words.** The same phrase meaning is on two neighbours in 1,228 places (for example *min* and *duni*, both "besides Allah"). This is not wrong, but it is clumsy. I did not touch it.
11. **5:7 is typed in a different style** from the rest of the source (different keyboard letters). The letters match Tanzil. Please decide if you want it to match.

## Audio

- **File numbering:** for every verse, the file with our last word's number exists and the next number does not (6,236 of 6,236). That is the file `…/wbw/SSS_AAA_WWW.mp3`, where WWW is the word's place in our list. Quran.com's own `audio_url` points to wrong numbers after a pause sign (2:2 points to a file that does not exist). Use our numbering.
- **Listening test.** I played 82 single-word clips through the speech recogniser Whisper large-v3-turbo. They included every word of the broken verses 59:4, 56:45, 93:7, 103:3, 107:3, 109:5 and 74:46, parts of 65:10, 3:50, 49:10 and 3:129, 3 words of 5:7, and 16 random words.
  - 79 of 82 clips gave the expected word.
  - 74 of 82 gave the expected word as the best match inside its own verse. The rest are repeated words (*Allah* three times in 59:4), where any position is equally right, or sound-alikes (*hadā* heard as *hādhā*).
  - So: the clips are in the right order. This test hears consonants only. It cannot judge vowels or doubled letters, and it cannot prove a reciter said every word correctly. It is evidence, not proof.

## How much of the print I read

I read the page images of the Indo-Pak print next to our text. The scans are small. Many short vowel marks cannot be told apart, and the print leaves out many marks that ours has. So a word-by-word agreement of the letters is solid. An agreement of every vowel is not.

- **Read in full, word by word:** surah 1, surah 36 (verses 1 to 83), surah 67, surah 78, surahs 93 to 114.
- **One full page** from juz 1, 3, 4, 5, 8, 9, 10, 11, 13, 14, 15, 16, 18, 19, 20, 24 and 28.
- **Only the words listed above, not the whole page:** juz 2, 6, 7, 12, 17, 21, 22, 25, 26 and 27.
- Every juz has at least one page opened.
- **Result:** no word that I could see differs from the print.

## Not covered

- Quran text beyond what is above was checked against Tanzil, not against the print.
- The English text is Sahih International from alquran.cloud, copied as is.
- I did not check the English text for typing errors.
- The word meanings were checked for placement, not for translation quality.

## Files

- `1.json` to `114.json`: the data you asked for. Per verse: `n`, `page` (Madani), `juz`, `en`, and `words` = `[Indo-Pak word, meaning, pronunciation]`. The audio file number is the word's place in the list, counting from 1.
- `corrections.json`: every change from the source.
- `known_differences.json`: the reviewed spelling-style differences from Tanzil.
- `review.json`, `pause-marks.json`: the lists above.
- Scripts are in `scripts/quran-check/`:
  - `build.py` rebuilds this folder.
  - `verify.py` checks it.
  - `make_corrections.py` and `review.py` write the lists.
  - `pull.py`, `pull2.py` and `audio.py` download the sources.

To rebuild and check:

```
mkdir -p SRC/q/pages && python3 scripts/quran-check/pull.py SRC && python3 scripts/quran-check/pull2.py SRC
python3 scripts/quran-check/build.py SRC
python3 scripts/quran-check/verify.py --tanzil SRC/q/tanzil.json
```
