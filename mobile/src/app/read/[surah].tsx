import Feather from "@expo/vector-icons/Feather";
import { SECTIONS, sectionIndex, sectionName, stamp, type Mark } from "@content/reading";
import { router, useLocalSearchParams } from "expo-router";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, useWindowDimensions, View, type ListViewToken } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAudio } from "@/lib/audio";
import { arabicNumber, BISMILLAH, GAP, loadSurah, RECITERS, surahInfo, type Verse } from "@/lib/quran";
import { pressed, useSettings, type ReadMode } from "@/lib/settings";
import { DisplaySheet } from "@/ui/DisplaySheet";
import { Button, IconButton, Sheet } from "@/ui/kit";
import { Arabic, T, useColors } from "@/ui/theme";

type Pick = { ayah: number; word: number };
/** One row of the list: a verse, or in Arabic mode every verse on a page as one block */
type Block = { key: string; verses: Verse[]; endOfPage: number | null };

export default function Reader() {
  const p = useLocalSearchParams<{ surah: string; ayah?: string }>();
  const n = Math.min(114, Math.max(1, Number(p.surah) || 1));
  return <Surah key={`${n}:${p.ayah ?? 1}`} n={n} from={Number(p.ayah) || 1} />;
}

function Surah({ n, from }: { n: number; from: number }) {
  const c = useColors();
  const { top, bottom } = useSafeAreaInsets();
  const { s, set } = useSettings();
  const audio = useAudio();
  const info = surahInfo(n);
  const all = useMemo(() => loadSurah(n).verses, [n]);
  // One section shows at a time: the surah, or the part of it inside one para
  const [sec, setSec] = useState(() => sectionIndex(n, Math.min(from, info.numberOfAyahs)));
  const section = SECTIONS[sec];
  const verses = useMemo(() => all.slice(section.from - 1, section.to), [all, section]);
  const mark = s.marks[n];
  const list = useRef<FlatList<Block>>(null);
  const [pick, setPick] = useState<Pick | null>(null);
  const [display, setDisplay] = useState(false);
  const [at, setAt] = useState(Math.min(from, info.numberOfAyahs));

  const blocks = useMemo<Block[]>(() => {
    const ends = (i: number) => ((all[verses[i].n]?.page ?? surahInfo(n + 1)?.startPage) !== verses[i].page ? verses[i].page : null);
    if (s.mode !== "arabic") return verses.map((v, i) => ({ key: String(v.n), verses: [v], endOfPage: ends(i) }));
    const out: Block[] = [];
    verses.forEach((v, i) => {
      // A marker closes its block, so its date shows right under the ayah
      if (!i || verses[i - 1].page !== v.page || verses[i - 1].n === mark?.ayah) out.push({ key: `a${v.n}`, verses: [], endOfPage: null });
      out[out.length - 1].verses.push(v);
      out[out.length - 1].endOfPage = ends(i);
    });
    return out;
  }, [all, verses, n, s.mode, mark?.ayah]);
  const indexOf = useCallback((ayah: number) => Math.max(0, blocks.findIndex((b) => b.verses[b.verses.length - 1].n >= ayah)), [blocks]);

  // Verses differ in height, so jumping to number 255 lands in the wrong place. The list starts
  // at the wanted verse instead, and earlier verses are added above it when the reader scrolls up.
  const [first, setFirst] = useState(() => ({ mode: s.mode, sec, index: indexOf(from) }));
  if (first.mode !== s.mode || first.sec !== sec) setFirst({ mode: s.mode, sec, index: indexOf(at) });
  const showSection = (i: number) => { setAt(SECTIONS[i].from); setSec(i); };
  const start = first.index;
  const shown = useMemo(() => blocks.slice(start), [blocks, start]);

  const seen = useRef(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const first = (viewableItems[0]?.item as Block | undefined)?.verses[0]?.n;
    if (first) setAt(first);
  }).current;
  // Save the place once scrolling settles, not on every frame
  useEffect(() => {
    const t = setTimeout(() => set({ last: { surah: n, ayah: at } }), 500);
    return () => clearTimeout(t);
  }, [n, at, set]);

  // The only stop button is on this screen, so leaving it stops the recitation
  const { stop } = audio;
  useEffect(() => stop, [stop]);

  const playingAyah = audio.playing?.surah === n ? audio.playing.ayah : null;
  const reciting = playingAyah !== null && !audio.playing?.word;
  useEffect(() => {
    if (reciting && playingAyah) {
      if (playingAyah > section.to) return showSection(sectionIndex(n, playingAyah)); // the recitation moved into the next para
      const index = indexOf(playingAyah) - start;
      if (index >= 0) list.current?.scrollToIndex({ index, viewPosition: 0.1, animated: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- follow the recitation, not list changes
  }, [reciting, playingAyah]);

  const offset = useRef(0);
  const { height } = useWindowDimensions();
  const onWord = useCallback((ayah: number, word: number, y?: number) => {
    setPick({ ayah, word });
    audio.playWord(n, ayah, word);
    // Keep the tapped word above the sheet
    if (y && y > height * 0.5) list.current?.scrollToOffset({ offset: offset.current + y - height * 0.4, animated: true });
  }, [audio, n, height]);
  const onMark = useCallback((ayah: number) => set(pressed(s, n, ayah)), [s.marks, s.pages, n, set]); // eslint-disable-line react-hooks/exhaustive-deps
  const finished = mark?.ayah === section.to;
  const lastAyah = section.to === info.numberOfAyahs;
  const next = SECTIONS[sec + 1];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ paddingTop: top, flexDirection: "row", alignItems: "center", paddingHorizontal: 4, borderBottomWidth: 1, borderColor: c.line, backgroundColor: c.card }}>
        <IconButton name="arrow-left" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
        <View style={{ flex: 1, alignItems: "center", paddingVertical: 8 }}>
          <T v="label">{info.englishName}</T>
          <T v="small" c="muted">Ayah {at} of {info.numberOfAyahs} · Para {section.para}</T>
        </View>
        <IconButton name="sliders" label="Reading settings" onPress={() => setDisplay(true)} />
      </View>

      <FlatList
        key={`${s.mode}:${sec}`}
        ref={list}
        data={shown}
        onStartReached={() => start > 0 && setFirst((f) => ({ ...f, index: Math.max(0, f.index - 10) }))}
        onStartReachedThreshold={0.5}
        maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
        keyExtractor={(b) => b.key}
        onScrollToIndexFailed={({ index, averageItemLength }) => {
          list.current?.scrollToOffset({ offset: index * averageItemLength, animated: false });
          setTimeout(() => list.current?.scrollToIndex({ index, animated: false }), 60);
        }}
        onScroll={(e) => { offset.current = e.nativeEvent.contentOffset.y; }}
        scrollEventThrottle={64}
        initialNumToRender={6}
        windowSize={7}
        onViewableItemsChanged={seen}
        viewabilityConfig={{ itemVisiblePercentThreshold: 20 }}
        contentContainerStyle={{ paddingBottom: bottom + 110 }}
        ListHeaderComponent={start > 0 ? undefined :
          section.from > 1 ? (
            <View style={{ padding: 20 }}>
              <Button quiet icon="arrow-left" title={`Para ${SECTIONS[sec - 1].para}`} onPress={() => showSection(sec - 1)} />
            </View>
          ) : <View style={{ alignItems: "center", paddingTop: 28, paddingBottom: 12 }}>
            <Arabic name size={46}>{info.name}</Arabic>
            <T v="small" c="muted">{info.englishNameTranslation} · {info.revelationType}</T>
            {n !== 1 && n !== 9 && <Arabic size={28} style={{ marginTop: 12 }}>{BISMILLAH}</Arabic>}
          </View>
        }
        renderItem={({ item }) => (
          <BlockView
            block={item}
            mode={s.mode}
            scale={s.textScale}
            active={reciting && item.verses.some((v) => v.n === playingAyah) ? playingAyah : null}
            picked={pick && item.verses.some((v) => v.n === pick.ayah) ? pick : null}
            done={item.endOfPage ? !!s.pages[item.endOfPage] : false}
            onWord={onWord}
            onAyah={(a) => audio.playAyah(n, a)}
            mark={item.verses.some((v) => v.n === mark?.ayah) ? mark : undefined}
            onMark={onMark}
          />
        )}
        ListFooterComponent={
          <View style={{ padding: 20, gap: 12 }}>
            <Button
              quiet
              icon={finished ? "check" : "bookmark"}
              title={finished ? `${lastAyah ? "Completed" : "Read till here"} · ${stamp(mark.at)}` : lastAyah ? "Mark surah completed" : "Read till here"}
              onPress={() => onMark(section.to)}
            />
            {next && <Button title={`Next: ${sectionName(sec + 1, n)}`} onPress={() => (next.surah === n ? showSection(sec + 1) : router.replace(`/read/${next.surah}`))} />}
          </View>
        }
      />

      {reciting && (
        <View style={{ position: "absolute", left: 12, right: 12, bottom: bottom + 12, flexDirection: "row", alignItems: "center", backgroundColor: c.raised, borderRadius: 16, borderWidth: 1, borderColor: c.line, paddingLeft: 16, elevation: 8 }}>
          <View style={{ flex: 1, paddingVertical: 10 }}>
            <T v="label">Ayah {playingAyah}</T>
            <T v="small" c="muted">{audio.failed ? "Can't play. Check your connection." : RECITERS[s.reciter].name}</T>
          </View>
          {audio.loading && !audio.failed ? <ActivityIndicator color={c.gold} style={{ width: 48 }} /> : <IconButton name={audio.paused ? "play" : "pause"} label={audio.paused ? "Play" : "Pause"} color={c.gold} onPress={audio.toggle} />}
          <IconButton name="x" label="Stop" onPress={audio.stop} />
        </View>
      )}

      <WordSheet surah={n} verses={all} pick={pick} onPick={onWord} onClose={() => { setPick(null); audio.stop(); }} />
      <DisplaySheet reader open={display} onClose={() => setDisplay(false)} />
    </View>
  );
}

