"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { PageLayout } from "@/components/layout/PageLayout";
import { plain } from "@/lib/utils";
import { SURAHS } from "@/data/surahs";
import { hasCuratedInsight, getCuratedSurahNumbers } from "@/data/surah-insights";

// Without a backend the built-in guides are used. Never default to localhost: visitors' browsers would call their own machine
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

type Filter = "all" | "featured" | "meccan" | "medinan";

const STATIC_FEATURED = getCuratedSurahNumbers();

export default function InsightsPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [apiInsights, setApiInsights] = useState<Set<number>>(new Set());
  const [featuredCount, setFeaturedCount] = useState(STATIC_FEATURED.length);

  // The filter and search live in the address, so they are still there when you come back from a surah
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const f = p.get("show");
    if (f === "featured" || f === "meccan" || f === "medinan") setFilter(f);
    setSearch(p.get("q") ?? "");
  }, []);
  const remember = (f: Filter, q: string) => {
    setFilter(f);
    setSearch(q);
    const p = new URLSearchParams({ ...(f !== "all" && { show: f }), ...(q && { q }) });
    window.history.replaceState(null, "", `/insights${p.size ? `?${p}` : ""}`);
  };

  // Fetch insight availability from API
  useEffect(() => {
    if (!API_BASE) return;
    fetch(`${API_BASE}/api/insights`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.insights) {
          const withInsight = new Set<number>(
            data.insights
              .filter((i: { has_insight: boolean }) => i.has_insight)
              .map((i: { surah: number }) => i.surah)
          );
          setApiInsights(withInsight);
          setFeaturedCount(Math.max(withInsight.size, STATIC_FEATURED.length));
        }
      })
      .catch(() => {
        // API failure — use static data only
      });
  }, []);

  const hasFeaturedInsight = (surahNum: number) =>
    apiInsights.has(surahNum) || hasCuratedInsight(surahNum);

  const filtered = SURAHS.filter((s) => {
    if (filter === "featured" && !hasFeaturedInsight(s.number)) return false;
    if (filter === "meccan" && s.revelationType !== "Meccan") return false;
    if (filter === "medinan" && s.revelationType !== "Medinan") return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        (plain(q) && plain(s.englishName).includes(plain(q))) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        s.name.includes(search) ||
        String(s.number) === q
      );
    }
    return true;
  });

  return (
    <PageLayout currentPath="/insights" footerVariant="minimal">
      <style>{`
        .ins-filter-btn {
          padding: 6px 16px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 500;
          border: 1px solid var(--tqg-border-subtle);
          background: transparent;
          color: var(--tqg-text-muted);
          cursor: pointer;
          transition: all 0.2s;
        }
        .ins-filter-btn:hover {
          border-color: rgb(var(--tqg-gold-rgb) / 0.25);
          color: var(--tqg-text);
        }
        .ins-filter-btn.active {
          background: rgb(var(--tqg-gold-rgb) / 0.12);
          border-color: rgb(var(--tqg-gold-rgb) / 0.35);
          color: var(--tqg-gold-light);
        }

        .ins-search {
          background: var(--tqg-surface);
          border: 1px solid var(--tqg-border-subtle);
          border-radius: 10px;
          padding: 10px 16px 10px 40px;
          color: var(--tqg-text);
          font-size: 16px;
          font-family: var(--font-ui);
          width: 100%;
          max-width: 360px;
          outline: none;
          transition: border-color 0.2s;
        }
        .ins-search:focus {
          border-color: rgb(var(--tqg-gold-rgb) / 0.35);
        }
        .ins-search::placeholder {
          color: var(--tqg-text-muted);
        }

      `}</style>

      {/* ─── HERO ─── */}
      <section className="pt-28 pb-10 px-6 text-center relative z-10">
        <h1 className="tqg-heading text-4xl md:text-5xl mb-4">
          Surah Insights
        </h1>
        <p className="text-sm max-w-lg mx-auto" style={{ color: 'var(--tqg-text-muted)' }}>
          The story and message behind every surah, in plain words.
        </p>
      </section>

      {/* ─── FILTERS & SEARCH ─── */}
      <section className="px-6 pb-8 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {([
                { key: "all", label: "All Surahs" },
                { key: "featured", label: "Full guides" },
                { key: "meccan", label: "Meccan" },
                { key: "medinan", label: "Medinan" },
              ] as const).map((f) => (
                <button
                  key={f.key}
                  className={`ins-filter-btn ${filter === f.key ? "active" : ""}`}
                  onClick={() => remember(f.key, search)}
                >
                  {f.label}
                  {f.key === "featured" && ` (${featuredCount})`}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-auto">
              <svg
                width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="var(--tqg-text-muted)" strokeWidth="1.5"
                style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
              >
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
              </svg>
              <input
                className="ins-search"
                placeholder="Search surahs..."
                aria-label="Search surahs"
                value={search}
                onChange={(e) => remember(filter, e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── SURAH GRID ─── */}
      <section className="px-6 pb-24 relative z-10">
        <div className="max-w-6xl mx-auto">
          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-sm" style={{ color: 'var(--tqg-text-muted)' }}>No surahs match your search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((s) => {
                const isFeatured = hasFeaturedInsight(s.number);
                return (
                  <Link
                    key={s.number}
                    href={`/insights/${s.number}`}
                    className="tqg-card flex items-center gap-4 p-5"
                    style={isFeatured ? { borderColor: 'var(--tqg-gold)' } : undefined}
                  >
                    <span className="text-base text-center shrink-0" style={{ width: 36, color: 'var(--tqg-gold-light)', fontVariantNumeric: 'tabular-nums' }}>
                      {s.number}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-base" style={{ fontWeight: 500 }}>{s.englishName}</span>
                      <span className="block text-sm" style={{ color: 'var(--tqg-text-soft)' }}>{s.englishNameTranslation}</span>
                      <span className="block text-xs mt-1" style={{ color: isFeatured ? 'var(--tqg-gold-light)' : 'var(--tqg-text-muted)' }}>
                        {isFeatured ? 'Full guide' : s.revelationType} · {s.numberOfAyahs} ayahs
                      </span>
                    </span>
                    <span className="tqg-arabic text-2xl" style={{ lineHeight: 1.6 }}>{s.name}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </PageLayout>
  );
}
