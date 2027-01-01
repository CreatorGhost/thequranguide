"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

interface QuizQuestion {
  type: "arabic-to-english" | "english-to-arabic" | "surah-match" | "fill-blank";
  question: string;
  questionArabic?: string;
  options: string[];
  correctIndex: number;
  reference: string;
}

const QUIZ_BANK: QuizQuestion[] = [
  {
    type: "arabic-to-english",
    question: "What does this ayah mean?",
    questionArabic: "\u0628\u0650\u0633\u0652\u0645\u0650 \u0671\u0644\u0644\u0651\u064E\u0647\u0650 \u0671\u0644\u0631\u0651\u064E\u062D\u0652\u0645\u064E\u0640\u0670\u0646\u0650 \u0671\u0644\u0631\u0651\u064E\u062D\u0650\u064A\u0645\u0650",
    options: [
      "In the name of Allah, the Most Gracious, the Most Merciful",
      "All praise is due to Allah, Lord of the worlds",
      "Say: He is Allah, the One",
      "Guide us to the straight path",
    ],
    correctIndex: 0,
    reference: "1:1",
  },
  {
    type: "arabic-to-english",
    question: "What does this ayah mean?",
    questionArabic: "\u0627\u0644\u0652\u062D\u064E\u0645\u0652\u062F\u064F \u0644\u0650\u0644\u0651\u064E\u0647\u0650 \u0631\u064E\u0628\u0651\u0650 \u0627\u0644\u0652\u0639\u064E\u0627\u0644\u064E\u0645\u0650\u064A\u0646\u064E",
    options: [
      "The Most Gracious, the Most Merciful",
      "All praise is due to Allah, Lord of the worlds",
      "Master of the Day of Judgment",
      "It is You we worship and You we ask for help",
    ],
    correctIndex: 1,
    reference: "1:2",
  },
  {
    type: "surah-match",
    question: "Which surah is known as 'The Opening'?",
    options: ["Al-Baqarah", "Al-Fatihah", "Al-Ikhlas", "An-Nas"],
    correctIndex: 1,
    reference: "Surah 1",
  },
  {
    type: "surah-match",
    question: "Which surah declares the oneness of Allah?",
    options: ["Al-Falaq", "An-Nas", "Al-Ikhlas", "Al-Kawthar"],
    correctIndex: 2,
    reference: "Surah 112",
  },
  {
    type: "english-to-arabic",
    question: "Which is the Arabic for 'Say: He is Allah, the One'?",
    options: [
      "\u0642\u064F\u0644\u0652 \u0647\u064F\u0648\u064E \u0671\u0644\u0644\u0651\u064E\u0647\u064F \u0623\u064E\u062D\u064E\u062F\u064C",
      "\u0627\u0644\u0652\u062D\u064E\u0645\u0652\u062F\u064F \u0644\u0650\u0644\u0651\u064E\u0647\u0650 \u0631\u064E\u0628\u0651\u0650 \u0627\u0644\u0652\u0639\u064E\u0627\u0644\u064E\u0645\u0650\u064A\u0646\u064E",
      "\u0625\u0650\u064A\u0651\u064E\u0627\u0643\u064E \u0646\u064E\u0639\u0652\u0628\u064F\u062F\u064F",
      "\u0628\u0650\u0633\u0652\u0645\u0650 \u0671\u0644\u0644\u0651\u064E\u0647\u0650",
    ],
    correctIndex: 0,
    reference: "112:1",
  },
  {
    type: "fill-blank",
    question: "Ayat al-Kursi (2:255) begins with: 'Allah — there is no deity except ___'",
    options: ["Him", "Allah", "the One", "the Most High"],
    correctIndex: 0,
    reference: "2:255",
  },
  {
    type: "surah-match",
    question: "How many surahs are in the Quran?",
    options: ["100", "114", "120", "110"],
    correctIndex: 1,
    reference: "The Holy Quran",
  },
  {
    type: "surah-match",
    question: "Which surah is the longest in the Quran?",
    options: ["Al-Fatihah", "An-Nisa", "Al-Baqarah", "Aal-E-Imran"],
    correctIndex: 2,
    reference: "Surah 2 (286 ayahs)",
  },
  {
    type: "arabic-to-english",
    question: "What does this mean?",
    questionArabic: "\u0625\u0650\u064A\u0651\u064E\u0627\u0643\u064E \u0646\u064E\u0639\u0652\u0628\u064F\u062F\u064F \u0648\u064E\u0625\u0650\u064A\u0651\u064E\u0627\u0643\u064E \u0646\u064E\u0633\u0652\u062A\u064E\u0639\u0650\u064A\u0646\u064F",
    options: [
      "Guide us to the straight path",
      "It is You we worship and You we ask for help",
      "Master of the Day of Judgment",
      "In the name of Allah",
    ],
    correctIndex: 1,
    reference: "1:5",
  },
  {
    type: "surah-match",
    question: "Surah Ar-Rahman is known for repeating which phrase?",
    options: [
      "SubhanAllah",
      "Alhamdulillah",
      "Which of the favors of your Lord will you deny?",
      "In the name of Allah",
    ],
    correctIndex: 2,
    reference: "Surah 55",
  },
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function QuizPage() {
  // Shuffle after mount: a random order during render doesn't match the server's HTML
  const [questions, setQuestions] = useState(() => QUIZ_BANK.slice(0, 8));
  useEffect(() => setQuestions(shuffle(QUIZ_BANK).slice(0, 8)), []);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = questions[currentIdx];

  const handleSelect = useCallback((idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === q.correctIndex) setScore((s) => s + 1);
  }, [selected, q]);

  const handleNext = useCallback(() => {
    if (currentIdx + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setSelected(null);
    }
  }, [currentIdx, questions.length]);

  const restart = useCallback(() => {
    setQuestions(shuffle(QUIZ_BANK).slice(0, 8));
    setCurrentIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  }, []);

  return (
    <>
      <style>{`
        .quiz-option {
          padding: 14px 20px; border-radius: 12px; cursor: pointer; transition: all 0.2s;
          border: 1px solid rgb(var(--tqg-gold-rgb) / 0.12); background: rgb(var(--tqg-gold-rgb) / 0.03);
          font-family: var(--font-ui); font-size: 18px; color: var(--tqg-text);
          text-align: left; width: 100%; display: block;
        }
        .quiz-option:hover { border-color: rgb(var(--tqg-gold-rgb) / 0.30); background: rgb(var(--tqg-gold-rgb) / 0.06); }
        .quiz-option.correct { border-color: var(--tqg-green); background: rgba(74,222,128,0.08); color: var(--tqg-green); }
        .quiz-option.wrong { border-color: var(--tqg-red); background: rgba(248,113,113,0.08); color: var(--tqg-red); }
        .quiz-option.dimmed { opacity: 0.5; }
      `}</style>

      <div className="tqg-page" style={{ color: 'var(--tqg-text)' }}>
        <div className="tqg-glow" />
        <Navbar currentPath="/quiz" />

        <div className="max-w-2xl mx-auto px-6" style={{ paddingTop: "96px", paddingBottom: "48px" }}>
          {finished ? (
            <div style={{ textAlign: "center" }}>
              <h1 className="tqg-heading text-4xl md:text-5xl" style={{ color: "var(--tqg-gold-light)", marginBottom: "8px" }}>
                {score}/{questions.length}
              </h1>
              <p style={{ color: "var(--tqg-text-muted)", fontSize: "16px", marginBottom: "32px" }}>
                {score === questions.length ? "MashAllah! Perfect score!" :
                 score >= questions.length * 0.7 ? "Great job! Keep learning!" :
                 "Good effort! Review and try again."}
              </p>
              <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                <button onClick={restart} className="tqg-btn-filled" style={{
                  padding: "12px 32px", borderRadius: "10px", fontSize: "16px",
                }}>
                  Try Again
                </button>
                <Link href="/learn" className="tqg-btn-ghost" style={{
                  padding: "12px 32px", borderRadius: "10px", fontSize: "16px",
                }}>
                  Study More
                </Link>
                <Link href="/read" className="tqg-btn-ghost" style={{
                  padding: "12px 32px", borderRadius: "10px", fontSize: "16px",
                }}>
                  Open Reader
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Progress bar */}
              <div style={{ marginBottom: "32px" }}>
                <div className="flex items-center justify-between" style={{ marginBottom: "8px" }}>
                  <span style={{ fontSize: "14px", color: "var(--tqg-text-muted)" }}>
                    Question {currentIdx + 1} of {questions.length}
                  </span>
                  <span style={{ fontSize: "14px", color: "var(--tqg-gold-light)" }}>
                    Score: {score}
                  </span>
                </div>
                <div style={{ height: "3px", background: "rgb(var(--tqg-gold-rgb) / 0.10)", borderRadius: "2px" }}>
                  <div style={{
                    height: "100%", borderRadius: "2px",
                    background: "linear-gradient(90deg, var(--tqg-gold-light), var(--tqg-gold))",
                    width: `${((currentIdx + 1) / questions.length) * 100}%`,
                    transition: "width 0.3s ease",
                  }} />
                </div>
              </div>

              {/* Question */}
              <div style={{ marginBottom: "32px" }}>
                <span style={{
                  display: "inline-block", padding: "2px 10px", borderRadius: "12px",
                  background: "rgb(var(--tqg-gold-rgb) / 0.06)", border: "1px solid rgb(var(--tqg-gold-rgb) / 0.12)",
                  fontSize: "14px", color: "var(--tqg-text-muted)", marginBottom: "16px",
                  textTransform: "capitalize",
                }}>
                  {q.type.replace(/-/g, " ")}
                </span>

                <h2 className="tqg-heading text-3xl" style={{ color: "var(--tqg-arabic)", marginBottom: "12px", }}>
                  {q.question}
                </h2>

                {q.questionArabic && (
                  <p className="tqg-arabic" style={{
                    fontSize: "36px", color: "var(--tqg-gold-light)",
                    textAlign: "center", lineHeight: 2.2, marginBottom: "8px",
                    padding: "16px", background: "rgb(var(--tqg-gold-rgb) / 0.03)",
                    borderRadius: "12px", border: "1px solid rgb(var(--tqg-gold-rgb) / 0.08)",
                  }}>
                    {q.questionArabic}
                  </p>
                )}

                <p style={{ fontSize: "14px", color: "var(--tqg-text-muted)" }}>Ref: {q.reference}</p>
              </div>

              {/* Options */}
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "24px" }}>
                {q.options.map((opt, i) => {
                  let cls = "quiz-option";
                  if (selected !== null) {
                    if (i === q.correctIndex) cls += " correct";
                    else if (i === selected) cls += " wrong";
                    else cls += " dimmed";
                  }
                  return (
                    <button key={i} className={cls} onClick={() => handleSelect(i)}
                      style={opt.match(/[\u0600-\u06FF]/) ? { fontFamily: "var(--font-quran)", fontSize: "24px", direction: "rtl", textAlign: "right", lineHeight: 1.8 } : {}}>
                      <span style={{ marginRight: "10px", color: "var(--tqg-text-muted)", fontSize: "14px" }}>{String.fromCharCode(65 + i)}.</span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {/* Next button */}
              {selected !== null && (
                <button onClick={handleNext} className="tqg-btn-filled" style={{
                  padding: "12px 32px", borderRadius: "10px",
                  fontSize: "16px", width: "100%",
                }}>
                  {currentIdx + 1 >= questions.length ? "See Results" : "Next Question"}
                </button>
              )}
            </>
          )}
        </div>

        <Footer variant="minimal" />
      </div>
    </>
  );
}
