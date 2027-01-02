import { PageLayout } from "@/components/layout/PageLayout";
import Link from "next/link";
import { ContinueCard } from "@/components/reader/ContinueCard";
import { SURAHS } from "@/data/surahs";
import { BISMILLAH } from "@/lib/utils";
import { getCuratedSurahNumbers } from "@/data/surah-insights";

// Surahs people most often come looking for
const POPULAR = [1, 18, 36, 55, 56, 67, 93, 112];

const FEATURES = [
  { href: "/read", title: "Read and listen", text: "The whole Quran in clear Indo-Pak script. Mark where you stopped, with the date and time. Tap a word for its meaning and sound, or play whole ayahs with one of three reciters." },
  { href: "/insights", title: "Surah insights", text: "The story and message of a surah in plain words. In-depth guides for a growing set, tafsir excerpts for the rest." },
  { href: "/learn", title: "Learn Arabic", text: "Vocabulary flashcards, word roots and simple grammar, taken from the Quran." },
  { href: "/khatmah", title: "Track your khatmah", text: "Daily goals, streaks and a 30-day Ramadan plan. Your progress stays on your device." },
  { href: "/dua", title: "Quranic duas", text: "Supplications from the Quran, grouped by what you need: patience, forgiveness, family and more." },
  { href: "/quiz", title: "Test yourself", text: "A short quiz on verses, words and surahs." },
];

export default function Home() {
  const byNumber = (n: number) => SURAHS.find((s) => s.number === n)!;

  return (
    <PageLayout currentPath="/" footerVariant="full">
      <style>{`
        .home-surah {
          display: flex; align-items: center; justify-content: space-between; gap: 12px;
          padding: 16px 20px; border-radius: 12px;
          background: var(--tqg-surface); border: 1px solid var(--tqg-border-subtle);
          transition: border-color 0.2s, background 0.2s;
        }
        .home-surah:hover { border-color: var(--tqg-gold); background: var(--tqg-surface-2); }
        .home-feature { display: block; padding: 24px 0; border-top: 1px solid var(--tqg-border); }
        .home-feature:hover h3 { color: var(--tqg-gold-light); }
        .home-feature h3 { transition: color 0.2s; }
      `}</style>

      {/* Hero */}
      <section className="px-6 pt-32 md:pt-40 pb-16 text-center relative z-10">
        <p className="tqg-arabic text-3xl md:text-4xl mb-8" lang="ar">{BISMILLAH}</p>
        <h1 className="tqg-heading text-6xl md:text-8xl leading-none mb-8">
          The Quran <br className="sm:hidden" />
          <span className="tqg-gold">Guide</span>
        </h1>
        <p className="text-base md:text-xl max-w-xl mx-auto mb-10" style={{ color: "var(--tqg-text-soft)", lineHeight: 1.6 }}>
          Read the Quran in clear Arabic, hear every word, and understand what each surah is saying.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/read" className="tqg-btn-filled px-8 py-3">Open the Quran</Link>
          <Link href="/insights" className="tqg-btn-ghost px-8 py-3">Explore insights</Link>
        </div>
        <div className="mt-8"><ContinueCard /></div>
      </section>

      {/* Straight into a surah */}
      <section className="px-6 py-12 relative z-10">
        <div className="max-w-5xl mx-auto">
          <h2 className="tqg-heading text-3xl mb-6">Start with a surah</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {POPULAR.map(byNumber).map((s) => (
              <Link key={s.number} href={`/read?surah=${s.number}`} className="home-surah">
                <span>
                  <span className="block" style={{ fontWeight: 500 }}>{s.englishName}</span>
                  <span className="block text-xs" style={{ color: "var(--tqg-text-muted)" }}>{s.englishNameTranslation}</span>
                </span>
                <span className="tqg-arabic text-xl" style={{ lineHeight: 1.6 }}>{s.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Verse */}
      <section className="px-6 py-20 md:py-28 text-center relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Indo-Pak text of part of 65:3, from quran.com */}
          <p className="tqg-arabic text-4xl md:text-6xl mb-8" lang="ar">وَمَنۡ يَّتَوَكَّلۡ عَلَى اللّٰهِ فَهُوَ حَسۡبُهٗ</p>
          <p className="tqg-meaning mb-3" style={{ fontSize: "1.5rem" }}>
            &ldquo;And whoever relies upon Allah, then He is sufficient for him.&rdquo;
          </p>
          <p className="text-sm" style={{ color: "var(--tqg-text-muted)" }}>Surah At-Talaq, 65:3</p>
        </div>
      </section>

      {/* In-depth insights */}
      <section className="px-6 py-12 relative z-10">
        <div className="max-w-5xl mx-auto">
          <h2 className="tqg-heading text-3xl mb-2">Understand a surah in depth</h2>
          <p className="text-base mb-6 max-w-2xl" style={{ color: "var(--tqg-text-soft)" }}>
            When it was revealed, who it speaks to, and what it asks of you, written so anyone can follow.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {getCuratedSurahNumbers().map(byNumber).map((s) => (
              <Link key={s.number} href={`/insights/${s.number}`} className="tqg-card p-6 text-center">
                <span className="tqg-arabic text-4xl block mb-3">{s.name}</span>
                <span className="tqg-heading text-2xl block">{s.englishName}</span>
                <span className="text-sm" style={{ color: "var(--tqg-text-muted)" }}>{s.englishNameTranslation}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* What's here */}
      <section id="features" className="px-6 pt-16 pb-28 relative z-10">
        <div className="max-w-5xl mx-auto">
          <h2 className="tqg-heading text-3xl mb-6">Everything in one place</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-14">
            {FEATURES.map((f) => (
              <Link key={f.href} href={f.href} className="home-feature">
                <h3 className="tqg-heading text-2xl mb-1">{f.title}</h3>
                <p className="text-sm" style={{ color: "var(--tqg-text-soft)" }}>{f.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
