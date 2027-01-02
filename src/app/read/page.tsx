"use client";

import { useEffect, useMemo, useRef, useState, useCallback, type CSSProperties } from "react";
import type { AyahPlayData, ViewMode } from "@/types/quran";
import { SECTIONS, sectionIndex, sectionName, stamp, type Marks } from "@/data/reading";
import { loadMarks, saveMark } from "@/lib/khatmah";
import { firstOnPage } from "@/lib/quran-text";
import { toArabicNum, TOTAL_PAGES } from "@/lib/utils";
import { useSection } from "@/hooks/useSection";
import { useAudio } from "@/hooks/useAudio";
import { ThemeButton } from "@/components/ui/ThemeButton";
import { ReadingMode } from "@/components/reader/ReadingMode";
import { TranslationMode } from "@/components/reader/TranslationMode";
import { WordByWordMode } from "@/components/reader/WordByWordMode";
import { ViewModeToggle } from "@/components/reader/ViewModeToggle";
import { SurahSidebar } from "@/components/navigation/SurahSidebar";
import { JuzDropdown } from "@/components/navigation/JuzDropdown";
import { SearchOverlay } from "@/components/navigation/SearchOverlay";
import { MiniPlayer } from "@/components/audio/MiniPlayer";
import { SURAHS } from "@/data/surahs";
import { JUZ } from "@/data/juz";

const TRANSLATION_EDITIONS = [
  { code: "en.sahih", label: "EN", name: "English" },
  { code: "ur.jalandhry", label: "UR", name: "Urdu" },
  { code: "fr.hamidullah", label: "FR", name: "French" },
  { code: "tr.diyanet", label: "TR", name: "Turkish" },
  { code: "id.indonesian", label: "ID", name: "Bahasa" },
  { code: "es.cortes", label: "ES", name: "Spanish" },
] as const;

const NAV_LINKS = [
  { label: "Insights", href: "/insights" },
  { label: "Learn", href: "/learn" },
  { label: "Quiz", href: "/quiz" },
  { label: "Duas", href: "/dua" },
  { label: "Khatmah", href: "/khatmah" },
  { label: "Search", href: "/search" },
];

const MIN_SCALE = 0.8;
const MAX_SCALE = 1.6;