interface BlockProps {
  block: Block; mode: ReadMode; scale: number; active: number | null; picked: Pick | null; done: boolean;
  mark?: Mark;
  onWord: (ayah: number, word: number, y?: number) => void; onAyah: (ayah: number) => void; onMark: (ayah: number) => void;
}

const BlockView = memo(function BlockView({ block, mode, scale, active, picked, done, mark, onWord, onAyah, onMark }: BlockProps) {
  const c = useColors();
  const size = Math.round(30 * scale);
  const v = block.verses[0];

  return (
    <View>
      {mode === "words" ? (
        <View style={{ paddingHorizontal: 16, paddingVertical: 20, backgroundColor: active ? c.tint : undefined }}>
          <AyahBar v={v} onAyah={onAyah} marked={!!mark} onMark={onMark} />
          <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 }}>
            {v.words.map((w, i) => (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={`${w[2]}, ${w[1]}`}
                onPress={(e) => onWord(v.n, i + 1, e.nativeEvent.pageY)}
                android_ripple={{ color: c.tint }}
                style={{ alignItems: "center", minWidth: 72, maxWidth: "100%", paddingHorizontal: 12, paddingBottom: 10, borderRadius: 12, borderWidth: 1, borderColor: picked?.word === i + 1 ? c.gold : c.line, backgroundColor: c.card }}
              >
                <Arabic size={Math.round(27 * scale)}>{w[0]}</Arabic>
                <T v="small" c="muted">{w[2]}</T>
                <T v="small" style={{ textAlign: "center", maxWidth: 130 }}>{w[1]}</T>
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        <View style={{ paddingHorizontal: 20, paddingVertical: mode === "arabic" ? 8 : 20, backgroundColor: active && mode !== "arabic" ? c.tint : undefined, direction: mode === "arabic" ? "rtl" : "ltr" }}>
          {mode === "translation" && <AyahBar v={v} onAyah={onAyah} marked={!!mark} onMark={onMark} />}
          <Arabic size={size} style={{ textAlign: mode === "arabic" ? "justify" : "right", lineHeight: Math.round(size * 2.1) }}>
            {block.verses.map((x) => (
              <Arabic key={x.n} size={size} style={{ lineHeight: Math.round(size * 2.1), color: active === x.n ? c.gold : c.quran }}>
                {x.words.map((w, i) => (
                  <Arabic
                    key={i}
                    size={size}
                    onPress={(e) => onWord(x.n, i + 1, e.nativeEvent.pageY)}
                    style={{ lineHeight: Math.round(size * 2.1), color: active === x.n ? c.gold : c.quran, backgroundColor: picked?.ayah === x.n && picked.word === i + 1 ? c.tint : undefined }}
                  >
                    {w[0] + GAP}
                  </Arabic>
                ))}
                <Arabic size={Math.round(size * 0.8)} onPress={() => onAyah(x.n)} style={{ fontFamily: "Amiri", lineHeight: Math.round(size * 2.1), color: c.gold }}>{`﴿${arabicNumber(x.n)}﴾${GAP}`}</Arabic>
                {mode === "arabic" && (
                  // Must have the text's own line height: Android sizes the whole block by the smallest one and cuts off the last lines
                  <Arabic
                    size={Math.round(size * 0.7)}
                    onPress={() => onMark(x.n)}
                    accessibilityLabel={`Read till here, ayah ${x.n}`}
                    style={{ fontFamily: "feather", lineHeight: Math.round(size * 2.1), color: mark?.ayah === x.n ? c.gold : c.muted }}
                  >
                    {String.fromCodePoint(Feather.glyphMap.bookmark as number) + GAP}
                  </Arabic>
                )}
              </Arabic>
            ))}
          </Arabic>
          {mode === "translation" && <T v="meaning" c="soft" style={{ marginTop: 12, fontSize: 19 * scale, lineHeight: 28 * scale }}>{v.en}</T>}
        </View>
      )}
      {mark && <Divider text={`Read till here · ${stamp(mark.at)}`} gold />}
      {block.endOfPage ? <Divider text={`Page ${block.endOfPage}${done ? " · Read" : ""}`} gold={done} /> : !mark && <View style={{ height: 1, backgroundColor: c.line, marginHorizontal: 20 }} />}
    </View>
  );
});

function Divider({ text, gold }: { text: string; gold?: boolean }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 40, paddingHorizontal: 20 }}>
      <View style={{ flex: 1, height: 1, backgroundColor: gold ? c.gold : c.line }} />
      <T v="small" c={gold ? "gold" : "muted"}>{text}</T>
      <View style={{ flex: 1, height: 1, backgroundColor: gold ? c.gold : c.line }} />
    </View>
  );
}

