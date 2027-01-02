// Finds Arabic text that Android cuts off. Run it after changing how the reader lays out Arabic.
// Copy this file to src/app/check.tsx, build, open quranguide://check?v=glyph (also &scale=1.6, or v=plain&by=ayah
// for the Meaning mode), read the "CHECK" line in logcat, then delete the copy. "cut off" must be 0.
// v=icons and v=old are layouts known to fail: they prove the check works.
import Feather from "@expo/vector-icons/Feather";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { arabicNumber, GAP, loadSurah, SURAHS, type Verse } from "@/lib/quran";
import { Arabic, T } from "@/ui/theme";

export default function Check() {
  const p = useLocalSearchParams<{ v: string; scale?: string }>();
  return <Run key={`${p.v}${p.scale}`} v={p.v} scale={Number(p.scale) || 1} />;
}
function Run({ v, scale }: { v: string; scale: number }) {
  const by = useLocalSearchParams<{ by?: string }>().by;
  const N = by ? 80 : 24;
  const blocks = useMemo(() => {
    const out: { key: string; verses: Verse[] }[] = [];
    for (const s of SURAHS) loadSurah(s.number).verses.forEach((x, i, a) => {
      if (by || !i || a[i - 1].page !== x.page) out.push({ key: `${s.number}:${x.n}`, verses: [] });
      out[out.length - 1].verses.push(x);
    });
    return out;
  }, []);
  const only = useLocalSearchParams<{ only?: string }>().only;
  const [at, setAt] = useState(only ? blocks.findIndex((b) => b.key === only) : 0);
  const bad = useRef<string[]>([]);
  const seen = useRef(0);
  useEffect(() => {
    const t = setTimeout(() => {
      if (!only && at + N < blocks.length) setAt(at + N);
      else if (at < blocks.length) setAt(blocks.length);
      else console.log(`CHECK ${v} x${scale} done: ${blocks.length} blocks, measured ${seen.current}, cut off ${bad.current.length}: ${bad.current.slice(0, 9).join("  ")}`);
    }, 700);
    return () => clearTimeout(t);
  }, [at, blocks, v, scale]);
  const size = Math.round(30 * scale);
  const lh = Math.round(size * 2.1);
  return (
    <ScrollView key={at} style={{ paddingTop: 60 }}>
      <T>{v} {at} / {blocks.length}</T>
      {blocks.slice(at, at + N).map((b) => <One key={b.key} b={b} v={v} size={size} lh={lh} done={(ok, why) => { seen.current++; if (!ok) bad.current.push(`${b.key}(${why})`); }} />)}
    </ScrollView>
  );
}
function One({ b, v, size, lh, done }: { b: { key: string; verses: Verse[] }; v: string; size: number; lh: number; done: (ok: boolean, why: string) => void }) {
  const m = useRef<{ h?: number; t?: number; n?: number; log?: string; c?: string; ok?: boolean }>({}).current;
  useEffect(() => () => done(!!m.ok && m.h! >= m.n! * lh - 3, `${m.n} lines, ${m.c} letters, ${Math.round(m.t!)}/${Math.round(m.h!)}, ${m.log}`), []);
  return (
    <View style={{ paddingHorizontal: 20, paddingVertical: 8, direction: "rtl" }}>
      <Arabic size={size} style={{ textAlign: "justify", lineHeight: lh }}
        onLayout={(e) => { m.h = e.nativeEvent.layout.height; m.log = (m.log ?? "") + " h" + Math.round(m.h); }}
        onTextLayout={(e) => { const l = e.nativeEvent.lines; const z = l[l.length - 1]; m.t = z.y + z.height; m.n = l.length; const got = l.map((q) => q.text).join("").replace(/\s/g, "").length; const want = b.verses.map((x) => x.words.map((w) => w[0]).join("") + `﴿${arabicNumber(x.n)}﴾` + (v === "plain" || v === "old" ? "" : "#")).join("").replace(/\s/g, "").length; m.c = `${got}/${want}`; m.ok = got === want; m.log = (m.log ?? "") + " L" + l.length; }}>
        {b.verses.map((x) => (
          <Arabic key={x.n} size={size} style={{ lineHeight: lh }}>
            {x.words.map((w, i) => <Arabic key={i} size={size} onPress={() => {}} style={{ lineHeight: lh }}>{w[0] + GAP}</Arabic>)}
            <Arabic size={Math.round(size * 0.8)} onPress={() => {}} style={{ fontFamily: "Amiri", ...(v !== "old" && { lineHeight: lh }) }}>{`﴿${arabicNumber(x.n)}﴾${GAP}`}</Arabic>
            {v === "icons" && <T onPress={() => {}}><Feather name="bookmark" size={Math.round(size * 0.7)} color="red" />{GAP}</T>}
            {v === "glyph" && <Arabic size={Math.round(size * 0.7)} onPress={() => {}} style={{ fontFamily: "feather", lineHeight: lh }}>{String.fromCodePoint(Feather.glyphMap.bookmark as number) + GAP}</Arabic>}
          </Arabic>
        ))}
      </Arabic>
    </View>
  );
}
