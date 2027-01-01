import { Text, type TextProps, type TextStyle } from "react-native";
import { useSettings, type ThemeName } from "@/lib/settings";

// Same colours as the website's src/styles/theme.css
const COLORS = {
  dark: { bg: "#16130E", card: "#1F1B14", raised: "#29241B", text: "#F2EDE2", soft: "#D6CFC0", muted: "#AFA592", gold: "#E0C068", onGold: "#17130C", quran: "#F3E3AC", line: "rgba(255,255,255,0.09)", tint: "rgba(224,192,104,0.14)" },
  light: { bg: "#F5F2EB", card: "#FDFCF9", raised: "#ECE7DB", text: "#1E1810", soft: "#3B3226", muted: "#625640", gold: "#7A5C10", onGold: "#FFFFFF", quran: "#1E1810", line: "rgba(30,24,16,0.10)", tint: "rgba(122,92,16,0.12)" },
  sepia: { bg: "#EDE4CF", card: "#F7F0E0", raised: "#E3D8BE", text: "#2A2010", soft: "#3A2F1E", muted: "#5E4F31", gold: "#6E520C", onGold: "#FFFFFF", quran: "#2A2010", line: "rgba(42,32,16,0.12)", tint: "rgba(110,82,12,0.14)" },
} satisfies Record<ThemeName, Record<string, string>>;

export const useColors = () => COLORS[useSettings().s.theme];
export const themeSwatch = (t: ThemeName) => COLORS[t];

/** Font roles, as on the website: quran for all Arabic, heading for titles and verse meanings, ui for the rest */
export const FONT = { quran: "Quran", heading: "Garamond", ui: "Inter", uiMedium: "InterMedium" } as const;

const VARIANTS = {
  title: { fontFamily: FONT.heading, fontSize: 34, lineHeight: 46 },
  heading: { fontFamily: FONT.heading, fontSize: 24, lineHeight: 32 },
  meaning: { fontFamily: FONT.heading, fontSize: 19, lineHeight: 28 },
  body: { fontFamily: FONT.ui, fontSize: 16, lineHeight: 25 },
  label: { fontFamily: FONT.uiMedium, fontSize: 16, lineHeight: 22 },
  small: { fontFamily: FONT.ui, fontSize: 14, lineHeight: 20 },
} satisfies Record<string, TextStyle>;

export function T({ v = "body", c = "text", style, ...rest }: TextProps & { v?: keyof typeof VARIANTS; c?: keyof (typeof COLORS)["dark"] }) {
  const colors = useColors();
  return <Text {...rest} style={[VARIANTS[v], { color: colors[c] }, style]} />;
}

/** Arabic. Vowel marks need a tall line; names have none and can sit closer. */
export function Arabic({ size = 28, name, style, ...rest }: TextProps & { size?: number; name?: boolean }) {
  const colors = useColors();
  return (
    <Text
      {...rest}
      style={[{ fontFamily: FONT.quran, fontSize: size, lineHeight: Math.round(size * (name ? 1.45 : 2)), color: colors.quran, writingDirection: "rtl" }, style]}
    />
  );
}
