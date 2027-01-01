import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ayahAudio, surahInfo, wordAudio } from "./quran";
import { useSettings } from "./settings";

export type Playing = { surah: number; ayah: number; word?: number } | null;

interface Audio {
  playing: Playing;
  paused: boolean;
  loading: boolean;
  failed: boolean;
  playAyah: (surah: number, ayah: number) => void;
  playWord: (surah: number, ayah: number, word: number) => void;
  toggle: () => void;
  stop: () => void;
}

const Ctx = createContext<Audio | null>(null);
export const useAudio = () => useContext(Ctx)!;

export function AudioProvider({ children }: { children: ReactNode }) {
  const { s } = useSettings();
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [playing, setPlaying] = useState<Playing>(null);
  const now = useRef<Playing>(null);
  const done = useRef(false);

  useEffect(() => { setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "doNotMix" }).catch(() => {}); }, []);

  const start = useCallback((p: NonNullable<Playing>) => {
    now.current = p;
    done.current = false;
    setPlaying(p);
    player.replace({ uri: p.word ? wordAudio(p.surah, p.ayah, p.word) : ayahAudio(s.reciter, p.surah, p.ayah) });
    player.play();
  }, [player, s.reciter]);

  const stop = useCallback(() => { now.current = null; setPlaying(null); player.pause(); }, [player]);

  // An ayah rolls on to the next one until the surah ends. A word plays once.
  useEffect(() => {
    if (!status.didJustFinish) { done.current = false; return; }
    if (done.current) return;
    done.current = true;
    const p = now.current;
    if (p && !p.word && p.ayah < surahInfo(p.surah).numberOfAyahs) start({ surah: p.surah, ayah: p.ayah + 1 });
    else stop();
  }, [status.didJustFinish, start, stop]);

  return (
    <Ctx.Provider
      value={{
        playing,
        paused: !!playing && status.isLoaded && !status.playing,
        loading: !!playing && !status.isLoaded,
        failed: !!playing && !!status.error,
        playAyah: (surah, ayah) => start({ surah, ayah }),
        playWord: (surah, ayah, word) => start({ surah, ayah, word }),
        toggle: () => (status.playing ? player.pause() : player.play()),
        stop,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
