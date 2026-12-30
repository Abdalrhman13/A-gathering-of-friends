import { useEffect, useState } from "react";
import GameHeader, { type ThemeMode } from "../components/GameHeader";
import QuestionImage from "../components/QuestionImage";
import TeamModeSetup, { teamNamesComplete } from "../components/TeamModeSetup";
import { seerahQuestions, type SeerahDifficulty, type SeerahQuestion } from "../data/seerahQuestions";
import { playGameSound } from "./gameSounds";
import { shuffle } from "./gameUtils";
import useTeamPlay from "./useTeamPlay";

interface SeerahGameProps {
  onBack: () => void;
  theme: ThemeMode;
  muted: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
}

type Phase = "setup" | "playing" | "results";

const difficultyLabels: Record<SeerahDifficulty, string> = {
  easy: "سهل",
  medium: "متوسط",
  hard: "صعب",
};

export default function SeerahGame({ onBack, theme, muted, onToggleTheme, onToggleMute }: SeerahGameProps) {
  const [phase, setPhase] = useState<Phase>("setup");
  const [difficulty, setDifficulty] = useState<SeerahDifficulty>("easy");
  const { mode, setMode, teamNames, setTeamName, teamLabels, teamScores, setTeamScores, currentTeam, resetTeamPlay, advanceTeam } = useTeamPlay();
  const [questions, setQuestions] = useState<SeerahQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(15);
  const [answered, setAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [soloScore, setSoloScore] = useState(0);
  const question = questions[questionIndex];

  useEffect(() => {
    if (phase !== "playing" || answered) return;
    const timer = window.setInterval(() => setSecondsLeft((remaining) => Math.max(0, remaining - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [phase, answered, questionIndex]);

  useEffect(() => {
    if (phase !== "playing" || secondsLeft !== 0 || answered) return;
    setAnswered(true);
    setSelectedAnswer(null);
    playGameSound(muted, "finish");
  }, [phase, secondsLeft, answered, muted]);

  const startGame = () => {
    if (mode === "teams" && !teamNamesComplete(teamNames)) return;
    const selectedQuestions = shuffle(seerahQuestions.filter((item) => item.difficulty === difficulty));
    setQuestions(selectedQuestions);
    setQuestionIndex(0);
    setSecondsLeft(15);
    setAnswered(false);
    setSelectedAnswer(null);
    setSoloScore(0);
    resetTeamPlay();
    setPhase("playing");
    playGameSound(muted);
  };

  const answerQuestion = (answerIndex: number) => {
    if (!question || answered) return;
    const correct = answerIndex === question.correctIndex;
    setSelectedAnswer(answerIndex);
    setAnswered(true);
    if (correct) {
      if (mode === "solo") setSoloScore((score) => score + 1);
      else setTeamScores((scores) => currentTeam === 0 ? [scores[0] + 1, scores[1]] : [scores[0], scores[1] + 1]);
      playGameSound(muted, "success");
    } else {
      playGameSound(muted);
    }
  };

  const nextQuestion = () => {
    if (questionIndex + 1 >= questions.length) {
      setPhase("results");
      return;
    }
    if (mode === "teams") advanceTeam();
    setQuestionIndex((index) => index + 1);
    setSecondsLeft(15);
    setAnswered(false);
    setSelectedAnswer(null);
  };

  return (
    <main className="game-page" dir="rtl">
      <GameHeader
        title="تحدي السيرة النبوية"
        icon="hex"
        rules="اختاروا مستوى الصعوبة واللعب الفردي أو بفريقين. أدخلوا اسمَي الفريقين قبل البدء؛ يتناوبان على الأسئلة. لكل سؤال ١٥ ثانية وتظهر معلومة مختصرة بعد الإجابة."
        onBack={onBack}
        theme={theme}
        muted={muted}
        onToggleTheme={onToggleTheme}
        onToggleMute={onToggleMute}
      />
      <div className="game-content quiz-theme">
        <div className="game-heading">
          <span className="eyebrow">ثقافة ومعرفة · ٢٤ سؤالاً</span>
          <h1>تحدي السيرة النبوية</h1>
          <p>محطات من السيرة النبوية بأسئلة قصيرة وممتعة.</p>
        </div>
        {phase === "setup" && (
          <section className="panel quiz-panel">
            <TeamModeSetup mode={mode} onModeChange={setMode} teamNames={teamNames} onTeamNameChange={setTeamName} />
            <div className="field-group">
              <span className="quiz-label">مستوى الصعوبة</span>
              <div className="option-row">
                {(["easy", "medium", "hard"] as const).map((value) => (
                  <button key={value} type="button" className={`option-button ${difficulty === value ? "selected" : ""}`} onClick={() => setDifficulty(value)}>
                    {difficultyLabels[value]}
                  </button>
                ))}
              </div>
            </div>
            <p className="quiz-hint">٨ أسئلة في كل مستوى · ١٥ ثانية لكل سؤال</p>
            <button type="button" className="primary-button" onClick={startGame} disabled={mode === "teams" && !teamNamesComplete(teamNames)}>ابدأ التحدي <span>←</span></button>
          </section>
        )}
        {phase === "playing" && question && (
          <section className="panel quiz-panel">
            <div className="quiz-status">
              <span>السؤال {questionIndex + 1} من {questions.length}</span>
              <span className={`quiz-timer ${secondsLeft <= 5 ? "is-urgent" : ""}`} aria-live="polite">⏱ {secondsLeft} ثانية</span>
            </div>
            {mode === "teams" && !answered && (
              <div className={`team-turn-banner ${currentTeam === 0 ? "team-a" : "team-b"}`} role="status" aria-live="polite">
                دوركم الآن يا {teamLabels[currentTeam]}!
              </div>
            )}
            {mode === "teams" && <div className="quiz-team-score" aria-live="polite">
              <span className={currentTeam === 0 && !answered ? "is-current" : ""}>{teamLabels[0]} <strong>{teamScores[0]}</strong></span>
              <span className={currentTeam === 1 && !answered ? "is-current" : ""}>{teamLabels[1]} <strong>{teamScores[1]}</strong></span>
            </div>}
            <div className="quiz-question-card">
              <QuestionImage
                key={question.question}
                src={question.image ?? "https://images.unsplash.com/photo-1564769625905-50e93615e769?w=1000"}
                alt="صورة توضيحية للثقافة الإسلامية"
                fallback="📚"
              />
              <h2 className="quiz-question">{question.question}</h2>
            </div>
            <div className="quiz-answers">
              {question.answers.map((answer, index) => {
                const isCorrect = answered && index === question.correctIndex;
                const isWrong = answered && selectedAnswer === index && index !== question.correctIndex;
                return (
                  <button
                    key={answer}
                    type="button"
                    className={`quiz-answer ${isCorrect ? "is-correct" : ""} ${isWrong ? "is-wrong" : ""}`}
                    onClick={() => answerQuestion(index)}
                    disabled={answered}
                  >
                    <span>{answer}</span>
                    {isCorrect && <b>✓</b>}
                    {isWrong && <b>×</b>}
                  </button>
                );
              })}
            </div>
            {answered && (
              <div className="quiz-feedback" role="status">
                <strong>{selectedAnswer === question.correctIndex ? "إجابة صحيحة!" : selectedAnswer === null ? "انتهى الوقت!" : "ليست هذه الإجابة الصحيحة"}</strong>
                <p>{question.fact}</p>
                <button type="button" className="primary-button" onClick={nextQuestion}>
                  {questionIndex + 1 === questions.length ? "عرض النتيجة" : "السؤال التالي"} <span>←</span>
                </button>
              </div>
            )}
          </section>
        )}
        {phase === "results" && (
          <section className="panel quiz-panel quiz-results" role="status">
            <span className="quiz-result-icon">🏆</span>
            <h2>انتهى التحدي!</h2>
            {mode === "solo" ? <p>إجابات صحيحة: <strong>{soloScore} من {questions.length}</strong></p> : (
              <p>{teamScores[0] === teamScores[1] ? "تعادل!" : `الفائز: ${teamScores[0] > teamScores[1] ? teamLabels[0] : teamLabels[1]}`}<br />{teamLabels[0]} {teamScores[0]} — {teamLabels[1]} {teamScores[1]}</p>
            )}
            <button type="button" className="primary-button" onClick={() => setPhase("setup")}>العب مرة أخرى <span>↻</span></button>
          </section>
        )}
      </div>
    </main>
  );
}
