"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import type { QWord, AyahPlayData } from "@/types/quran";
import { getWordAudioUrl, getAyahAudioUrl } from "@/lib/utils";

const RECITERS = ["ar.alafasy", "ar.abdulbasit", "ar.sudais"];
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];

export function useAudio() {
  const [playingWordId, setPlayingWordId] = useState<number | null>(null);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [isSequentialPlaying, setIsSequentialPlaying] = useState<string | null>(null);
  const [reciter, setReciter] = useState("ar.alafasy");
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(false);
  // What a running recitation reads, so the player's buttons work while it plays
  const live = useRef({ reciter, speed, loop });
  live.current = { reciter, speed, loop };
  const run = useRef(0); // only the latest recitation may continue
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopFlagRef = useRef(false);
  const tooltipTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopAudio = useCallback(() => {
    stopFlagRef.current = true;
    run.current++;
    if (tooltipTimeoutRef.current) {
      clearTimeout(tooltipTimeoutRef.current);
      tooltipTimeoutRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlayingWordId(null);
    setPlayingAyah(null);
    setIsSequentialPlaying(null);
  }, []);

  const playWordAudio = useCallback((word: QWord, verseKey: string) => {
    stopAudio();
    stopFlagRef.current = false;
    const url = getWordAudioUrl(word, verseKey);
    const audio = new Audio(url);
    audio.playbackRate = live.current.speed;
    audioRef.current = audio;
    setPlayingWordId(word.id);
    audio.play().catch(() => setPlayingWordId(null));
    audio.onended = () => {
      audioRef.current = null;
      tooltipTimeoutRef.current = setTimeout(() => setPlayingWordId(null), 1800);
    };
    audio.onerror = () => {
      setPlayingWordId(null);
      audioRef.current = null;
    };
  }, [stopAudio]);

  const playAyahAudio = useCallback((globalAyahNum: number) => {
    stopAudio();
    stopFlagRef.current = false;
    const url = getAyahAudioUrl(globalAyahNum, live.current.reciter);
    const audio = new Audio(url);
    audio.playbackRate = live.current.speed;
    audioRef.current = audio;
    setPlayingAyah(globalAyahNum);
    audio.play().catch(() => setPlayingAyah(null));
    audio.onended = () => {
      if (live.current.loop) {
        audio.currentTime = 0;
        audio.play().catch(() => setPlayingAyah(null));
        return;
      }
      setPlayingAyah(null);
      audioRef.current = null;
    };
    audio.onerror = () => {
      setPlayingAyah(null);
      audioRef.current = null;
    };
  }, [stopAudio]);

  /** Recites from one ayah to the end of the list, then calls onEnd (the next page) */
  const playAyahSequence = useCallback(async (startIdx: number, list: AyahPlayData[], onEnd?: () => void) => {
    stopAudio();
    stopFlagRef.current = false;
    const mine = run.current;
    const stopped = () => run.current !== mine;

    for (let i = startIdx; i < list.length; ) {
      const { ayahNum } = list[i];
      setPlayingAyah(ayahNum);
      setTimeout(() => document.querySelector(".vd-ayah-playing, .vd-trans-ayah.playing")?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);

      const audio = new Audio(getAyahAudioUrl(ayahNum, live.current.reciter));
      audio.playbackRate = live.current.speed;
      audioRef.current = audio;
      const ok = await new Promise<boolean>((resolve) => {
        audio.onended = () => resolve(true);
        audio.onerror = () => resolve(false);
        audio.play().catch(() => resolve(false));
      });
      if (stopped()) return;
      if (!ok) { stopAudio(); return; } // offline: stop instead of racing silently through the page
      await new Promise((r) => setTimeout(r, 400));
      if (stopped()) return;
      if (!live.current.loop) i++;
    }
    setPlayingAyah(null);
    audioRef.current = null;
    onEnd?.();
  }, [stopAudio]);

  const playWordsSequentially = useCallback(async (words: QWord[], verseKey: string) => {
    stopAudio();
    stopFlagRef.current = false;
    setIsSequentialPlaying(verseKey);

    for (const word of words) {
      if (stopFlagRef.current) break;
      if (word.char_type_name !== "word") continue;
      const url = getWordAudioUrl(word, verseKey);
      const audio = new Audio(url);
      audio.playbackRate = live.current.speed;
      audioRef.current = audio;
      setPlayingWordId(word.id);
      await new Promise<void>((resolve) => {
        audio.play().catch(() => resolve());
        audio.onended = () => resolve();
        audio.onerror = () => resolve();
      });
      if (stopFlagRef.current) break;
      await new Promise((r) => setTimeout(r, 200));
    }
    setPlayingWordId(null);
    setIsSequentialPlaying(null);
    audioRef.current = null;
  }, [stopAudio]);

  useEffect(() => {
    const saved = localStorage.getItem("tqg-reciter");
    if (saved && RECITERS.includes(saved)) setReciter(saved);
  }, []);

  const cycleSpeed = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    setSpeed(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };
  const cycleReciter = () => {
    const next = RECITERS[(RECITERS.indexOf(reciter) + 1) % RECITERS.length];
    setReciter(next);
    localStorage.setItem("tqg-reciter", next);
  };
  const toggleLoop = () => setLoop((on) => !on);

  return {
    playingWordId,
    playingAyah,
    isSequentialPlaying,
    reciter,
    speed,
    loop,
    stopAudio,
    playWordAudio,
    playAyahAudio,
    playAyahSequence,
    playWordsSequentially,
    cycleSpeed,
    cycleReciter,
    toggleLoop,
  };
}
