import { useEffect, useState } from "react";
import GameHeader, { type ThemeMode } from "../components/GameHeader";
import QuestionImage from "../components/QuestionImage";
import TeamModeSetup, { TeamScoreboard, TeamTurnBanner, teamNamesComplete } from "../components/TeamModeSetup";
import { animalQuestions, type AnimalQuestion } from "../data/animalQuestions";
import { playGameSound } from "./gameSounds";
import { shuffle } from "./gameUtils";
import useTeamPlay from "./useTeamPlay";

interface AnimalWorldGameProps {
  onBack: () => void;
  theme: ThemeMode;
  muted: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
}

type Phase = "setup" | "playing" | "results";

function createQuestions(): AnimalQuestion[] {
  return shuffle(animalQuestions).slice(0, 10);
}

export default function AnimalWorldGame({ onBack, theme, muted, onToggleTheme, onToggleMute }: AnimalWorldGameProps) {
  const [questions, setQuestions] = useState(createQuestions);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("setup");
  const [secondsLeft, setSecondsLeft] = useState(15);
  const [answered, setAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const { mode, setMode, teamNames, setTeamName, teamLabels, teamScores, setTeamScores, currentTeam, resetTeamPlay, advanceTeam } = useTeamPlay();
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

  const answerQuestion = (answerIndex: number) => {
    if (!question || answered) return;
    setSelectedAnswer(answerIndex);
    setAnswered(true);
    if (answerIndex === question.correctIndex) {
      if (mode === "solo") setScore((value) => value + 1);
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

  const startGame = () => {
    if (mode === "teams" && !teamNamesComplete(teamNames)) return;
    setQuestions(createQuestions());
    setQuestionIndex(0);
    setSecondsLeft(15);
    setAnswered(false);
    setSelectedAnswer(null);
    setScore(0);
    resetTeamPlay();
    setPhase("playing");
    playGameSound(muted);
  };

  return (
    <main className="game-page" dir="rtl">
      <GameHeader
        title="عالم الحيوان"
        icon="animals"
        rules="اختاروا اللعب الفردي أو بفريقين. في وضع الفريقين أدخلوا اسمَي الفريقين قبل البدء؛ يتناوبان على أسئلة الحيوانات. لكل سؤال ١٥ ثانية وتظهر معلومة بعد الإجابة."
        onBack={onBack}
        theme={theme}
        muted={muted}
        onToggleTheme={onToggleTheme}
        onToggleMute={onToggleMute}
      />
      <div className="game-content quiz-theme animal-theme">
        <div className="game-heading">
          <span className="eyebrow">ثقافة ومعرفة · ١٠ أسئلة</span>
          <h1>عالم الحيوان</h1>
          <p>أسئلة متنوعة عن الحيوانات بشكل عام.</p>
        </div>
        {phase === "setup" && (
          <section className="panel quiz-panel">
            <TeamModeSetup mode={mode} onModeChange={setMode} teamNames={teamNames} onTeamNameChange={setTeamName} />
            <p className="quiz-hint">١٠ أسئلة، ١٥ ثانية لكل سؤال.</p>
            <button type="button" className="primary-button" onClick={startGame} disabled={mode === "teams" && !teamNamesComplete(teamNames)}>ابدأ الجولة <span>←</span></button>
          </section>
        )}
        {phase === "playing" && question && (
          <section className="panel quiz-panel animal-panel">
            <div className="quiz-status">
              <span>السؤال {questionIndex + 1} من {questions.length}</span>
              {mode === "solo" && <span className="quiz-live-score">النقاط <strong>{score}</strong></span>}
              <span className={`quiz-timer ${secondsLeft <= 5 ? "is-urgent" : ""}`} aria-live="polite">⏱ {secondsLeft} ثانية</span>
            </div>
            {mode === "teams" && !answered && <TeamTurnBanner teamIndex={currentTeam} teamName={teamLabels[currentTeam]} />}
            {mode === "teams" && <TeamScoreboard teamNames={teamLabels} scores={teamScores} currentTeam={currentTeam} answered={answered} />}
            <div className="quiz-question-card">
              <QuestionImage
                key={question.question}
                src={question.image ?? "https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=1000"}
                alt="صورة توضيحية من عالم الحيوان"
                fallback="🐾"
              />
              <h2 className="quiz-question">{question.question}</h2>
            </div>
            <div className="quiz-answers">
              {question.answers.map((answer, index) => (
                <button
                  key={answer}
                  type="button"
                  className={`quiz-answer ${answered && index === question.correctIndex ? "is-correct" : ""} ${answered && index === selectedAnswer && index !== question.correctIndex ? "is-wrong" : ""}`}
                  onClick={() => answerQuestion(index)}
                  disabled={answered}
                >
                  <span>{answer}</span>
                  {answered && index === question.correctIndex && <b>✓</b>}
                  {answered && index === selectedAnswer && index !== question.correctIndex && <b>×</b>}
                </button>
              ))}
            </div>
            {answered && (
              <div className="quiz-feedback" role="status">
                <strong>{selectedAnswer === question.correctIndex ? "إجابة صحيحة!" : selectedAnswer === null ? "انتهى الوقت!" : "إجابة غير صحيحة"}</strong>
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
            <span className="quiz-result-icon">🦁</span>
            <h2>انتهت الجولة!</h2>
            {mode === "solo" ? (
              <p>إجابات صحيحة: <strong>{score} من {questions.length}</strong>.</p>
            ) : (
              <p>{teamScores[0] === teamScores[1] ? "تعادل!" : `الفائز: ${teamScores[0] > teamScores[1] ? teamLabels[0] : teamLabels[1]}`}<br />{teamLabels[0]} {teamScores[0]} — {teamLabels[1]} {teamScores[1]}</p>
            )}
            <button type="button" className="primary-button" onClick={startGame}>إعادة اللعب <span>↻</span></button>
          </section>
        )}
      </div>
    </main>
  );
}
