import { useState } from "react";
import { wouldYouRatherQuestions } from "../data/wouldYouRather";
import { shuffle } from "./gameUtils";
import GameHeader, { type ThemeMode } from "../components/GameHeader";
import { playGameSound } from "./gameSounds";

interface WouldYouRatherGameProps {
  onBack: () => void;
  theme: ThemeMode;
  muted: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
}

export default function WouldYouRatherGame({ onBack, theme, muted, onToggleTheme, onToggleMute }: WouldYouRatherGameProps) {
  const [questions, setQuestions] = useState(() => shuffle(wouldYouRatherQuestions));
  const [questionIndex, setQuestionIndex] = useState(0);
  const [vote, setVote] = useState<number | null>(null);
  const [firstPercent, setFirstPercent] = useState(() => 35 + Math.floor(Math.random() * 31));
  const current = questions[questionIndex];

  const nextQuestion = () => {
    playGameSound(muted);
    if (questionIndex + 1 >= questions.length) {
      setQuestions(shuffle(wouldYouRatherQuestions));
      setQuestionIndex(0);
    } else {
      setQuestionIndex((index) => index + 1);
    }
    setVote(null);
    setFirstPercent(35 + Math.floor(Math.random() * 31));
  };

  return (
    <main className="game-page" dir="rtl">
      <GameHeader
        title="لو خيروك؟"
        icon="choice"
        rules="اقرؤوا الخيارين بصوت عالٍ، ثم يختار كل شخص ما يفضله. شاركوا النتيجة وناقشوا أسباب اختياراتكم. اضغطوا السؤال التالي لمواصلة اللعب."
        onBack={onBack}
        theme={theme}
        muted={muted}
        onToggleTheme={onToggleTheme}
        onToggleMute={onToggleMute}
      />

      <div className="game-content choice-theme">
        <div className="game-heading">
          <span className="eyebrow">لعبة جماعية · اختاروا وكشفوا أسراركم</span>
          <h1>لو خيروك؟</h1>
          <p>كل واحد يختار، وبعدها ناقشوا اختياراتكم!</p>
        </div>

        {current && (
          <>
            <div className="question-count">السؤال {questionIndex + 1} <span>من {questions.length}</span></div>
            <section className="choice-grid" aria-label="خيارات السؤال">
              {[current.first, current.second].map((option, index) => (
                <button
                  key={option}
                  type="button"
                  className={`choice-card choice-${index + 1} ${vote === index ? "choice-selected" : ""}`}
                  onClick={() => { playGameSound(muted, "success"); setVote(index); }}
                  aria-pressed={vote === index}
                >
                  <span className="choice-overline">الخيار {index === 0 ? "الأول" : "الثاني"}</span>
                  <strong>{option}</strong>
                  {vote !== null && (
                    <span className="vote-result">
                      <span className="vote-bar"><i style={{ width: `${index === 0 ? firstPercent : 100 - firstPercent}%` }} /></span>
                      <b>{index === 0 ? firstPercent : 100 - firstPercent}% اختاروا هذا</b>
                    </span>
                  )}
                </button>
              ))}
            </section>
            {vote !== null && (
              <div className="choice-feedback" aria-live="polite">
                <p>اختيارك: <strong>{vote === 0 ? current.first : current.second}</strong></p>
                <button type="button" className="primary-button" onClick={nextQuestion}>
                  {questionIndex + 1 === questions.length ? "ابدأوا من جديد" : "السؤال التالي"} <span>←</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
