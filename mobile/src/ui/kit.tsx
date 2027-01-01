import Feather from "@expo/vector-icons/Feather";
import type { ComponentProps, ReactNode } from "react";
import { Modal, Pressable, ScrollView, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { surahInfo } from "@/lib/quran";
import { Arabic, T, useColors } from "./theme";

export type IconName = ComponentProps<typeof Feather>["name"];

export function IconButton({ name, label, onPress, color, size = 22 }: { name: IconName; label: string; onPress: () => void; color?: string; size?: number }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      android_ripple={{ color: c.tint, borderless: true, radius: 24 }}
      style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }}
    >
      <Feather name={name} size={size} color={color ?? c.soft} />
    </Pressable>
  );
}

export function Button({ title, icon, onPress, quiet }: { title: string; icon?: IconName; onPress: () => void; quiet?: boolean }) {
  const c = useColors();
  return (
    <View style={{ borderRadius: 12, overflow: "hidden", backgroundColor: quiet ? c.raised : c.gold }}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        android_ripple={{ color: "rgba(0,0,0,0.12)" }}
        style={{ minHeight: 48, paddingHorizontal: 20, flexDirection: "row", gap: 10, alignItems: "center", justifyContent: "center" }}
      >
        {icon && <Feather name={icon} size={18} color={quiet ? c.text : c.onGold} />}
        <T v="label" c={quiet ? "text" : "onGold"}>{title}</T>
      </Pressable>
    </View>
  );
}

/** Tab screen: large title, content below it */
export function Screen({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  const c = useColors();
  const { top } = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ paddingTop: top + 12, paddingHorizontal: 20, paddingBottom: 32 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 48, marginBottom: 16 }}>
        <T v="title" accessibilityRole="header">{title}</T>
        {right}
      </View>
      {children}
    </ScrollView>
  );
}

export function Card({ onPress, style, children }: { onPress?: () => void; style?: ViewStyle; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ borderRadius: 16, overflow: "hidden", backgroundColor: c.card, borderWidth: 1, borderColor: c.line }}>
      <Pressable disabled={!onPress} onPress={onPress} accessibilityRole={onPress ? "button" : undefined} android_ripple={{ color: c.tint }} style={[{ padding: 20 }, style]}>
        {children}
      </Pressable>
    </View>
  );
}

export function SurahRow({ n, note, highlight, onPress }: { n: number; note?: string; highlight?: boolean; onPress: () => void }) {
  const c = useColors();
  const s = surahInfo(n);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${n}. ${s.englishName}, ${s.englishNameTranslation}, ${note ?? `${s.numberOfAyahs} ayahs`}`}
      onPress={onPress}
      android_ripple={{ color: c.tint }}
      style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 20, minHeight: 76, borderBottomWidth: 1, borderColor: c.line }}
    >
      <T v="label" c="gold" style={{ width: 32, textAlign: "center", fontVariant: ["tabular-nums"] }}>{n}</T>
      <View style={{ flex: 1 }}>
        <T v="label">{s.englishName}</T>
        <T v="small" c={highlight ? "gold" : "muted"}>{note ?? `${s.englishNameTranslation} · ${s.numberOfAyahs} ayahs`}</T>
      </View>
      <Arabic name size={24}>{s.name}</Arabic>
    </Pressable>
  );
}

export function Segments<K extends string>({ value, options, onChange }: { value: K; options: readonly (readonly [K, string])[]; onChange: (k: K) => void }) {
  const c = useColors();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: "row", backgroundColor: c.raised, borderRadius: 12, padding: 4 }}>
      {options.map(([k, label]) => (
        <Pressable
          key={k}
          accessibilityRole="tab"
          accessibilityState={{ selected: k === value }}
          onPress={() => onChange(k)}
          style={{ flex: 1, minHeight: 44, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: k === value ? c.gold : "transparent" }}
        >
          <T v="small" c={k === value ? "onGold" : "soft"} style={{ fontFamily: "InterMedium" }}>{label}</T>
        </Pressable>
      ))}
    </View>
  );
}

export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const c = useColors();
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <Pressable accessibilityLabel="Close" onPress={onClose} style={{ flex: 1 }} />
      <View style={{ backgroundColor: c.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderBottomWidth: 0, borderColor: c.line, paddingHorizontal: 24, paddingTop: 10, paddingBottom: bottom + 24, elevation: 24 }}>
        <View style={{ alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: c.muted, opacity: 0.5, marginBottom: 12 }} />
        {children}
      </View>
    </Modal>
  );
}

export function Progress({ value }: { value: number }) {
  const c = useColors();
  return (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: c.raised, overflow: "hidden" }}>
      <View style={{ width: `${Math.min(100, Math.max(0, value * 100))}%`, height: 6, borderRadius: 3, backgroundColor: c.gold }} />
    </View>
  );
}
