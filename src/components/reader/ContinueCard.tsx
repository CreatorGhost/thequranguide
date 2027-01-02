"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { lastMark, stamp } from "@/data/reading";
import { SURAHS } from "@/data/surahs";
import { loadMarks } from "@/lib/khatmah";

/** The latest "Read till here" marker. Nothing until there is one. */
export function ContinueCard() {
  const [last, setLast] = useState<ReturnType<typeof lastMark>>(null);
  useEffect(() => setLast(lastMark(loadMarks())), []);
  if (!last) return null;
  const { surah, mark } = last;
  return (
    <Link
      href={`/read?surah=${surah}&ayah=${mark.ayah}`}
      className="mx-auto max-w-xl flex items-center justify-between gap-4 text-left"
      style={{ padding: "16px 20px", borderRadius: 12, background: "var(--tqg-surface)", border: "1px solid var(--tqg-border)" }}
    >
      <span>
        <span className="block" style={{ fontWeight: 500 }}>Read till {SURAHS[surah - 1].englishName} {surah}:{mark.ayah}</span>
        <span className="block text-sm" style={{ color: "var(--tqg-text-muted)" }}>{stamp(mark.at)}</span>
      </span>
      <span className="tqg-gold" style={{ fontWeight: 500, whiteSpace: "nowrap" }}>Continue &rarr;</span>
    </Link>
  );
}
