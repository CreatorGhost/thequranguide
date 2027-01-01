"use client";

import { useEffect, useRef, useState } from "react";
import { PageLayout } from "@/components/layout/PageLayout";
import Link from "next/link";
import { SURAHS } from "@/data/surahs";
import { arabicOf } from "@/lib/quran-text";
import { searchVerses, type Hit } from "@/lib/search";
import { parseVerse, plain } from "@/lib/utils";

const PAGE = 20;
const SUGGESTED_QUERIES = ["patience", "charity", "mercy of Allah", "forgiveness", "paradise", "gratitude", "Ramadan", "2:255"];

/** A verse number or surah name goes straight to the reader */
function shortcuts(q: string): { href: string; label: string }[] {
  const v = parseVerse(q);
  const s = v && SURAHS[v.surah - 1];
  if (v && s) return v.ayah >= 1 && v.ayah <= s.numberOfAyahs ? [{ href: `/read?surah=${v.surah}&ayah=${v.ayah}`, label: `${s.englishName} ${v.surah}:${v.ayah}` }] : [];
  const name = plain(q.replace(/^\s*surah?\s+/i, ""));
  if (!name) return [];
  return SURAHS.filter((x) => String(x.number) === name || (name.length > 2 && plain(x.englishName).includes(name)))
    .slice(0, 4)
    .map((x) => ({ href: `/read?surah=${x.number}`, label: `Surah ${x.englishName}` }));
}

