import type { Ayah, QVerse, AyahPlayData, SurahGroup } from "@/types/quran";
import type { Mark } from "@/data/reading";
import { ReadMark } from "./ReadMark";
import { SurahBanner } from "./SurahBanner";
import { AyahNumber } from "./AyahNumber";
import { InteractiveWord } from "./InteractiveWord";
import type { QWord } from "@/types/quran";

function SpeakerIcon({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5L6 9H2v6h4l5 4V5z" /><path d="M15.54 8.46a5 5 0 010 7.07" />
    </svg>
  );
}

interface ReadingModeProps {
  groupedBySurah: SurahGroup[];
  verseByKey: Map<string, QVerse>;
  playingAyah: number | null;
  playingWordId: number | null;
  pageAyahPlayData: AyahPlayData[];
  ayahPlayIdx: Map<number, number>;
  stopAudio: () => void;
  playWordAudio: (word: QWord, verseKey: string) => void;
  playAyahSequence: (startIdx: number, ayahDataList: AyahPlayData[]) => void;
  showTransliteration?: boolean;
  mark?: Mark;
  onMark: (ayah: number) => void;
}

export function ReadingMode({
  groupedBySurah,
  verseByKey,
  playingAyah,
  playingWordId,
  pageAyahPlayData,
  ayahPlayIdx,
  stopAudio,
  playWordAudio,
  playAyahSequence,
  showTransliteration,
  mark,
  onMark,
}: ReadingModeProps) {
  return (
    <>
      <div className="vd-hint">
        <SpeakerIcon size={13} />
        <span>Tap a word to hear it &middot; Tap an ayah number to listen from there &middot; Tap the bookmark to save &ldquo;Read till here&rdquo;</span>
      </div>

      {groupedBySurah.map((group, gi) => {
        const isFirstAyah = group.ayahs[0].numberInSurah === 1;
        return (
          <div key={gi}>
            {isFirstAyah && (
              <SurahBanner surah={group.surah} showDivider={gi > 0} />
            )}

            <div className="vd-quran">
              {group.ayahs.map((ayah) => {
                const verseKey = `${ayah.surah.number}:${ayah.numberInSurah}`;
                const verse = verseByKey.get(verseKey);
                const isAyahPlaying = playingAyah === ayah.number;

                if (verse) {
                  return (
                    <span key={ayah.number} id={`ayah-${ayah.surah.number}-${ayah.numberInSurah}`} className={isAyahPlaying ? "vd-ayah-playing" : ""}>
                      {verse.words.map((word) => {
                        if (word.char_type_name === "end") {
                          return (
                            <span key={word.id} style={{ whiteSpace: "nowrap" }}>
                              {" "}
                              <AyahNumber
                                numberInSurah={ayah.numberInSurah}
                                isPlaying={isAyahPlaying}
                                onToggle={() =>
                                  isAyahPlaying
                                    ? stopAudio()
                                    : playAyahSequence(ayahPlayIdx.get(ayah.number) ?? 0, pageAyahPlayData)
                                }
                              />
                              <ReadMark inline ayah={ayah.numberInSurah} mark={mark} onMark={onMark} />
                              {" "}
                            </span>
                          );
                        }

                        return (
                          <InteractiveWord
                            key={word.id}
                            word={word}
                            isActive={playingWordId === word.id}
                            verseKey={verseKey}
                            onPlay={playWordAudio}
                            showTransliteration={showTransliteration}
                          />
                        );
                      })}
                    </span>
                  );
                }

                return null;
              })}
            </div>
          </div>
        );
      })}
    </>
  );
}