function AyahBar({ v, onAyah, marked, onMark }: { v: Verse; onAyah: (a: number) => void; marked: boolean; onMark: (a: number) => void }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4, marginRight: -14 }}>
      <T v="small" c="gold" style={{ fontFamily: "InterMedium", flex: 1 }}>{v.n}</T>
      <IconButton name="bookmark" size={18} label={marked ? `Remove marker from ayah ${v.n}` : `Read till here, ayah ${v.n}`} color={marked ? c.gold : undefined} onPress={() => onMark(v.n)} />
      <IconButton name="play" size={18} label={`Play ayah ${v.n}`} onPress={() => onAyah(v.n)} />
    </View>
  );
}

function WordSheet({ surah, verses, pick, onPick, onClose }: { surah: number; verses: Verse[]; pick: Pick | null; onPick: (a: number, w: number) => void; onClose: () => void }) {
  const c = useColors();
  const audio = useAudio();
  // Keep the last word while the sheet slides away
  const last = useRef(pick);
  if (pick) last.current = pick;
  const p = last.current;
  const v = p && verses[p.ayah - 1];
  const w = v && v.words[p.word - 1];
  return (
    <Sheet open={!!pick} onClose={onClose}>
      {w && (
        <View style={{ alignItems: "center" }}>
          <T v="small" c="muted">{surah}:{p.ayah} · word {p.word} of {v.words.length}</T>
          <Arabic size={52} style={{ textAlign: "center" }}>{w[0]}</Arabic>
          <T v="body" c="muted">{w[2]}</T>
          <T v="heading" style={{ textAlign: "center", marginTop: 4, marginBottom: 20 }}>{w[1]}</T>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <IconButton name="chevron-left" label="Next word" color={p.word < v.words.length ? c.soft : c.line} onPress={() => p.word < v.words.length && onPick(p.ayah, p.word + 1)} />
            <Button title="Listen" icon="volume-2" onPress={() => onPick(p.ayah, p.word)} />
            <IconButton name="chevron-right" label="Previous word" color={p.word > 1 ? c.soft : c.line} onPress={() => p.word > 1 && onPick(p.ayah, p.word - 1)} />
          </View>
          {audio.failed && <T v="small" c="muted" style={{ marginTop: 12 }}>Can't play. Check your connection.</T>}
        </View>
      )}
    </Sheet>
  );
}
