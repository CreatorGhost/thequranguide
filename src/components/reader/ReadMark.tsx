import { stamp, type Mark } from "@/data/reading";

interface ReadMarkProps {
  ayah: number;
  mark?: Mark;
  onMark: (ayah: number) => void;
  /** Inside the flowing Arabic text: an icon, with the date on its own line once pressed */
  inline?: boolean;
}

export function ReadMark({ ayah, mark, onMark, inline }: ReadMarkProps) {
  const on = mark?.ayah === ayah;
  return (
    <>
      <button
        className={`${inline ? "vd-mark-icon" : "vd-play-btn vd-mark-btn"} ${on ? "on" : ""}`}
        aria-pressed={on}
        aria-label={inline ? `Read till here, ayah ${ayah}` : undefined}
        title={on ? "Remove this marker" : "Save the date and time you read till here"}
        onClick={() => onMark(ayah)}
      >
        <svg width={inline ? 18 : 14} height={inline ? 18 : 14} viewBox="0 0 24 24" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
        </svg>
        {!inline && <span>Read till here{on && ` · ${stamp(mark.at)}`}</span>}
      </button>
      {inline && on && <span className="vd-mark-line">Read till here · {stamp(mark.at)}</span>}
    </>
  );
}
