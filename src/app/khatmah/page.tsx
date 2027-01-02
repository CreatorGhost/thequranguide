"use client";

import { useState, useEffect, useCallback } from "react";
import { clearMarks, loadKhatmah, localDay, saveKhatmah, type KhatmahData } from "@/lib/khatmah";
import { ContinueCard } from "@/components/reader/ContinueCard";
import { JUZ } from "@/data/juz";
import { SURAHS } from "@/data/surahs";
import { PageLayout } from "@/components/layout/PageLayout";
import Link from "next/link";

const TOTAL_PAGES = 604;
const RAMADAN_STORAGE_KEY = "tqg-ramadan-progress";

type TabMode = "progress" | "ramadan";

interface RamadanDayInfo {
  day: number;
  juzNumber: number;
  startPage: number;
  endPage: number;
  surahs: string[];
}

function buildRamadanPlan(): RamadanDayInfo[] {
  const plan: RamadanDayInfo[] = [];
  for (let i = 0; i < 30; i++) {
    const juz = JUZ[i];
    const startPage = juz.startPage;
    const endPage = i < 29 ? JUZ[i + 1].startPage - 1 : TOTAL_PAGES;
    // Find surahs that overlap with this page range
    const surahNames: string[] = [];
    for (const s of SURAHS) {
      const surahStart = s.startPage;
      // surah ends at next surah's startPage - 1, or TOTAL_PAGES for last surah
      const nextSurah = SURAHS.find((ns) => ns.number === s.number + 1);
      const surahEnd = nextSurah ? nextSurah.startPage - 1 : TOTAL_PAGES;
      if (surahStart <= endPage && surahEnd >= startPage) {
        surahNames.push(s.englishName);
      }
    }
    plan.push({
      day: i + 1,
      juzNumber: juz.number,
      startPage,
      endPage,
      surahs: surahNames,
    });
  }
  return plan;
}

function loadRamadanProgress(): boolean[] {
  if (typeof window === "undefined") return new Array(30).fill(false);
  try {
    const raw = localStorage.getItem(RAMADAN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === 30) return parsed;
    }
  } catch {
    // corrupt data
  }
  return new Array(30).fill(false);
}

function saveRamadanProgress(progress: boolean[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem(RAMADAN_STORAGE_KEY, JSON.stringify(progress));
  }
}

const getToday = () => localDay();

function computeStreak(readDates: string[]): { current: number; longest: number } {
  if (readDates.length === 0) return { current: 0, longest: 0 };

  let longest = 0;
  let streak = 0;

  // For computing longest streak, iterate forward through unique sorted dates
  const forward = [...new Set(readDates)].sort();
  for (let i = 0; i < forward.length; i++) {
    if (i === 0) {
      streak = 1;
    } else {
      const prev = new Date(forward[i - 1]);
      const curr = new Date(forward[i]);
      const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
      streak = diff === 1 ? streak + 1 : 1;
    }
    longest = Math.max(longest, streak);
  }

  // For current streak, walk backward from today
  const sorted = [...new Set(readDates)].sort().reverse();
  const today = getToday();
  let current = 0;
  const todayDate = new Date(today);
  // Today isn't over: a streak only breaks once a whole day is missed
  let checkDate = sorted.includes(today) ? todayDate : new Date(todayDate.getTime() - 86400000);
  for (let i = 0; i < sorted.length; i++) {
    const checkStr = checkDate.toISOString().split("T")[0];
    if (sorted.includes(checkStr)) {
      current++;
      checkDate = new Date(checkDate.getTime() - 86400000);
    } else {
      break;
    }
  }

  return { current, longest };
}

function getLast30Days(): string[] {
  const days: string[] = [];
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    days.push(localDay(d));
  }
  return days;
}

