import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ayahAudio, RECITERS, surahInfo, wordAudio } from "./quran";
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
  // The player reports an error once and its next status clears it, so keep it here
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const sub = player.addListener("playbackStatusUpdate", (e) => { if (e.error) setFailed(true); });
    return () => sub.remove();
  }, [player]);
  const onLockScreen = useRef(false);
  const leaveLockScreen = useCallback(() => {
    if (onLockScreen.current) player.clearLockScreenControls();
    onLockScreen.current = false;
  }, [player]);

  useEffect(() => { setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: "doNotMix" }).catch(() => {}); }, []);

  const start = useCallback((p: NonNullable<Playing>) => {
    now.current = p;
    done.current = false;
    setFailed(false);
    setPlaying(p);
    player.replace({ uri: p.word ? wordAudio(p.surah, p.ayah, p.word) : ayahAudio(s.reciter, p.surah, p.ayah) });
    player.play();
    // Android only keeps playing with the screen locked while the lock screen shows the player.
    // Register once, then only change the title: registering again makes Android stop the new ayah.
    if (p.word) return leaveLockScreen();
    const title = { title: `${surahInfo(p.surah).englishName} ${p.surah}:${p.ayah}`, artist: RECITERS[s.reciter].name };
    if (onLockScreen.current) player.updateLockScreenMetadata(title);
    else player.setActiveForLockScreen(true, title);
    onLockScreen.current = true;
  }, [player, s.reciter, leaveLockScreen]);

  const stop = useCallback(() => { now.current = null; setPlaying(null); player.pause(); leaveLockScreen(); }, [player, leaveLockScreen]);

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
        paused: !!playing && (failed || (status.isLoaded && !status.playing)),
        loading: !!playing && !status.isLoaded,
        failed: !!playing && failed,
        playAyah: (surah, ayah) => start({ surah, ayah }),
        playWord: (surah, ayah, word) => start({ surah, ayah, word }),
        toggle: () => (failed && now.current ? start(now.current) : status.playing ? player.pause() : player.play()),
        stop,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
