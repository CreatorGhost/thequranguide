"use client";

import { useOpenSection } from "@/hooks/useOpenSection";
import { PageLayout } from "@/components/layout/PageLayout";
import Link from "next/link";
import { DUA_CATEGORIES } from "@/data/duas";

/* ─── Dua Data ─── */
export default function DuaPage() {
  const { open: activeCategory, show, close } = useOpenSection();

  const activeCat = DUA_CATEGORIES.find((c) => c.id === activeCategory);

  return (
    <PageLayout currentPath="/dua" footerVariant="minimal">
      <style>{`
        .dua-category-card {
          background: var(--tqg-surface);
          border: 1px solid var(--tqg-border-subtle);
          border-radius: 16px;
          padding: 28px;
          position: relative;
          transition: all 0.25s ease-out;
          cursor: pointer;
          overflow: hidden;
          text-align: left;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }
        .dua-category-card:hover {
          border-color: rgb(var(--tqg-gold-rgb) / 0.25);
          transform: translateY(-3px);
          box-shadow: 0 12px 40px rgba(0,0,0,0.3), 0 0 0 1px rgb(var(--tqg-gold-rgb) / 0.08);
        }
        .dua-category-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, rgb(var(--tqg-gold-rgb) / 0.3), transparent);
          opacity: 0;
          transition: opacity 0.25s;
        }
        .dua-category-card:hover::before { opacity: 1; }

        .dua-icon-circle {
          width: 48px; height: 48px;
          border-radius: 50%;
          border: 1px solid rgb(var(--tqg-gold-rgb) / 0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.25s;
          flex-shrink: 0;
          background: rgb(var(--tqg-gold-rgb) / 0.04);
        }
        .dua-category-card:hover .dua-icon-circle {
          border-color: rgb(var(--tqg-gold-rgb) / 0.35);
          background: rgb(var(--tqg-gold-rgb) / 0.08);
        }

        .dua-count-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 10px;
          border-radius: 12px;
          background: rgb(var(--tqg-gold-rgb) / 0.06);
          border: 1px solid rgb(var(--tqg-gold-rgb) / 0.1);
          font-size: 14px;
          color: var(--tqg-text-muted);
        }

        @keyframes dua-fadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .dua-animate-in {
          animation: dua-fadeIn 0.4s ease-out forwards;
        }
      `}</style>

      {!activeCat && (
      <section className="pt-28 pb-10 px-6 text-center relative z-10">

        <h1 className="tqg-heading text-4xl md:text-5xl mb-4">
          Quranic Duas
        </h1>
        <p className="text-sm md:text-base max-w-lg mx-auto mb-3" style={{ color: 'var(--tqg-text-muted)' }}>
          Beautiful supplications from the Holy Quran, organized by theme.
        </p>
        <p className="tqg-arabic text-3xl mb-2" style={{ color: 'var(--tqg-arabic)' }}>
          وَقَالَ رَبُّكُمُ ادۡعُوۡنِىۡۤ اَسۡتَجِبۡ لَـكُمۡ
        </p>
        <p className="tqg-meaning mb-8" style={{ color: 'var(--tqg-text-muted)' }}>
          &ldquo;And your Lord says, Call upon Me; I will respond to you.&rdquo; &mdash; Ghafir 40:60
        </p>
      </section>
      )}

      {/* Category Grid */}
      {!activeCat && (
        <section className="px-6 pb-32 relative z-10">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {DUA_CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  className="dua-category-card"
                  onClick={() => show(cat.id)}
                >
                  <div className="dua-icon-circle mb-5">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--tqg-gold)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d={cat.icon} />
                    </svg>
                  </div>
                  <h3 className="tqg-heading text-2xl mb-2">
                    {cat.name}
                  </h3>
                  <p className="text-xs leading-relaxed mb-4" style={{ color: 'var(--tqg-text-muted)' }}>
                    {cat.description}
                  </p>
                  <div className="dua-count-badge">
                    {cat.duas.length} dua{cat.duas.length !== 1 ? "s" : ""}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Dua List */}
      {activeCat && (
        <section className="px-6 pt-28 pb-32 relative z-10">
          <div className="max-w-3xl mx-auto">
            <button
              className="tqg-btn-ghost px-5 py-2 rounded-lg text-sm mb-10"
              onClick={close}
            >
              &larr; All Categories
            </button>

            <div className="flex items-center gap-4 mb-3">
              <div className="dua-icon-circle">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--tqg-gold)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d={activeCat.icon} />
                </svg>
              </div>
              <h2 className="tqg-heading text-3xl tqg-gold">
                {activeCat.name}
              </h2>
            </div>
            <p className="text-sm mb-10" style={{ color: 'var(--tqg-text-muted)' }}>
              {activeCat.description}
            </p>

            <div className="flex flex-col gap-8">
              {activeCat.duas.map((dua, i) => (
                <div
                  key={i}
                  className="tqg-card tqg-ornamental dua-animate-in"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  {/* Arabic text */}
                  <p
                    className="tqg-arabic text-2xl md:text-3xl lg:text-4xl mb-6"
                    style={{ color: 'var(--tqg-arabic)', textAlign: 'right', paddingRight: '4px' }}
                  >
                    {dua.arabic}
                  </p>

                  {/* Divider */}
                  <div
                    style={{
                      height: '1px',
                      background: 'linear-gradient(90deg, transparent, rgb(var(--tqg-gold-rgb) / 0.15) 20%, rgb(var(--tqg-gold-rgb) / 0.15) 80%, transparent)',
                      margin: '4px 0 16px',
                    }}
                  />

                  {/* Translation */}
                  <p
                    className="tqg-meaning mb-4"
                    style={{ color: 'var(--tqg-text)' }}
                  >
                    &ldquo;{dua.translation}&rdquo;
                  </p>

                  {/* Reference */}
                  <p className="text-xs" style={{ color: 'var(--tqg-text-muted)' }}>
                    {dua.reference}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </PageLayout>
  );
}