export default function KhatmahPage() {
  const [data, setData] = useState<KhatmahData>({
    pagesRead: [],
    dailyGoal: 4,
    readDates: [],
  });
  const [mounted, setMounted] = useState(false);
  const [goalInput, setGoalInput] = useState("");
  const [showGoalEdit, setShowGoalEdit] = useState(false);
  const [activeTab, setActiveTab] = useState<TabMode>("progress");
  const [ramadanProgress, setRamadanProgress] = useState<boolean[]>(new Array(30).fill(false));
  const [ramadanPlan] = useState<RamadanDayInfo[]>(() => buildRamadanPlan());

  useEffect(() => {
    const loaded = loadKhatmah();
    setData(loaded);
    setGoalInput(String(loaded.dailyGoal));
    setRamadanProgress(loadRamadanProgress());
    setMounted(true);
  }, []);

  const updateData = useCallback((updater: (prev: KhatmahData) => KhatmahData) => {
    setData((prev) => {
      const next = updater(prev);
      saveKhatmah(next);
      return next;
    });
  }, []);

  const markPageRead = useCallback((page: number) => {
    updateData((prev) => {
      const today = getToday();
      const pagesRead = prev.pagesRead.includes(page)
        ? prev.pagesRead
        : [...prev.pagesRead, page];
      const readDates = prev.readDates.includes(today)
        ? prev.readDates
        : [...prev.readDates, today];
      return { ...prev, pagesRead, readDates };
    });
  }, [updateData]);

  const markTodayPages = useCallback(() => {
    updateData((prev) => {
      const today = getToday();
      // Find next unread pages up to daily goal
      const unread: number[] = [];
      for (let p = 1; p <= TOTAL_PAGES && unread.length < prev.dailyGoal; p++) {
        if (!prev.pagesRead.includes(p)) {
          unread.push(p);
        }
      }
      if (unread.length === 0) return prev;
      const pagesRead = [...prev.pagesRead, ...unread];
      const readDates = prev.readDates.includes(today)
        ? prev.readDates
        : [...prev.readDates, today];
      return { ...prev, pagesRead, readDates };
    });
  }, [updateData]);

  const setDailyGoal = useCallback((goal: number) => {
    const clamped = Math.max(1, Math.min(50, goal));
    updateData((prev) => ({ ...prev, dailyGoal: clamped }));
    setGoalInput(String(clamped));
    setShowGoalEdit(false);
  }, [updateData]);

  const resetProgress = useCallback(() => {
    const confirmed = window.confirm(
      "Are you sure you want to reset all progress? This cannot be undone."
    );
    if (confirmed) {
      const fresh: KhatmahData = { pagesRead: [], dailyGoal: data.dailyGoal, readDates: [] };
      saveKhatmah(fresh);
      clearMarks();
      setData(fresh);
    }
  }, [data.dailyGoal]);

  const toggleRamadanDay = useCallback((dayIndex: number) => {
    setRamadanProgress((prev) => {
      const next = [...prev];
      next[dayIndex] = !next[dayIndex];
      saveRamadanProgress(next);
      return next;
    });
  }, []);

  const resetRamadanProgress = useCallback(() => {
    const confirmed = window.confirm(
      "Are you sure you want to reset your Ramadan progress? This cannot be undone."
    );
    if (confirmed) {
      const fresh = new Array(30).fill(false);
      saveRamadanProgress(fresh);
      setRamadanProgress(fresh);
    }
  }, []);

  // Derived values
  const totalPagesRead = data.pagesRead.length;
  const percentage = Math.round((totalPagesRead / TOTAL_PAGES) * 100);
  const { current: currentStreak, longest: longestStreak } = computeStreak(data.readDates);
  const last30 = getLast30Days();
  const readDateSet = new Set(data.readDates);

  // Ramadan derived values
  const ramadanDaysCompleted = ramadanProgress.filter(Boolean).length;
  const ramadanPercentage = Math.round((ramadanDaysCompleted / 30) * 100);
  const pagesReadSet = new Set(data.pagesRead);
  // Find the user's current reading position (first unread page)
  const currentReadingPage = (() => {
    for (let p = 1; p <= TOTAL_PAGES; p++) {
      if (!pagesReadSet.has(p)) return p;
    }
    return TOTAL_PAGES;
  })();

  // SVG progress ring
  const ringRadius = 90;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (percentage / 100) * ringCircumference;

  // Days remaining at current rate
  const pagesRemaining = TOTAL_PAGES - totalPagesRead;
  const daysRemaining = data.dailyGoal > 0 ? Math.ceil(pagesRemaining / data.dailyGoal) : 0;

  if (!mounted) {
    return (
      <div style={{ background: "var(--tqg-base)", minHeight: "100vh" }} />
    );
  }

  return (
    <PageLayout currentPath="/khatmah" footerVariant="minimal">
      <style>{`
        .kh-ring-container {
          position: relative;
          width: 220px; height: 220px;
          margin: 0 auto;
        }
        .kh-ring-svg {
          transform: rotate(-90deg);
          width: 100%; height: 100%;
        }
        .kh-ring-bg {
          fill: none;
          stroke: rgb(var(--tqg-gold-rgb) / 0.08);
          stroke-width: 8;
        }
        .kh-ring-progress {
          fill: none;
          stroke: url(#kh-ring-grad);
          stroke-width: 8;
          stroke-linecap: round;
          transition: stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .kh-ring-center {
          position: absolute; top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;
        }
        .kh-ring-pct {
          font-family: var(--font-ui);
          font-size: 48px; font-weight: 500;
          line-height: 1;
        }
        .kh-ring-label {
          font-size: 14px; color: var(--tqg-text-muted);
          margin-top: 4px;
        }

        .kh-stat-card {
          text-align: center; padding: 24px 16px;
        }
        .kh-stat-num {
          font-family: var(--font-ui);
          font-size: 30px; font-weight: 500;
          line-height: 1; margin-bottom: 6px;
        }
        .kh-stat-label {
          font-size: 14px; color: var(--tqg-text-muted);
        }

        .kh-calendar {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 6px;
        }
        .kh-cal-header {
          font-size: 14px; color: var(--tqg-text-muted);
          text-align: center; padding-bottom: 4px;
        }
        .kh-cal-day {
          aspect-ratio: 1; border-radius: 6px;
          display: flex; align-items: center; justify-content: center;
          font-size: 14px; color: var(--tqg-text-muted);
          background: rgb(var(--tqg-gold-rgb) / 0.03);
          border: 1px solid rgb(var(--tqg-gold-rgb) / 0.06);
          transition: all 0.2s;
        }
        .kh-cal-day.active {
          background: rgb(var(--tqg-gold-rgb) / 0.15);
          border-color: rgb(var(--tqg-gold-rgb) / 0.30);
          color: var(--tqg-gold-light);
          box-shadow: 0 0 12px rgb(var(--tqg-gold-rgb) / 0.10);
        }
        .kh-cal-day.today {
          border-color: rgb(var(--tqg-gold-rgb) / 0.45);
        }

        .kh-btn-danger {
          border: 1px solid rgba(220, 80, 80, 0.25);
          color: var(--tqg-red);
          font-family: var(--font-ui);
          font-weight: 500;
          padding: 8px 20px;
          border-radius: 10px;
          background: none;
          cursor: pointer;
          font-size: 14px;
          transition: all 0.2s ease-out;
        }
        .kh-btn-danger:hover {
          background: rgba(220, 80, 80, 0.08);
          border-color: rgba(220, 80, 80, 0.45);
          color: var(--tqg-red);
        }

        .kh-goal-input {
          background: rgb(var(--tqg-gold-rgb) / 0.06);
          border: 1px solid rgb(var(--tqg-gold-rgb) / 0.20);
          color: var(--tqg-text);
          font-family: var(--font-ui);
          font-size: 18px;
          width: 64px; text-align: center;
          padding: 6px 0; border-radius: 8px;
          outline: none; transition: border-color 0.2s;
        }
        .kh-goal-input:focus {
          border-color: rgb(var(--tqg-gold-rgb) / 0.45);
        }

        .kh-tab-bar {
          display: flex;
          background: var(--tqg-surface);
          border: 1px solid var(--tqg-border-subtle);
          border-radius: 14px;
          padding: 4px;
          gap: 4px;
        }
        .kh-tab {
          flex: 1;
          padding: 10px 20px;
          border-radius: 10px;
          border: none;
          background: none;
          color: var(--tqg-text-muted);
          font-family: var(--font-ui);
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease-out;
          text-align: center;
        }
        .kh-tab:hover {
          color: var(--tqg-text);
          background: rgb(var(--tqg-gold-rgb) / 0.04);
        }
        .kh-tab.active {
          background: rgb(var(--tqg-gold-rgb) / 0.12);
          color: var(--tqg-gold-light);
          border: 1px solid rgb(var(--tqg-gold-rgb) / 0.20);
        }

        .kh-ramadan-bar-track {
          width: 100%;
          height: 8px;
          background: rgb(var(--tqg-gold-rgb) / 0.08);
          border-radius: 4px;
          overflow: hidden;
        }
        .kh-ramadan-bar-fill {
          height: 100%;
          border-radius: 4px;
          background: linear-gradient(90deg, var(--tqg-gold-deep), var(--tqg-gold), var(--tqg-gold-light));
          transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .kh-day-card {
          background: var(--tqg-surface);
          border: 1px solid var(--tqg-border-subtle);
          border-radius: 14px;
          padding: 20px;
          transition: all 0.2s ease-out;
          position: relative;
        }
        .kh-day-card:hover {
          border-color: rgb(var(--tqg-gold-rgb) / 0.18);
          background: var(--tqg-surface-2);
        }
        .kh-day-card.completed {
          border-color: rgb(var(--tqg-gold-rgb) / 0.25);
          background: rgb(var(--tqg-gold-rgb) / 0.04);
        }

        .kh-checkbox {
          width: 22px; height: 22px;
          border-radius: 6px;
          border: 1.5px solid rgb(var(--tqg-gold-rgb) / 0.35);
          background: none;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.2s ease-out;
          flex-shrink: 0;
          padding: 0;
        }
        .kh-checkbox:hover {
          border-color: rgb(var(--tqg-gold-rgb) / 0.6);
          background: rgb(var(--tqg-gold-rgb) / 0.06);
        }
        .kh-checkbox.checked {
          background: var(--tqg-gold-light);
          border-color: var(--tqg-gold);
        }

        .kh-badge-current {
          display: inline-flex;
          align-items: center;
          padding: 2px 8px;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          text-transform: uppercase;
          background: rgb(var(--tqg-gold-rgb) / 0.15);
          color: var(--tqg-gold-light);
          border: 1px solid rgb(var(--tqg-gold-rgb) / 0.25);
        }

        .kh-start-btn {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 6px 14px;
          border-radius: 8px;
          border: 1px solid rgb(var(--tqg-gold-rgb) / 0.25);
          background: none;
          color: var(--tqg-gold);
          font-family: var(--font-ui);
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease-out;
          text-decoration: none;
        }
        .kh-start-btn:hover {
          background: rgb(var(--tqg-gold-rgb) / 0.08);
          border-color: rgb(var(--tqg-gold-rgb) / 0.45);
        }

        @media (max-width: 640px) {
          .kh-ring-container { width: 180px; height: 180px; }
          .kh-ring-pct { font-size: 38px; }
          .kh-stat-num { font-size: 24px; }
          .kh-day-card { padding: 16px; }
        }
      `}</style>

      {/* Main content */}
      <main className="relative z-10 pt-24 pb-20 px-6">
        <div className="max-w-4xl mx-auto">

          {/* Page title */}
          <div className="text-center mb-12">
            <h1 className="tqg-heading text-4xl md:text-5xl mb-3">
              Khatmah Tracker
            </h1>
            <p className="text-sm" style={{ color: "var(--tqg-text-muted)" }}>
              Track your journey through the complete Quran
            </p>
            <div className="mt-8"><ContinueCard /></div>
          </div>

          {/* Tab Toggle */}
          <div className="kh-tab-bar max-w-sm mx-auto mb-10">
            <button
              className={`kh-tab ${activeTab === "progress" ? "active" : ""}`}
              onClick={() => setActiveTab("progress")}
            >
              My Progress
            </button>
            <button
              className={`kh-tab ${activeTab === "ramadan" ? "active" : ""}`}
              onClick={() => setActiveTab("ramadan")}
            >
              Ramadan Plan
            </button>
          </div>

          {activeTab === "progress" && (<>
          {/* Progress Ring */}
          <div className="tqg-card p-8 md:p-12 mb-6">
            <div className="kh-ring-container">
              <svg className="kh-ring-svg" viewBox="0 0 220 220">
                <defs>
                  <linearGradient id="kh-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--tqg-gold-deep)" />
                    <stop offset="40%" stopColor="var(--tqg-gold)" />
                    <stop offset="60%" stopColor="var(--tqg-gold-light)" />
                    <stop offset="100%" stopColor="var(--tqg-gold)" />
                  </linearGradient>
                </defs>
                <circle
                  className="kh-ring-bg"
                  cx="110" cy="110" r={ringRadius}
                />
                <circle
                  className="kh-ring-progress"
                  cx="110" cy="110" r={ringRadius}
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <div className="kh-ring-center">
                <div className="kh-ring-pct tqg-gold">
                  {percentage}%
                </div>
                <div className="kh-ring-label">complete</div>
              </div>
            </div>

            <div className="text-center mt-8">
              <p className="text-lg" style={{ color: "var(--tqg-gold-light)", fontWeight: 500 }}>
                {totalPagesRead} of {TOTAL_PAGES} pages
              </p>
              {pagesRemaining > 0 && data.dailyGoal > 0 && (
                <p className="text-xs mt-2" style={{ color: "var(--tqg-text-muted)" }}>
                  ~{daysRemaining} days remaining at {data.dailyGoal} pages/day
                </p>
              )}
              {pagesRemaining === 0 && (
                <p className="text-sm mt-2" style={{ color: "var(--tqg-gold-light)" }}>
                  Masha&apos;Allah! Khatmah complete!
                </p>
              )}
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <div className="tqg-card kh-stat-card">
              <div className="kh-stat-num tqg-gold">{totalPagesRead}</div>
              <div className="kh-stat-label">Pages Read</div>
            </div>
            <div className="tqg-card kh-stat-card">
              <div className="kh-stat-num tqg-gold">{currentStreak}</div>
              <div className="kh-stat-label">Current Streak</div>
            </div>
            <div className="tqg-card kh-stat-card">
              <div className="kh-stat-num tqg-gold">{longestStreak}</div>
              <div className="kh-stat-label">Longest Streak</div>
            </div>
            <div className="tqg-card kh-stat-card">
              <div className="kh-stat-num tqg-gold">
                {Math.floor(totalPagesRead / TOTAL_PAGES)}
              </div>
              <div className="kh-stat-label">Completions</div>
            </div>
          </div>

          {/* Streak Calendar + Daily Goal side by side */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">

            {/* Streak Calendar */}
            <div className="tqg-card p-6 md:col-span-2">
              <h2 className="tqg-heading text-2xl mb-4" style={{ color: "var(--tqg-gold-light)" }}>
                Last 30 Days
              </h2>
              <div className="kh-calendar">
                {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                  <div key={i} className="kh-cal-header">{d}</div>
                ))}
                {/* Offset cells to align first day to correct weekday */}
                {(() => {
                  const firstDay = new Date(last30[0]);
                  const dayOfWeek = firstDay.getDay();
                  const offsets = [];
                  for (let i = 0; i < dayOfWeek; i++) {
                    offsets.push(<div key={`off-${i}`} />);
                  }
                  return offsets;
                })()}
                {last30.map((date) => {
                  const isActive = readDateSet.has(date);
                  const isToday = date === getToday();
                  const dayNum = new Date(date).getDate();
                  return (
                    <div
                      key={date}
                      className={`kh-cal-day ${isActive ? "active" : ""} ${isToday ? "today" : ""}`}
                      title={date}
                    >
                      {dayNum}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Daily Goal */}
            <div className="tqg-card p-6 flex flex-col">
              <h2 className="tqg-heading text-2xl mb-4" style={{ color: "var(--tqg-gold-light)" }}>
                Daily Goal
              </h2>
              <div className="flex-1 flex flex-col items-center justify-center gap-4">
                {showGoalEdit ? (
                  <div className="flex flex-col items-center gap-3">
                    <input
                      type="number"
                      className="kh-goal-input"
                      min={1}
                      max={50}
                      value={goalInput}
                      onChange={(e) => setGoalInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          const val = parseInt(goalInput);
                          if (!isNaN(val)) setDailyGoal(val);
                        }
                      }}
                      autoFocus
                    />
                    <span className="text-xs" style={{ color: "var(--tqg-text-muted)" }}>pages per day</span>
                    <div className="flex gap-2">
                      <button
                        className="tqg-btn-ghost"
                        style={{ padding: "6px 16px", fontSize: 14 }}
                        onClick={() => {
                          const val = parseInt(goalInput);
                          if (!isNaN(val)) setDailyGoal(val);
                        }}
                      >
                        Save
                      </button>
                      <button
                        className="tqg-btn-ghost"
                        style={{ padding: "6px 16px", fontSize: 14, borderColor: "rgb(var(--tqg-gold-rgb) / 0.15)", color: "var(--tqg-text-muted)" }}
                        onClick={() => {
                          setGoalInput(String(data.dailyGoal));
                          setShowGoalEdit(false);
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="tqg-gold" style={{ fontSize: 56, fontWeight: 400, lineHeight: 1 }}>
                      {data.dailyGoal}
                    </div>
                    <p className="text-xs mt-2 mb-4" style={{ color: "var(--tqg-text-muted)" }}>
                      pages per day
                    </p>
                    <button
                      className="tqg-btn-ghost"
                      style={{ padding: "6px 18px", fontSize: 14 }}
                      onClick={() => setShowGoalEdit(true)}
                    >
                      Edit Goal
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="tqg-card p-6 mb-6">
            <h2 className="tqg-heading text-2xl mb-5" style={{ color: "var(--tqg-gold-light)" }}>
              Quick Actions
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <button className="tqg-btn-filled" onClick={markTodayPages}>
                Mark Today&apos;s Pages ({data.dailyGoal})
              </button>
              <button
                className="tqg-btn-ghost"
                onClick={() => {
                  const nextUnread = Array.from({ length: TOTAL_PAGES }, (_, i) => i + 1).find(
                    (p) => !data.pagesRead.includes(p)
                  );
                  if (nextUnread) markPageRead(nextUnread);
                }}
              >
                Mark Next Page
              </button>
              <Link href="/read" className="tqg-btn-ghost" style={{ textDecoration: "none", display: "inline-block" }}>
                Open Reader
              </Link>
            </div>
          </div>

          {/* Reset section */}
          <div className="text-center">
            <div className="tqg-line mb-8" />
            <button className="kh-btn-danger" onClick={resetProgress}>
              Reset All Progress
            </button>
            <p className="text-xs mt-3" style={{ color: "var(--tqg-text-muted)" }}>
              This will clear all reading progress and streaks
            </p>
          </div>
          </>)}

          {activeTab === "ramadan" && (<>
          {/* Ramadan Progress Summary */}
          <div className="tqg-card p-8 md:p-10 mb-6">
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-center gap-3">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10c0-1.82-.5-3.53-1.36-5" stroke="var(--tqg-gold)" strokeWidth="1.2" strokeLinecap="round" />
                  <path d="M17.5 2.5C15 5 14 8 14.5 12c-4-.5-7-1.5-9.5-4" stroke="var(--tqg-gold-light)" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
                </svg>
                <h2 className="tqg-heading text-3xl tqg-gold">
                  Ramadan Khatmah Plan
                </h2>
              </div>
              <p className="text-sm" style={{ color: "var(--tqg-text-muted)" }}>
                Complete the entire Quran in 30 days — one Juz per day
              </p>
              <div style={{ width: "100%", maxWidth: 400 }} className="mt-2">
                <div className="flex items-center justify-between mb-2">
                  <span style={{ color: "var(--tqg-gold-light)", fontSize: 16, fontWeight: 500 }}>
                    {ramadanDaysCompleted}/30 days completed
                  </span>
                  <span className="tqg-gold" style={{ fontSize: 18, fontWeight: 500 }}>
                    {ramadanPercentage}%
                  </span>
                </div>
                <div className="kh-ramadan-bar-track">
                  <div className="kh-ramadan-bar-fill" style={{ width: `${ramadanPercentage}%` }} />
                </div>
              </div>
              {ramadanDaysCompleted === 30 && (
                <p className="text-sm mt-2" style={{ color: "var(--tqg-gold-light)" }}>
                  Masha&apos;Allah! You have completed the Quran this Ramadan!
                </p>
              )}
            </div>
          </div>

          {/* 30-Day Cards */}
          <div className="flex flex-col gap-3">
            {ramadanPlan.map((dayInfo, idx) => {
              const isCompleted = ramadanProgress[idx];
              const isCurrent = currentReadingPage >= dayInfo.startPage && currentReadingPage <= dayInfo.endPage;
              const surahDisplay = dayInfo.surahs.length > 4
                ? dayInfo.surahs.slice(0, 3).join(", ") + ` +${dayInfo.surahs.length - 3} more`
                : dayInfo.surahs.join(", ");
              return (
                <div
                  key={dayInfo.day}
                  className={`kh-day-card ${isCompleted ? "completed" : ""}`}
                >
                  <div className="flex items-start gap-4">
                    {/* Checkbox */}
                    <button
                      className={`kh-checkbox ${isCompleted ? "checked" : ""}`}
                      onClick={() => toggleRamadanDay(idx)}
                      aria-label={`Mark Day ${dayInfo.day} as ${isCompleted ? "incomplete" : "complete"}`}
                      style={{ marginTop: 2 }}
                    >
                      {isCompleted && (
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path d="M3 7.5L5.5 10L11 4" stroke="var(--tqg-base)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </button>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span style={{
                          fontSize: 16,
                          fontWeight: 500,
                          color: isCompleted ? "var(--tqg-gold-light)" : "var(--tqg-text)",
                          textDecoration: isCompleted ? "line-through" : "none",
                          textDecorationColor: "rgb(var(--tqg-gold-rgb) / 0.3)",
                        }}>
                          Day {dayInfo.day} — Juz {dayInfo.juzNumber}
                        </span>
                        {isCurrent && !isCompleted && (
                          <span className="kh-badge-current">Current</span>
                        )}
                      </div>
                      <p className="text-xs mb-1" style={{ color: "var(--tqg-text-muted)" }}>
                        Pages {dayInfo.startPage}–{dayInfo.endPage}
                      </p>
                      <p className="text-xs" style={{ color: "var(--tqg-text-muted)", lineHeight: 1.5 }}>
                        {surahDisplay}
                      </p>
                    </div>

                    {/* Start Reading button */}
                    <Link
                      href={`/read?page=${dayInfo.startPage}`}
                      className="kh-start-btn"
                      style={{ flexShrink: 0, marginTop: 2 }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2V3z" />
                        <path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7V3z" />
                      </svg>
                      Start
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Ramadan Reset */}
          <div className="text-center mt-8">
            <div className="tqg-line mb-8" />
            <button className="kh-btn-danger" onClick={resetRamadanProgress}>
              Reset Ramadan Progress
            </button>
            <p className="text-xs mt-3" style={{ color: "var(--tqg-text-muted)" }}>
              This will clear your Ramadan completion checkmarks
            </p>
          </div>
          </>)}

        </div>
      </main>
    </PageLayout>
  );
}