export default function ReadPage() {
  // One section shows at a time: a surah, or the part of it inside one para
  const [sec, setSec] = useState(0);
  const section = SECTIONS[sec];
  const [at, setAt] = useState(1); // the ayah at the top of the screen
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  // Where to scroll once its section is showing
  const [target, setTarget] = useState<{ surah: number; ayah: number } | null>(null);

  const open = (surah: number, ayah: number) => {
    const i = sectionIndex(surah, ayah);
    if (i < 0) return false;
    setSec(i);
    setTarget({ surah, ayah });
    return true;
  };
  const goTo = (i: number) => { if (SECTIONS[i]) open(SECTIONS[i].surah, SECTIONS[i].from); };
  const navigate = async (to: { page?: number; surah?: number; ayah?: number }) => {
    const place = to.page ? await firstOnPage(to.page) : { surah: to.surah ?? 0, ayah: to.ayah || 1 };
    return !!place && open(place.surah, place.ayah);
  };

  // Opening place: ?surah=36, ?surah=2&ayah=255 or ?page=440, otherwise where you last were
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const num = (key: string) => Number(params.get(key)) || 0;
    const [surah, ayah] = (localStorage.getItem("tqg-last-place") ?? "").split(":").map(Number);
    const to = num("surah") || num("page")
      ? { surah: num("surah"), ayah: num("ayah"), page: num("surah") ? 0 : num("page") }
      : { surah, ayah, page: surah ? 0 : Number(localStorage.getItem("tqg-last-page")) }; // the old way of remembering
    navigate(to).then((ok) => ok || open(1, 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the place in the address, so a refresh, Back or a shared link returns to it
  const arrived = useRef(false);
  useEffect(() => {
    if (!arrived.current || target) return;
    const t = setTimeout(() => {
      localStorage.setItem("tqg-last-place", `${section.surah}:${at}`);
      window.history.replaceState(null, "", `/read?surah=${section.surah}${at > 1 ? `&ayah=${at}` : ""}`);
    }, 400);
    return () => clearTimeout(t);
  }, [section, at, target]);

  const [pageDraft, setPageDraft] = useState<string | null>(null); // what is being typed in the page box
  const commitPage = () => {
    if (Number(pageDraft)) navigate({ page: Math.min(TOTAL_PAGES, Math.max(1, Number(pageDraft))) });
    setPageDraft(null);
  };

  const [marks, setMarks] = useState<Marks>({});
  useEffect(() => setMarks(loadMarks()), []);
  const mark = marks[section.surah];

  const [mode, setMode] = useState<ViewMode>("reading");
  useEffect(() => {
    const saved = localStorage.getItem("tqg-view-mode");
    if (saved === "translation" || saved === "word-by-word") setMode(saved);
  }, []);
  const [showTransliteration, setShowTransliteration] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [translationLang, setTranslationLang] = useState("en.sahih");
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [textScale, setTextScale] = useState(1);

  useEffect(() => {
    const saved = Number(localStorage.getItem("tqg-text-scale"));
    if (saved >= MIN_SCALE && saved <= MAX_SCALE) setTextScale(saved);
  }, []);

  const changeTextScale = (step: number) => {
    const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round((textScale + step) * 10) / 10));
    setTextScale(next);
    localStorage.setItem("tqg-text-scale", String(next));
  };

  // Load saved translation language from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("tqg-translation-lang");
    if (saved && TRANSLATION_EDITIONS.some((e) => e.code === saved)) {
      setTranslationLang(saved);
    }
  }, []);

  const changeTranslationLang = useCallback((code: string) => {
    setTranslationLang(code);
    localStorage.setItem("tqg-translation-lang", code);
    setLangDropdownOpen(false);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    if (!langDropdownOpen && !moreMenuOpen) return;
    const handleClick = () => { setLangDropdownOpen(false); setMoreMenuOpen(false); };
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, [langDropdownOpen, moreMenuOpen]);

  const audio = useAudio();

  const onPageLoadStart = useCallback(() => {
    audio.stopAudio();
  }, [audio]);

  const page = useSection(section, onPageLoadStart, translationLang);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (searchOpen || sidebarOpen) return;
      const typing = e.target instanceof HTMLInputElement;
      if (!typing && e.key === "ArrowRight") goTo(sec + 1);
      if (!typing && e.key === "ArrowLeft") goTo(sec - 1);
      if (e.key === "Escape") audio.stopAudio();
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sec, audio, searchOpen, sidebarOpen]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => audio.stopAudio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showing = !page.loading && page.ayahs[0]?.surah.number === section.surah && page.ayahs[0].numberInSurah === section.from;

  // Recitation carries on to the next section
  const carryOn = useRef(false);
  const recite = (from: number, list: AyahPlayData[]) =>
    audio.playAyahSequence(from, list, () => {
      if (!SECTIONS[sec + 1]) return;
      carryOn.current = true;
      goTo(sec + 1);
    });
  useEffect(() => {
    if (!carryOn.current || !showing) return;
    carryOn.current = false;
    recite(0, page.pageAyahPlayData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showing, page.ayahs]);

  const playing = page.ayahs.find((a) => a.number === audio.playingAyah);

  // A section opens at its top, or at the ayah asked for
  useEffect(() => {
    if (!target || !showing || target.surah !== section.surah) return;
    const el = target.ayah > section.from && document.getElementById(`ayah-${target.surah}-${target.ayah}`);
    if (el) {
      el.scrollIntoView({ block: "start" });
      el.animate([{ backgroundColor: "var(--surface-hover)" }, { backgroundColor: "transparent" }], { duration: 2500 });
    } else window.scrollTo({ top: 0, behavior: "instant" });
    arrived.current = true;
    setAt(target.ayah);
    setTarget(null);
  }, [target, showing, section]);

  // Follow the scroll: which ayah is at the top
  useEffect(() => {
    if (!showing || target) return;
    let t = 0;
    const onScroll = () => {
      if (t) return;
      t = window.setTimeout(() => {
        t = 0;
        // The last ayah to start above the line under the toolbar. If several start on the same line of text, the first of them
        let found = section.from, line = -Infinity;
        for (const a of page.ayahs) {
          const y = document.getElementById(`ayah-${a.surah.number}-${a.numberInSurah}`)?.getClientRects()[0]?.top ?? Infinity;
          if (y > 170) break;
          if (y > line + 20) { found = a.numberInSurah; line = y; }
        }
        setAt(found);
      }, 150);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); clearTimeout(t); };
  }, [showing, target, page.ayahs, mode, section]);

  // Up to 3,000 words: redraw them only when something in them changes, not on every scroll
  const text = useMemo(() => {
    const onMark = (ayah: number) => setMarks(saveMark(section.surah, ayah, page.pageOf));
    return mode === "reading" ? (
      <ReadingMode
        groupedBySurah={page.groupedBySurah}
        verseByKey={page.verseByKey}
        playingAyah={audio.playingAyah}
        playingWordId={audio.playingWordId}
        pageAyahPlayData={page.pageAyahPlayData}
        ayahPlayIdx={page.ayahPlayIdx}
        stopAudio={audio.stopAudio}
        playWordAudio={audio.playWordAudio}
        playAyahSequence={recite}
        showTransliteration={showTransliteration}
        mark={mark}
        onMark={onMark}
      />
    ) : mode === "translation" ? (
      <TranslationMode
        groupedBySurah={page.groupedBySurah}
        translationMap={page.translationMap}
        playingAyah={audio.playingAyah}
        pageAyahPlayData={page.pageAyahPlayData}
        ayahPlayIdx={page.ayahPlayIdx}
        stopAudio={audio.stopAudio}
        playAyahSequence={recite}
        mark={mark}
        onMark={onMark}
      />
    ) : (
      <WordByWordMode
        versesGrouped={page.versesGrouped}
        surahInfo={page.surahInfo}
        translationMap={page.translationMap}
        ayahNumMap={page.ayahNumMap}
        playingAyah={audio.playingAyah}
        playingWordId={audio.playingWordId}
        isSequentialPlaying={audio.isSequentialPlaying}
        stopAudio={audio.stopAudio}
        playWordAudio={audio.playWordAudio}
        playAyahAudio={audio.playAyahAudio}
        playWordsSequentially={audio.playWordsSequentially}
        mark={mark}
        onMark={onMark}
      />
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, page.ayahs, page.translationMap, audio.playingAyah, audio.playingWordId, audio.isSequentialPlaying, showTransliteration, mark]);

  const surah = SURAHS[section.surah - 1];
  const lastAyah = section.to === surah.numberOfAyahs;
  const finished = mark?.ayah === section.to;
  const turn = (i: number) => SECTIONS[i] && sectionName(i, section.surah);

  return (
    <>
      <style>{`


        .vd {
          background: var(--bg);
          color: var(--text);
          font-family: var(--font-ui);
          min-height: 100vh;
          -webkit-font-smoothing: antialiased;
        }

        .vd-glow {
          position: fixed; top: 40%; left: 50%;
          transform: translate(-50%, -50%);
          width: 1000px; height: 800px; border-radius: 50%;
          background: radial-gradient(ellipse, var(--glow) 0%, transparent 60%);
          pointer-events: none; z-index: 0;
        }


        .vd-nav {
          background: var(--nav-bg);
          backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--border);
        }
        .vd-nav a { color: var(--text-muted); transition: color 0.15s; text-decoration: none; }
        .vd-nav a:hover { color: var(--accent); }

        .vd-nav-row1 {
          display: flex; align-items: center; justify-content: space-between;
          height: 48px; padding: 0 16px;
          max-width: 72rem; margin: 0 auto;
        }
        .vd-nav-row2 {
          display: flex; align-items: center; justify-content: space-between;
          height: 40px; padding: 0 16px;
          max-width: 72rem; margin: 0 auto;
          border-top: 1px solid var(--border);
        }
        .vd [id^="surah-"], .vd [id^="ayah-"] { scroll-margin-top: 150px; }
        .vd-main { max-width: 100%; margin: 0 auto; padding-top: 88px; }
        /* Phones: page + juz + language on one line, reading modes on the next */
        @media (max-width: 767px) {
          .vd-nav-row2 { flex-wrap: wrap; height: 84px; align-content: space-evenly; }
          .vd-nav-row2 > :nth-child(2) { order: 3; width: 100%; justify-content: center; }
          .vd-main { padding-top: 133px; }
        }
        .vd-surah-indicator {
          background: none; border: none; cursor: pointer;
          font-family: var(--font-ui); font-size: 16px;
          color: var(--accent);
          transition: opacity 0.15s; padding: 4px 12px;
        }
        .vd-surah-indicator:hover { opacity: 0.75; }
        .vd-page-stepper {
          display: flex; align-items: center; gap: 6px;
          font-family: var(--font-ui); font-size: 16px;
          color: var(--text-muted);
        }

        .vd-page-input {
          background: var(--page-input-bg);
          border: 1px solid var(--page-input-border);
          color: var(--text);
          font-family: var(--font-ui);
          font-size: 16px; width: 56px; text-align: center;
          padding: 4px 0; border-radius: 6px; outline: none;
          transition: border-color 0.2s;
        }
        .vd-page-input:focus { border-color: var(--border-strong); }

        .vd-badge {
          font-size: 16px; color: var(--text-muted);
          background: var(--surface);
          border: 1px solid var(--border);
          padding: 2px 10px; border-radius: 20px;
        }

        .vd-mode-toggle {
          display: flex; gap: 2px;
          background: var(--mode-toggle-bg);
          border: 1px solid var(--mode-toggle-border);
          border-radius: 10px; padding: 4px;
        }
        .vd-mode-btn {
          padding: 6px 14px; border-radius: 8px;
          font-size: 16px; color: var(--text-muted);
          cursor: pointer; transition: all 0.2s;
          border: none; background: none;
          font-family: var(--font-ui);
          white-space: nowrap;
        }
        .vd-mode-btn:hover { color: var(--text); }
        .vd-mode-btn.active { color: var(--accent); background: var(--mode-active-bg); }
        @media (max-width: 639px) { .vd-mode-btn { padding: 4px 9px; font-size: 14px; } }

        .vd-mushaf {
          background: var(--page-bg);
          max-width: 100%; margin: 0 auto; position: relative;
          display: flex; flex-direction: column;
          min-height: calc(100vh - 100px);
          box-shadow: inset 0 1px 0 var(--border);
        }
        .vd-mushaf.wide { max-width: 100%; }

        .vd-page-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 20px 48px 16px;
          border-bottom: 1px solid var(--border);
          direction: rtl;
        }
        @media (min-width: 768px) { .vd-page-header { padding: 24px 72px 18px; } }
        .vd-page-header-text {
          font-family: var(--font-quran);
          font-size: 16px; color: var(--header-text); direction: rtl;
          word-spacing: 0.25em;
        }

        .vd-content { flex: 1; padding: 24px 20px 20px; width: 100%; max-width: 70rem; margin: 0 auto; }
        @media (min-width: 640px) { .vd-content { padding: 28px 32px 24px; } }
        @media (min-width: 768px) { .vd-content { padding: 32px 48px 28px; } }
        @media (min-width: 1024px) { .vd-content { padding: 32px 64px 28px; } }

        .vd-surah-banner {
          display: flex; align-items: center; justify-content: center; gap: 24px;
          padding: 20px 24px; margin-bottom: 8px; margin-top: 8px;
          text-align: center;
        }
        .vd-surah-banner-name {
          font-family: var(--font-quran);
          font-size: 42px; color: var(--accent); direction: rtl;
          line-height: 1.4; word-spacing: 0.25em;
        }
        @media (max-width: 639px) { .vd-surah-banner-name { font-size: 34px; } }
        .vd-surah-banner-info { text-align: left; direction: ltr; }
        .vd-surah-banner-en {
          font-family: var(--font-heading); font-size: 18px;
          color: var(--text-bright); font-weight: 500; line-height: 1.4;
        }
        .vd-surah-banner-trans {
          font-family: var(--font-ui); font-size: 16px;
          color: var(--text-muted); font-style: italic; margin-top: 2px;
        }
        .vd-surah-banner-meta {
          font-size: 14px; color: var(--text-muted); margin-top: 4px;
        }

        .vd-bismillah {
          font-family: var(--font-quran);
          font-size: 34px; color: var(--accent); text-align: center;
          direction: rtl; line-height: 2.0; margin-bottom: 18px;
          margin-top: 8px;
        }
        @media (min-width: 640px) { .vd-bismillah { font-size: 40px; margin-bottom: 22px; } }

        .vd-bismillah-en {
          font-family: var(--font-heading);
          font-size: 16px;
          color: var(--text-muted);
          text-align: center;
          margin-top: -10px;
          margin-bottom: 20px;
        }

        .vd-quran {
          font-family: var(--font-quran);
          font-size: calc(30px * var(--q-scale)); line-height: 2.1; direction: rtl;
          text-align: justify; color: var(--text-bright);
          word-spacing: 6px;
        }
        @media (min-width: 640px) { .vd-quran { font-size: calc(34px * var(--q-scale)); line-height: 2.0; word-spacing: 8px; } }
        @media (min-width: 768px) { .vd-quran { font-size: calc(38px * var(--q-scale)); line-height: 2.0; word-spacing: 10px; } }

        .vd-ayah-playing {
          background: linear-gradient(90deg, transparent 0%, var(--surface) 10%, var(--surface) 90%, transparent 100%);
          border-radius: 4px; padding: 2px 0; transition: background 0.3s ease;
        }
        .vd-ayah-playing .vd-iword { color: var(--accent); transition: color 0.3s ease; }

        .vd-anum {
          display: inline-flex; align-items: center; justify-content: center;
          width: 30px; height: 30px;
          border: 1.5px solid var(--anum-border); border-radius: 50%;
          font-family: var(--font-quran); font-size: 14px;
          color: var(--anum-text);
          vertical-align: middle; margin: 0 4px;
          direction: ltr; flex-shrink: 0; line-height: 1;
        }
        .vd-anum-btn { cursor: pointer; transition: all 0.2s; }
        .vd-anum-btn:hover { border-color: var(--accent); color: var(--accent); }
        .vd-anum-btn.playing { border-color: var(--accent); color: var(--accent); animation: vd-glow-pulse 1.5s ease-in-out infinite; }
        @keyframes vd-glow-pulse { 0%, 100% { opacity: 0.8; } 50% { opacity: 1; } }

        .vd-iword {
          position: relative; cursor: pointer;
          transition: color 0.15s;
          border-radius: 4px; padding: 0 1px;
        }
        .vd-iword:hover { color: var(--accent); }
        .vd-iword.active { color: var(--accent); }

        .vd-translit-inline {
          display: block; font-size: 14px; font-style: italic;
          color: var(--word-translit); direction: ltr; text-align: center;
          font-family: var(--font-ui); line-height: 1.2; margin-top: -8px;
        }

        .vd-tip {
          position: absolute; bottom: calc(100% + 12px); left: 50%;
          transform: translateX(-50%); animation: vd-tip-in 0.15s; z-index: 100;
          background: var(--tip-bg);
          border: 1px solid var(--tip-border); border-radius: 12px;
          padding: 14px 18px; min-width: 120px; max-width: 220px;
          text-align: center; backdrop-filter: blur(12px);
          box-shadow: 0 12px 40px rgba(0,0,0,0.25);
          font-family: var(--font-ui); direction: ltr; line-height: 1.5;
        }
        .vd-tip::after {
          content: ''; position: absolute; top: 100%; left: 50%; transform: translateX(-50%);
          border: 6px solid transparent; border-top-color: var(--tip-border);
        }
        .vd-tip::before {
          content: ''; position: absolute; top: 100%; left: 50%; transform: translateX(-50%);
          border: 5px solid transparent; border-top-color: var(--tip-bg); z-index: 1;
        }
        @keyframes vd-tip-in { from { opacity: 0; } }
        /* Phones: a card above the mini player, so edge words don't get cut off or widen the page */
        @media (max-width: 767px) {
          .vd-tip {
            position: fixed; bottom: 72px; width: max-content; max-width: calc(100vw - 32px); pointer-events: none;
          }
          .vd-tip::before, .vd-tip::after { display: none; }
        }
        .vd-tip-meaning { display: block; font-size: 16px; font-weight: 500; color: var(--text-bright); margin-bottom: 5px; }
        .vd-tip-translit { display: block; font-size: 14px; font-style: italic; color: var(--text-muted); margin-bottom: 8px; }
        .vd-tip-listen {
          display: flex; align-items: center; justify-content: center; gap: 5px;
          font-size: 14px; color: var(--text-muted);
          padding-top: 6px; border-top: 1px solid var(--border);
        }
        .vd-iword.active .vd-tip-listen { color: var(--accent); }

        .vd-hint {
          display: flex; align-items: center; justify-content: center; gap: 8px;
          margin-bottom: 20px; font-family: var(--font-ui);
          font-size: 14px; color: var(--hint-text); line-height: 1.5;
        }
        .vd-hint svg { flex-shrink: 0; opacity: 0.6; }

        .vd-page-footer {
          text-align: center; padding: 28px 24px 32px;
          border-top: 1px solid var(--border); margin-top: 16px;
        }
        .vd-page-turn { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-bottom: 28px; }
        .vd-page-turn button:disabled { opacity: 0.35; cursor: default; }
        @media (max-width: 767px) { .vd-page-turn .tqg-btn-filled { order: -1; width: 100%; } .vd-page-turn .tqg-btn-ghost { flex: 1; padding-inline: 12px; white-space: nowrap; } }
        .vd-manzil { font-family: var(--font-quran); font-size: 16px; color: var(--text-muted); direction: rtl; margin-top: 6px; }

        .vd-arrow {
          position: fixed; top: 50%; transform: translateY(-50%);
          width: 48px; height: 48px;
          display: flex; align-items: center; justify-content: center;
          border: 1px solid var(--border-medium); border-radius: 50%;
          color: var(--text-muted); background: color-mix(in srgb, var(--bg) 85%, transparent);
          backdrop-filter: blur(8px); cursor: pointer; transition: all 0.2s; z-index: 30;
        }
        .vd-arrow:hover { border-color: var(--border-strong); color: var(--accent); background: color-mix(in srgb, var(--bg) 95%, transparent); }
        .vd-arrow-l { left: 20px; }
        .vd-arrow-r { right: 20px; }
        /* On phones the arrows would cover the text; the page stepper in the nav does the same job */
        @media (max-width: 767px) { .vd-arrow { display: none; } }
        .vd-arrow[disabled] { opacity: 0.15; pointer-events: none; }

        @keyframes vd-pulse { 0%, 100% { opacity: 0.3; } 50% { opacity: 0.7; } }
        .vd-loading { animation: vd-pulse 1.5s ease-in-out infinite; }

        .vd-surah-divider {
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--border) 30%, var(--border) 70%, transparent);
          margin: 20px 0;
        }

        .vd-play-btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 5px;
          padding: 4px 12px;
          border: 1px solid var(--play-btn-border); border-radius: 20px;
          background: var(--play-btn-bg); color: var(--text-muted);
          font-family: var(--font-ui); font-size: 14px;
          cursor: pointer; transition: all 0.2s; white-space: nowrap;
        }
        .vd-play-btn:hover { border-color: var(--border-strong); color: var(--accent); background: var(--surface-hover); }
        .vd-play-btn.playing { border-color: var(--accent); color: var(--accent); background: var(--surface-hover); }

        /* "Read till here" */
        .vd-mark-icon {
          display: inline-flex; align-items: center; justify-content: center; vertical-align: middle;
          width: 32px; height: 36px; margin-inline-start: -4px; padding: 0; border: none; background: none; cursor: pointer;
          color: var(--text-muted); opacity: 0.55; transition: opacity 0.2s, color 0.2s;
        }
        .vd-mark-icon:hover, .vd-mark-icon:focus-visible { opacity: 1; color: var(--accent); }
        .vd-mark-icon.on { opacity: 1; color: var(--accent); }
        .vd-mark-line {
          display: flex; align-items: center; gap: 12px; direction: ltr; margin: 6px 0 14px;
          font-family: var(--font-ui); font-size: 14px; line-height: 1.5; word-spacing: normal; text-align: center; color: var(--accent);
        }
        .vd-mark-line::before, .vd-mark-line::after { content: ""; flex: 1; height: 1px; background: currentColor; opacity: 0.5; }
        .vd-mark-btn { margin-top: 12px; min-height: 36px; }
        .vd-mark-btn.on { border-color: var(--accent); color: var(--accent); background: var(--surface-hover); }
        .vd-wbw-ayah > .vd-mark-btn { display: flex; margin-inline: auto; }

        .vd-wbw-ayah { margin-bottom: 28px; padding-bottom: 24px; border-bottom: 1px solid var(--border); }
        .vd-wbw-ayah:last-child { border-bottom: none; margin-bottom: 8px; }
        .vd-wbw-ayah-header { display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 14px; }
        .vd-wbw-ayah-label { font-family: var(--font-ui); font-size: 14px; color: var(--text-muted); }

        .vd-wbw-words { display: flex; flex-wrap: wrap; gap: 12px; direction: rtl; justify-content: center; margin-bottom: 24px; }

        .vd-word-card {
          display: flex; flex-direction: column; align-items: center;
          padding: 14px 12px 12px;
          border: 1px solid var(--word-card-border); border-radius: 12px;
          background: var(--word-card-bg); transition: all 0.2s ease;
          cursor: pointer; min-width: 72px; position: relative;
        }
        .vd-word-card:hover { border-color: var(--word-card-hover-border); background: var(--word-card-hover-bg); transform: translateY(-2px); }
        .vd-word-card.playing { border-color: var(--accent); background: var(--surface-hover); transform: translateY(-2px); }
        .vd-word-arabic { font-family: var(--font-quran); font-size: calc(28px * var(--q-scale)); color: var(--text-bright); line-height: 1.8; direction: rtl; }
        @media (min-width: 640px) { .vd-word-arabic { font-size: calc(32px * var(--q-scale)); } }
        .vd-word-translit { font-size: calc(14px * var(--q-scale)); color: var(--word-translit); font-style: italic; margin-top: 2px; font-family: var(--font-ui); direction: ltr; }
        .vd-word-meaning { font-size: calc(16px * var(--q-scale)); color: var(--text); margin-top: 4px; text-align: center; font-family: var(--font-ui); max-width: 120px; line-height: 1.35; direction: ltr; }

        .vd-wbw-end {
          display: flex; align-items: center; justify-content: center;
          align-self: center; width: 36px; height: 36px;
          border: 1.5px solid var(--anum-border); border-radius: 50%;
          font-family: var(--font-quran); font-size: 16px;
          color: var(--anum-text); flex-shrink: 0; direction: ltr;
        }

        .vd-full-translation {
          font-family: var(--font-heading); font-size: calc(20px * var(--q-scale));
          color: var(--text); line-height: 1.75;
          text-align: center; padding: 10px 20px;
          background: var(--surface); border-radius: 8px;
          border: 1px solid var(--border); direction: ltr;
        }
        @media (min-width: 640px) { .vd-full-translation { font-size: calc(20px * var(--q-scale)); padding: 12px 28px; } }

        .vd-trans-ayah { margin-bottom: 18px; padding-bottom: 16px; border-bottom: 1px solid var(--trans-ayah-border); }
        .vd-trans-ayah:last-child { border-bottom: none; margin-bottom: 6px; }
        .vd-trans-ayah.playing { background: var(--trans-playing-bg); border-radius: 8px; padding: 16px 20px 20px; margin-left: -20px; margin-right: -20px; }
        .vd-trans-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; direction: ltr; }
        .vd-trans-arabic {
          font-family: var(--font-quran);
          font-size: calc(32px * var(--q-scale)); line-height: 2.1; direction: rtl;
          text-align: right; color: var(--text-bright); margin-bottom: 12px;
          word-spacing: 8px;
        }
        @media (min-width: 640px) { .vd-trans-arabic { font-size: calc(38px * var(--q-scale)); line-height: 2.0; word-spacing: 10px; } }
        @media (min-width: 768px) { .vd-trans-arabic { font-size: calc(42px * var(--q-scale)); line-height: 2.0; word-spacing: 12px; } }
        .vd-trans-english { font-family: var(--font-heading); font-size: calc(20px * var(--q-scale)); color: var(--text); line-height: 1.75; text-align: left; direction: ltr; padding-left: 2px; }
        @media (min-width: 640px) { .vd-trans-english { font-size: calc(20px * var(--q-scale)); } }
        .vd-trans-english.rtl-text { direction: rtl; text-align: right; padding-left: 0; padding-right: 2px; font-family: var(--font-urdu), var(--font-quran); font-size: calc(20px * var(--q-scale)); line-height: 2.3; }
        .vd-trans-ref { font-family: var(--font-ui); font-size: 16px; color: var(--text-muted); margin-top: 4px; direction: ltr; }

        .vd-nav-btn {
          background: none; border: none; cursor: pointer;
          color: var(--text-muted); padding: 4px; border-radius: 6px;
          transition: color 0.15s, background 0.15s;
          display: flex; align-items: center; justify-content: center;
        }
        .vd-size-btn { font-family: var(--font-ui); font-size: 18px; line-height: 1; min-width: 32px; min-height: 32px; }
        .vd-nav-btn:disabled { opacity: 0.35; cursor: default; }
        .vd-nav-btn:hover { color: var(--accent); background: var(--surface-hover); }

        .vd-more-menu {
          position: absolute; top: calc(100% + 6px); right: 0;
          background: var(--dropdown-bg); border: 1px solid var(--dropdown-border);
          border-radius: 8px; padding: 4px; min-width: 150px;
          backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
          box-shadow: 0 8px 32px rgba(0,0,0,0.15); z-index: 200;
        }
        .vd-more-menu a {
          display: flex; align-items: center; gap: 8px; width: 100%;
          padding: 8px 14px; border-radius: 6px; font-size: 16px;
          color: var(--text-muted); text-decoration: none; transition: all 0.15s;
          font-family: var(--font-ui);
        }
        .vd-more-menu a:hover { background: var(--surface-hover); color: var(--accent); }
      `}</style>

      <div className="vd" style={{ "--q-scale": textScale } as CSSProperties}>
        <div className="vd-glow" />

        {/* ─── Nav ─── */}
        <nav className="vd-nav fixed top-0 left-0 right-0 z-50">
          {/* Row 1: Primary navigation */}
          <div className="vd-nav-row1">
            <div className="flex items-center gap-3">
              <button className="vd-nav-btn" onClick={() => setSidebarOpen(true)} title="Browse Surahs">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M3 12h18M3 6h18M3 18h18" />
                </svg>
              </button>
              <a href="/" className="flex items-center gap-2">
                <span style={{ fontFamily: "var(--font-heading)", fontWeight: 500, color: "var(--accent)", fontSize: "clamp(16px, 4.6vw, 20px)", whiteSpace: "nowrap" }}>The Quran Guide</span>
                <span className="hidden sm:inline" style={{ color: 'var(--text-muted)', fontFamily: "var(--font-quran)", fontSize: "14px", direction: 'rtl', lineHeight: 1 }}>دليل القرآن</span>
              </a>
            </div>

            {/* Center: Current surah name */}
            {(
              <button className="vd-surah-indicator hidden sm:block" onClick={() => setSidebarOpen(true)}>
                {surah.englishName}
              </button>
            )}

            <div className="flex items-center gap-2">
              <button className="vd-nav-btn" onClick={() => setSearchOpen(true)} title="Search (Ctrl+K)">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                </svg>
              </button>
              <button className="vd-nav-btn vd-size-btn" onClick={() => changeTextScale(-0.1)} disabled={textScale <= MIN_SCALE} aria-label="Smaller text" title="Smaller text">
                A<span aria-hidden="true">−</span>
              </button>
              <button className="vd-nav-btn vd-size-btn" onClick={() => changeTextScale(0.1)} disabled={textScale >= MAX_SCALE} aria-label="Larger text" title="Larger text">
                A<span aria-hidden="true">+</span>
              </button>
              <ThemeButton className="vd-nav-btn" />
              <div style={{ position: "relative" }}>
                <button
                  className="vd-nav-btn"
                  onClick={(e) => { e.stopPropagation(); setMoreMenuOpen((v) => !v); }}
                  title="More pages"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="5" r="1.5" fill="currentColor" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /><circle cx="12" cy="19" r="1.5" fill="currentColor" />
                  </svg>
                </button>
                {moreMenuOpen && (
                  <div className="vd-more-menu" onClick={(e) => e.stopPropagation()}>
                    {NAV_LINKS.map((link) => (
                      <a key={link.href} href={link.href}>{link.label}</a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Row 2: Reader controls */}
          <div className="vd-nav-row2">
            {/* Left: page of the printed mushaf. Follows the scroll; type a number to jump */}
            <div className="vd-page-stepper">
              <span>Page</span>
              <input
                type="number"
                className="vd-page-input"
                min={1}
                max={TOTAL_PAGES}
                aria-label="Page number"
                value={pageDraft ?? page.pageOf[at - 1] ?? ""}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setPageDraft(e.target.value)}
                onBlur={commitPage}
                onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
              />
            </div>

            {/* Center: Mode toggle */}
            <ViewModeToggle
              mode={mode}
              onChange={(m) => { audio.stopAudio(); setMode(m); localStorage.setItem("tqg-view-mode", m); }}
              showTransliteration={showTransliteration}
              onToggleTransliteration={() => setShowTransliteration((p) => !p)}
            />

            {/* Right: Juz + Language */}
            <div className="flex items-center gap-2">
              <JuzDropdown juzData={JUZ} surahs={SURAHS} currentJuz={section.para} onNavigate={navigate} />
              <div style={{ position: "relative" }}>
                <button
                  className="vd-nav-btn"
                  onClick={(e) => { e.stopPropagation(); setLangDropdownOpen((v) => !v); }}
                  title="Translation language"
                  style={{ fontSize: "14px", fontFamily: "var(--font-ui)", gap: "4px", padding: "4px 8px" }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
                  </svg>
                  <span>{TRANSLATION_EDITIONS.find((e) => e.code === translationLang)?.label || "EN"}</span>
                </button>
                {langDropdownOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      position: "absolute",
                      top: "calc(100% + 6px)",
                      right: 0,
                      background: "var(--dropdown-bg)",
                      border: "1px solid var(--dropdown-border)",
                      borderRadius: "8px",
                      padding: "4px",
                      minWidth: "140px",
                      backdropFilter: "blur(20px)",
                      WebkitBackdropFilter: "blur(20px)",
                      boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
                      zIndex: 100,
                    }}
                  >
                    {TRANSLATION_EDITIONS.map((edition) => (
                      <button
                        key={edition.code}
                        onClick={() => changeTranslationLang(edition.code)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          width: "100%",
                          padding: "7px 12px",
                          border: "none",
                          background: translationLang === edition.code ? "var(--surface-hover)" : "none",
                          color: translationLang === edition.code ? "var(--accent)" : "var(--text-muted)",
                          fontFamily: "var(--font-ui)",
                          fontSize: "16px",
                          cursor: "pointer",
                          borderRadius: "6px",
                          transition: "all 0.15s",
                          textAlign: "left",
                        }}
                        onMouseEnter={(e) => {
                          if (translationLang !== edition.code) {
                            e.currentTarget.style.background = "var(--surface)";
                            e.currentTarget.style.color = "var(--text)";
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (translationLang !== edition.code) {
                            e.currentTarget.style.background = "none";
                            e.currentTarget.style.color = "var(--text-muted)";
                          }
                        }}
                      >
                        <span style={{ fontWeight: 500, minWidth: "22px" }}>{edition.label}</span>
                        <span style={{ opacity: 0.7 }}>{edition.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </nav>

        {/* Side arrows */}
        <button className="vd-arrow vd-arrow-l" onClick={() => goTo(sec - 1)} disabled={sec <= 0} aria-label={`Previous: ${turn(sec - 1) ?? ""}`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M15 19l-7-7 7-7" /></svg>
        </button>
        <button className="vd-arrow vd-arrow-r" onClick={() => goTo(sec + 1)} disabled={!SECTIONS[sec + 1]} aria-label={`Next: ${turn(sec + 1) ?? ""}`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 5l7 7-7 7" /></svg>
        </button>

        {/* ─── Mushaf page ─── */}
        <main className="vd-main relative z-10 pb-10">
          <div className={`vd-mushaf ${mode !== "reading" ? "wide" : ""}`}>
            <div className="vd-page-header">
              <span className="vd-page-header-text">{surah.name} {toArabicNum(surah.number)}</span>
              <span style={{ fontSize: 14, color: "var(--text-muted)", direction: "ltr" }}>Para {section.para} &middot; Ayah {section.from}–{section.to}</span>
            </div>

            <div className="vd-content">
              {page.loading ? (
                <div className="flex items-center justify-center" style={{ minHeight: "80vh" }}>
                  <div className="text-center vd-loading">
                    <div style={{ width: "40px", height: "40px", border: "1.5px solid var(--border-medium)", borderRadius: "50%", margin: "0 auto 12px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "var(--text-muted)" }} />
                    </div>
                    <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>Loading...</p>
                  </div>
                </div>

              ) : text}
            </div>

            {/* Page footer */}
            {!page.loading && (
              <div className="vd-page-footer">
                <div className="vd-page-turn">
                  {turn(sec - 1) && <button className="tqg-btn-ghost" onClick={() => goTo(sec - 1)}>&larr; {turn(sec - 1)}</button>}
                  <button className="tqg-btn-ghost" aria-pressed={finished} onClick={() => setMarks(saveMark(section.surah, section.to, page.pageOf))}>
                    {finished ? `✓ ${lastAyah ? "Completed" : "Read till here"} · ${stamp(mark.at)}` : lastAyah ? "Mark surah completed" : "Read till here"}
                  </button>
                  {turn(sec + 1) && <button className="tqg-btn-filled" onClick={() => goTo(sec + 1)}>Next: {turn(sec + 1)} &rarr;</button>}
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: "14px" }}>
                  {surah.englishName} &middot; Ayah {section.from}–{section.to} &middot; Para {section.para}
                </div>
                {page.manzil > 0 && <div className="vd-manzil">{"\u0645\u0646\u0632\u0644"} {toArabicNum(page.manzil)}</div>}
              </div>
            )}
          </div>
        </main>

        {/* ─── Overlays ─── */}
        <SurahSidebar
          surahs={SURAHS}
          current={section.surah}
          marks={marks}
          onNavigate={navigate}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <SearchOverlay
          surahs={SURAHS}
          juzData={JUZ}
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
          onNavigate={navigate}
        />

        {/* ─── Mini Player ─── */}
        <MiniPlayer
          isPlaying={audio.playingAyah !== null || audio.playingWordId !== null}
          label={playing ? `${playing.surah.englishName} ${playing.surah.number}:${playing.numberInSurah}` : "Word"}
          reciter={audio.reciter}
          speed={audio.speed}
          loop={audio.loop}
          onStop={audio.stopAudio}
          onCycleSpeed={audio.cycleSpeed}
          onCycleReciter={audio.cycleReciter}
          onCycleLoop={audio.toggleLoop}
        />
      </div>
    </>
  );
}
