import { Pressable, View } from "react-native";
import { RECITERS, type Reciter } from "@/lib/quran";
import { useSettings, type ReadMode, type ThemeName } from "@/lib/settings";
import { IconButton, Segments, Sheet } from "./kit";
import { Arabic, T, themeSwatch, useColors } from "./theme";

const MODES: [ReadMode, string][] = [["arabic", "Arabic"], ["translation", "Meaning"], ["words", "Word by word"]];
const THEMES: [ThemeName, string][] = [["dark", "Dark"], ["light", "Light"], ["sepia", "Sepia"]];

export function DisplaySheet({ open, onClose, reader }: { open: boolean; onClose: () => void; reader?: boolean }) {
  const { s, set } = useSettings();
  const c = useColors();
  const scale = (d: number) => set({ textScale: Math.min(1.6, Math.max(0.8, Math.round((s.textScale + d) * 10) / 10)) });

  return (
    <Sheet open={open} onClose={onClose}>
      <View style={{ gap: 20 }}>
        {reader && <Segments value={s.mode} onChange={(mode) => set({ mode })} options={MODES} />}

        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <T v="label" style={{ flex: 1 }}>Text size</T>
          <IconButton name="minus" label="Smaller text" onPress={() => scale(-0.1)} />
          <T v="small" c="soft" style={{ width: 48, textAlign: "center" }}>{Math.round(s.textScale * 100)}%</T>
          <IconButton name="plus" label="Larger text" onPress={() => scale(0.1)} />
        </View>

        <View style={{ flexDirection: "row", gap: 12 }}>
          {THEMES.map(([k, label]) => {
            const t = themeSwatch(k);
            return (
              <Pressable
                key={k}
                accessibilityRole="radio"
                accessibilityLabel={`${label} theme`}
                accessibilityState={{ checked: s.theme === k }}
                onPress={() => set({ theme: k })}
                style={{ flex: 1, alignItems: "center", backgroundColor: t.bg, borderRadius: 12, paddingVertical: 10, borderWidth: 2, borderColor: s.theme === k ? c.gold : c.line }}
              >
                <Arabic size={22} style={{ color: t.quran }}>نُوۡرٌ</Arabic>
                <T v="small" style={{ color: t.soft }}>{label}</T>
              </Pressable>
            );
          })}
        </View>

        <View>
          <T v="label" style={{ marginBottom: 4 }}>Reciter</T>
          {(Object.keys(RECITERS) as Reciter[]).map((k) => (
            <Pressable key={k} accessibilityRole="radio" accessibilityState={{ checked: s.reciter === k }} onPress={() => set({ reciter: k })} style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48 }}>
              <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: s.reciter === k ? c.gold : c.muted, alignItems: "center", justifyContent: "center" }}>
                {s.reciter === k && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.gold }} />}
              </View>
              <T>{RECITERS[k].name}</T>
            </Pressable>
          ))}
        </View>
      </View>
    </Sheet>
  );
}
