"use client";

import { useState, useRef, useEffect } from "react";
import type { JuzInfo, SurahInfo } from "@/types/quran";

interface JuzDropdownProps {
  juzData: JuzInfo[];
  surahs: SurahInfo[];
  currentJuz: number;
  onNavigate: (to: { surah: number; ayah: number }) => void;
}

export function JuzDropdown({ juzData, surahs, currentJuz, onNavigate }: JuzDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const getSurahName = (num: number) => surahs.find((s) => s.number === num)?.englishName || `Surah ${num}`;

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          cursor: "pointer",
          background: "none",
          border: "none",
          color: "var(--text-muted)",
          padding: "2px 6px",
          fontSize: "14px",
          fontFamily: "var(--font-ui)",
          transition: "color 0.15s",
          display: "flex",
          alignItems: "center",
          gap: "3px",
        }}
        onMouseEnter={(e) => { e.currentTarget.style.color = "var(--accent)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-muted)"; }}
      >
        Para {currentJuz} <span style={{ fontSize: "14px", marginTop: "1px" }}>&#9662;</span>
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            right: 0,
            width: "260px",
            maxHeight: "400px",
            overflowY: "auto",
            background: "var(--page-bg)",
            border: "1px solid var(--border-medium)",
            borderRadius: "12px",
            boxShadow: "0 12px 40px rgba(0,0,0,0.4)",
            zIndex: 60,
            padding: "4px 0",
          }}
        >
          {juzData.map((j) => {
            const isCurrent = j.number === currentJuz;
            return (
              <button
                key={j.number}
                onClick={() => { onNavigate({ surah: j.startSurah, ayah: j.startAyah }); setOpen(false); }}
                className="w-full text-left"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 16px",
                  background: isCurrent ? "var(--surface-hover)" : "transparent",
                  cursor: "pointer",
                  border: "none",
                  width: "100%",
                  fontFamily: "var(--font-ui)",
                  transition: "background 0.15s",
                }}
              >
                <span style={{ fontSize: "14px", color: isCurrent ? "var(--accent)" : "var(--text)", fontWeight: isCurrent ? 600 : 400 }}>
                  Para {j.number}
                </span>
                <span style={{ fontSize: "14px", color: "var(--text-muted)" }}>
                  {getSurahName(j.startSurah)} {j.startSurah}:{j.startAyah}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
