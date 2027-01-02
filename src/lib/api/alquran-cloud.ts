const BASE = "https://api.alquran.cloud/v1";

export async function fetchTranslation(
  surah: number,
  edition: string
): Promise<{ key: string; text: string }[]> {
  const res = await fetch(`${BASE}/surah/${surah}/${edition}`);
  const json = await res.json();
  if (json.code === 200) {
    return json.data.ayahs.map(
      (a: { numberInSurah: number; text: string }) => ({
        key: `${surah}:${a.numberInSurah}`,
        text: a.text,
      })
    );
  }
  throw new Error(`Failed to fetch translation of surah ${surah}`);
}