function Highlight({ text, words }: { text: string; words: string[] }) {
  return text.split(/(\s+)/).map((part, i) => {
    const w = part.toLowerCase().replace(/[^a-z']/g, "");
    return w && words.some((x) => w.startsWith(x)) ? <mark key={i} className="search-mark">{part}</mark> : part;
  });
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [asked, setAsked] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [shown, setShown] = useState(PAGE);
  const [arabic, setArabic] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  // Coming back from a verse returns to the same place in the results, which load after the page does
  const back = useRef<{ q: string; shown: number; y?: number } | null>(null);
  const leave = () => sessionStorage.setItem("tqg-search-back", JSON.stringify({ q: asked, shown, y: window.scrollY }));

  const search = async (text: string) => {
    const q = text.trim();
    if (!q) return;
    setQuery(q);
    setLoading(true);
    setError(false);
    // Keeps the results when you come back from a verse, and lets a search be shared as a link
    // (not when the page opened with this search: writing history before Next.js is ready breaks Back)
    if (new URLSearchParams(window.location.search).get("q") !== q) window.history.replaceState(null, "", `/search?q=${encodeURIComponent(q)}`);
    try {
      const index = (await import("../../../data/quran/en.json")).default;
      setHits(searchVerses(index, q, 500).hits);
      setShown(back.current?.q === q ? back.current.shown : PAGE);
      setAsked(q);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    const saved = JSON.parse(sessionStorage.getItem("tqg-search-back") ?? "null");
    sessionStorage.removeItem("tqg-search-back");
    if (saved && saved.q === q) back.current = saved;
    if (q) search(q);
  }, []);

  const visible = hits.slice(0, shown);
  useEffect(() => {
    let current = true;
    arabicOf(hits.slice(0, shown)).then((a) => {
      if (!current) return;
      setArabic(a);
      const y = back.current?.y;
      if (!back.current || y === undefined || !hits.length) return;
      back.current.y = undefined;
      setTimeout(() => window.scrollTo({ top: y, behavior: "instant" }), 50);
    }).catch(() => {});
    return () => { current = false; };
  }, [hits, shown]);

  const jump = asked ? shortcuts(asked) : [];
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") search(query);
  };

  return (
    <PageLayout currentPath="/search" footerVariant="minimal">
      <style>{`
        .search-input-wrapper {
          position: relative;
          max-width: 640px;
          margin: 0 auto 32px;
        }
        .search-input {
          width: 100%;
          padding: 16px 56px 16px 24px;
          background: var(--tqg-surface);
          border: 1px solid rgb(var(--tqg-gold-rgb) / 0.15);
          border-radius: 16px;
          color: var(--tqg-text);
          font-family: var(--font-ui);
          font-size: 18px;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .search-input::placeholder {
          color: var(--tqg-text-muted);
        }
        .search-input:focus {
          border-color: rgb(var(--tqg-gold-rgb) / 0.4);
          box-shadow: 0 0 32px rgb(var(--tqg-gold-rgb) / 0.08);
        }

        .search-submit {
          position: absolute;
          right: 8px; top: 50%;
          transform: translateY(-50%);
          width: 40px; height: 40px;
          border-radius: 12px;
          background: var(--tqg-gold-light);
          border: none;
          color: var(--tqg-on-gold);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }
        .search-submit:hover {
          box-shadow: 0 0 20px rgb(var(--tqg-gold-rgb) / 0.3);
        }
        .search-submit:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .search-suggestion {
          display: inline-block;
          padding: 6px 16px;
          border-radius: 24px;
          border: 1px solid rgb(var(--tqg-gold-rgb) / 0.12);
          font-size: 14px;
          color: var(--tqg-text-muted);
          cursor: pointer;
          transition: all 0.2s;
          background: none;
          font-family: var(--font-ui);
        }
        .search-suggestion:hover {
          border-color: rgb(var(--tqg-gold-rgb) / 0.35);
          color: var(--tqg-gold-light);
          background: rgb(var(--tqg-gold-rgb) / 0.05);
        }

        .search-result-card {
          background: var(--tqg-surface);
          border: 1px solid var(--tqg-border-subtle);
          border-radius: 16px;
          padding: 28px 32px;
          transition: all 0.25s ease-out;
        }
        .search-result-card:hover {
          border-color: rgb(var(--tqg-gold-rgb) / 0.2);
          box-shadow: 0 8px 32px rgba(0,0,0,0.3);
        }

        .search-mark { background: rgb(var(--tqg-gold-rgb) / 0.22); color: inherit; border-radius: 3px; }

        @keyframes search-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .search-spinner {
          width: 32px; height: 32px;
          border: 2px solid rgb(var(--tqg-gold-rgb) / 0.1);
          border-top-color: var(--tqg-gold-light);
          border-radius: 50%;
          animation: search-spin 0.8s linear infinite;
        }
      `}</style>

      {/* Hero & Search */}
      <section className="pt-28 pb-10 px-6 text-center relative z-10">

        <h1 className="tqg-heading text-4xl md:text-5xl mb-4">
          Search the Quran
        </h1>
        <p className="text-sm md:text-base max-w-lg mx-auto mb-10" style={{ color: 'var(--tqg-text-muted)' }}>
          Find verses by word or topic, or go straight to a surah or verse.
        </p>

        {/* Search input */}
        <div className="search-input-wrapper mb-8">
          <input
            type="text"
            className="search-input"
            placeholder="patience, Ya-Sin or 2:255"
            aria-label="Search the Quran"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            className="search-submit"
            onClick={() => search(query)}
            disabled={loading || !query.trim()}
            aria-label="Search"
          >
            {loading ? (
              <div className="search-spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }} />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            )}
          </button>
        </div>

        {/* Suggestion chips */}
        {!asked && (
          <div className="flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto">
            {SUGGESTED_QUERIES.map((sq) => (
              <button
                key={sq}
                className="search-suggestion"
                onClick={() => search(sq)}
              >
                {sq}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Results */}
      <section className="px-6 pb-32 relative z-10">
        <div className="max-w-3xl mx-auto">
          {/* Loading state */}
          {loading && (
            <div className="text-center py-20">
              <div className="search-spinner mx-auto mb-4" />
              <p className="text-sm" style={{ color: 'var(--tqg-text-muted)' }}>Searching the Quran...</p>
            </div>
          )}

          {error && !loading && (
            <p className="text-sm text-center py-16" style={{ color: 'var(--tqg-text-soft)' }}>
              The search couldn&apos;t load. Check your connection and try again.
            </p>
          )}

          {!loading && jump.length > 0 && (
            <div className="flex flex-wrap gap-3 mb-8">
              {jump.map((j) => <Link key={j.href} href={j.href} className="tqg-btn-filled">Open {j.label}</Link>)}
            </div>
          )}

          {/* No results state */}
          {asked && !loading && !error && hits.length === 0 && jump.length === 0 && (
            <div className="text-center py-16">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--tqg-gold)" strokeWidth="0.8" style={{ margin: '0 auto 16px', opacity: 0.35 }}>
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              <p className="text-lg mb-2" style={{ color: 'var(--tqg-text-muted)' }}>
                No verses found for “{asked}”
              </p>
              <p className="text-sm" style={{ color: 'var(--tqg-text-muted)' }}>
                Try one or two English words, like “mercy” or “ease”.
              </p>
            </div>
          )}

          {/* Results */}
          {hits.length > 0 && !loading && (
            <>
              <p className="text-sm mb-6" style={{ color: 'var(--tqg-text-muted)' }}>
                {hits.length} verse{hits.length !== 1 ? "s" : ""} for &ldquo;{asked}&rdquo;
              </p>
              <div className="flex flex-col gap-5">
                {visible.map((h) => {
                  const key = `${h.surah}:${h.ayah}`;
                  return (
                    <Link key={key} href={`/read?surah=${h.surah}&ayah=${h.ayah}`} onClick={leave} className="search-result-card block">
                      <p className="text-xs mb-2" style={{ color: 'var(--tqg-gold-light)' }}>{SURAHS[h.surah - 1].englishName} {key}</p>
                      {arabic[key] && <p className="tqg-arabic text-2xl md:text-3xl mb-3" lang="ar" style={{ textAlign: 'right' }}>{arabic[key]}</p>}
                      <p className="tqg-meaning"><Highlight text={h.text} words={h.words} /></p>
                    </Link>
                  );
                })}
              </div>
              {shown < hits.length && (
                <div className="text-center mt-8">
                  <button className="tqg-btn-ghost" onClick={() => setShown((n) => n + PAGE)}>Show more</button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </PageLayout>
  );
}
