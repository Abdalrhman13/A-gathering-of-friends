import { useEffect, useState } from "react";
import GameHeader, { type ThemeMode } from "../components/GameHeader";
import QuestionImage from "../components/QuestionImage";
import TeamModeSetup, { TeamScoreboard, TeamTurnBanner, teamNamesComplete } from "../components/TeamModeSetup";
import { countryCapitals, type CountryCapital } from "../data/capitals";
import { playGameSound } from "./gameSounds";
import { shuffle } from "./gameUtils";
import useTeamPlay from "./useTeamPlay";

interface CapitalsGameProps {
  onBack: () => void;
  theme: ThemeMode;
  muted: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
}

type Phase = "setup" | "playing" | "results";
interface CapitalsQuestion extends CountryCapital {
  options: string[];
}

function createQuestions(): CapitalsQuestion[] {
  return shuffle(countryCapitals).slice(0, 10).map((country) => ({
    ...country,
    options: shuffle([
      country.capital,
      ...shuffle(countryCapitals.filter((item) => item.capital !== country.capital).map((item) => item.capital)).slice(0, 3),
    ]),
  }));
}

export default function CapitalsGame({ onBack, theme, muted, onToggleTheme, onToggleMute }: CapitalsGameProps) {
  const [questions, setQuestions] = useState(createQuestions);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("setup");
  const [secondsLeft, setSecondsLeft] = useState(15);
  const [answered, setAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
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

  const answerQuestion = (answer: string) => {
    if (!question || answered) return;
    setSelectedAnswer(answer);
    setAnswered(true);
    if (answer === question.capital) {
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
        title="عواصم الدول"
        icon="photo"
        rules="اختاروا اللعب الفردي أو بفريقين. في وضع الفريقين أدخلوا اسمَي الفريقين قبل البدء؛ يتناوبان على اختيار عواصم الدول. لكل سؤال ١٥ ثانية و١٠ أسئلة في الجولة."
        onBack={onBack}
        theme={theme}
        muted={muted}
        onToggleTheme={onToggleTheme}
        onToggleMute={onToggleMute}
      />
      <div className="game-content quiz-theme">
        <div className="game-heading">
          <span className="eyebrow">ثقافة ومعرفة · جولة من ١٠ أسئلة</span>
          <h1>عواصم الدول</h1>
          <p>تعرّف على الدولة وعلمها، ثم اختر عاصمتها.</p>
        </div>
        {phase === "setup" && (
          <section className="panel quiz-panel">
            <TeamModeSetup mode={mode} onModeChange={setMode} teamNames={teamNames} onTeamNameChange={setTeamName} />
            <p className="quiz-hint">١٠ أسئلة، ١٥ ثانية لكل سؤال.</p>
            <button type="button" className="primary-button" onClick={startGame} disabled={mode === "teams" && !teamNamesComplete(teamNames)}>ابدأ الجولة <span>←</span></button>
          </section>
        )}
        {phase === "playing" && question && (
          <section className="panel quiz-panel">
            <div className="quiz-status">
              <span>السؤال {questionIndex + 1} من {questions.length}</span>
              {mode === "solo" && <span className="quiz-live-score">النقاط <strong>{score}</strong></span>}
              <span className={`quiz-timer ${secondsLeft <= 5 ? "is-urgent" : ""}`} aria-live="polite">⏱ {secondsLeft} ثانية</span>
            </div>
            {mode === "teams" && !answered && <TeamTurnBanner teamIndex={currentTeam} teamName={teamLabels[currentTeam]} />}
            {mode === "teams" && <TeamScoreboard teamNames={teamLabels} scores={teamScores} currentTeam={currentTeam} answered={answered} />}
            <div className="quiz-question-card capital-country">
              <QuestionImage
                key={question.country}
                src={question.image ?? "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1000"}
                alt={`صورة توضيحية عن المدن والعواصم، ${question.country}`}
                fallback={question.flag}
              />
              <span className="capital-flag" role="img" aria-label={`علم ${question.country}`}>{question.flag}</span>
              <span>ما عاصمة</span>
              <strong>{question.country}؟</strong>
            </div>
            <div className="quiz-answers">
              {question.options.map((answer) => (
                <button
                  key={answer}
                  type="button"
                  className={`quiz-answer ${answered && answer === question.capital ? "is-correct" : ""} ${answered && answer === selectedAnswer && answer !== question.capital ? "is-wrong" : ""}`}
                  onClick={() => answerQuestion(answer)}
                  disabled={answered}
                >
                  <span>{answer}</span>
                  {answered && answer === question.capital && <b>✓</b>}
                  {answered && answer === selectedAnswer && answer !== question.capital && <b>×</b>}
                </button>
              ))}
            </div>
            {answered && (
              <div className="quiz-feedback" role="status">
                <strong>{selectedAnswer === question.capital ? "إجابة صحيحة!" : selectedAnswer === null ? "انتهى الوقت!" : "إجابة غير صحيحة"}</strong>
                <p>عاصمة {question.country} هي {question.capital}.</p>
                <button type="button" className="primary-button" onClick={nextQuestion}>
                  {questionIndex + 1 === questions.length ? "عرض النتيجة" : "السؤال التالي"} <span>←</span>
                </button>
              </div>
            )}
          </section>
        )}
        {phase === "results" && (
          <section className="panel quiz-panel quiz-results" role="status">
            <span className="quiz-result-icon">🌍</span>
            <h2>انتهت الجولة!</h2>
            {mode === "solo" ? (
              <p>أجبت إجابة صحيحة عن <strong>{score} من {questions.length}</strong> أسئلة.</p>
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
