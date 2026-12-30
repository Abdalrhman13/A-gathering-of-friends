import { useEffect, useState } from "react";
import GameHeader, { type ThemeMode } from "../components/GameHeader";
import TeamModeSetup, { TeamScoreboard, TeamTurnBanner, teamNamesComplete } from "../components/TeamModeSetup";
import { logoDesigns, type LogoDesign } from "../data/logoDesigns";
import { playGameSound } from "./gameSounds";
import { shuffle } from "./gameUtils";
import useTeamPlay from "./useTeamPlay";

interface LogoMatchGameProps {
  onBack: () => void;
  theme: ThemeMode;
  muted: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
}

interface LogoChoice {
  design: LogoDesign;
  correct: boolean;
}

interface LogoRound {
  reference: LogoDesign;
  choices: LogoChoice[];
}

type Phase = "setup" | "playing" | "results";

function createRounds(): LogoRound[] {
  return shuffle(logoDesigns).slice(0, 10).map((reference) => {
    const decoy = logoDesigns.find((design) => design.id !== reference.id && design.shape !== reference.shape) ?? logoDesigns[0];
    return {
      reference,
      choices: shuffle([
        { design: reference, correct: true },
        { design: decoy, correct: false },
      ]),
    };
  });
}

function LogoMark({ design, className = "" }: { design: LogoDesign; className?: string }) {
  const { shape, color, accent } = design;
  return (
    <svg className={`logo-mark ${className}`} viewBox="0 0 100 100" role="img" aria-label={`رمز ${design.name}`}>
      {shape === "drop" && <><path d="M50 10C39 28 22 46 22 64a28 28 0 0 0 56 0C78 46 61 28 50 10Z" fill={color} /><path d="M35 64c1 9 7 14 15 15" fill="none" stroke={accent} strokeWidth="7" strokeLinecap="round" /></>}
      {shape === "star" && <><path d="m50 8 11 27 29 2-22 19 7 29-25-16-25 16 7-29L10 37l29-2L50 8Z" fill={color} /><circle cx="50" cy="51" r="8" fill={accent} /></>}
      {shape === "leaf" && <><path d="M18 76C18 36 42 17 83 16c1 40-18 65-57 68" fill={color} /><path d="M25 79c15-21 29-34 51-51" fill="none" stroke={accent} strokeWidth="7" strokeLinecap="round" /><path d="m48 55 1 17m10-29 15 2" fill="none" stroke={accent} strokeWidth="5" strokeLinecap="round" /></>}
      {shape === "sun" && <><circle cx="50" cy="50" r="24" fill={color} /><circle cx="50" cy="50" r="11" fill={accent} /><path d="M50 8v11m0 62v11M8 50h11m62 0h11M20 20l8 8m44 44 8 8m0-60-8 8m-44 44-8 8" stroke={color} strokeWidth="8" strokeLinecap="round" /></>}
      {shape === "mountain" && <><path d="m8 78 28-44 15 21 12-17 29 40H8Z" fill={color} /><path d="m36 34 8 12-8-3-7 8m32-13 7 10-8-2-6 7" fill="none" stroke={accent} strokeWidth="5" strokeLinejoin="round" /><path d="M16 86h68" stroke={accent} strokeWidth="7" strokeLinecap="round" /></>}
      {shape === "flower" && <><circle cx="50" cy="25" r="16" fill={color} /><circle cx="73" cy="43" r="16" fill={color} /><circle cx="64" cy="70" r="16" fill={color} /><circle cx="36" cy="70" r="16" fill={color} /><circle cx="27" cy="43" r="16" fill={color} /><circle cx="50" cy="48" r="13" fill={accent} /></>}
      {shape === "moon" && <><path d="M72 18a37 37 0 1 0 10 57A33 33 0 0 1 72 18Z" fill={color} /><circle cx="35" cy="35" r="4" fill={accent} /><circle cx="30" cy="59" r="3" fill={accent} /><circle cx="57" cy="74" r="3" fill={accent} /></>}
      {shape === "bolt" && <><path d="M57 7 22 55h24l-4 38 36-52H53l4-34Z" fill={color} /><path d="m56 23-8 27h17L49 76" fill="none" stroke={accent} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" /></>}
      {shape === "wave" && <><path d="M10 40c13-14 25-14 39 0s26 14 41 0v19c-15 14-27 14-41 0S23 45 10 59V40Z" fill={color} /><path d="M10 70c13-12 25-12 39 0s26 12 41 0" fill="none" stroke={accent} strokeWidth="8" strokeLinecap="round" /></>}
    </svg>
  );
}

export default function LogoMatchGame({ onBack, theme, muted, onToggleTheme, onToggleMute }: LogoMatchGameProps) {
  const [rounds, setRounds] = useState(createRounds);
  const [roundIndex, setRoundIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("setup");
  const [secondsLeft, setSecondsLeft] = useState(15);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const { mode, setMode, teamNames, setTeamName, teamLabels, teamScores, setTeamScores, currentTeam, resetTeamPlay, advanceTeam } = useTeamPlay();
  const round = rounds[roundIndex];

  useEffect(() => {
    if (phase !== "playing" || answered) return;
    const timer = window.setInterval(() => setSecondsLeft((remaining) => Math.max(0, remaining - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [phase, answered, roundIndex]);

  useEffect(() => {
    if (phase !== "playing" || secondsLeft !== 0 || answered) return;
    setAnswered(true);
    setSelectedChoice(null);
    playGameSound(muted, "finish");
  }, [phase, secondsLeft, answered, muted]);

  const chooseLogo = (index: number) => {
    if (answered || !round) return;
    setSelectedChoice(index);
    setAnswered(true);
    if (round.choices[index].correct) {
      if (mode === "solo") setScore((value) => value + 1);
      else setTeamScores((scores) => currentTeam === 0 ? [scores[0] + 1, scores[1]] : [scores[0], scores[1] + 1]);
      playGameSound(muted, "success");
    } else {
      playGameSound(muted);
    }
  };

  const nextRound = () => {
    if (roundIndex + 1 >= rounds.length) {
      setPhase("results");
      return;
    }
    if (mode === "teams") advanceTeam();
    setRoundIndex((index) => index + 1);
    setSecondsLeft(15);
    setSelectedChoice(null);
    setAnswered(false);
  };

  const startGame = () => {
    if (mode === "teams" && !teamNamesComplete(teamNames)) return;
    setRounds(createRounds());
    setRoundIndex(0);
    setSecondsLeft(15);
    setSelectedChoice(null);
    setAnswered(false);
    setScore(0);
    resetTeamPlay();
    setPhase("playing");
    playGameSound(muted);
  };

  return (
    <main className="game-page" dir="rtl">
      <GameHeader
        title="تحدي الشعارات"
        icon="logos"
        rules="اختاروا اللعب الفردي أو بفريقين. في وضع الفريقين أدخلوا اسمَي الفريقين قبل البدء؛ يتناوبان على مطابقة الشعارات. لكل جولة ١٥ ثانية و١٠ جولات."
        onBack={onBack}
        theme={theme}
        muted={muted}
        onToggleTheme={onToggleTheme}
        onToggleMute={onToggleMute}
      />
      <div className="game-content logo-game-theme">
        <div className="game-heading">
          <span className="eyebrow">ثقافة ومعرفة · ١٠ جولات</span>
          <h1>تحدي الشعارات</h1>
          <p>ركزوا في التفاصيل.. أي شعار يطابق النسخة الأصلية؟</p>
        </div>
        {phase === "setup" && (
          <section className="panel quiz-panel">
            <TeamModeSetup mode={mode} onModeChange={setMode} teamNames={teamNames} onTeamNameChange={setTeamName} />
            <p className="quiz-hint">١٠ جولات، ١٥ ثانية لكل جولة.</p>
            <button type="button" className="primary-button" onClick={startGame} disabled={mode === "teams" && !teamNamesComplete(teamNames)}>ابدأ التحدي <span>←</span></button>
          </section>
        )}
        {phase === "playing" && round && (
          <section className="panel logo-game-panel">
            <div className="quiz-status">
              <span>الجولة {roundIndex + 1} من {rounds.length}</span>
              {mode === "solo" && <span className="quiz-live-score">النقاط <strong>{score}</strong></span>}
              <span className={`quiz-timer ${secondsLeft <= 5 ? "is-urgent" : ""}`} aria-live="polite">⏱ {secondsLeft} ثانية</span>
            </div>
            {mode === "teams" && !answered && <TeamTurnBanner teamIndex={currentTeam} teamName={teamLabels[currentTeam]} />}
            {mode === "teams" && <TeamScoreboard teamNames={teamLabels} scores={teamScores} currentTeam={currentTeam} answered={answered} />}
            <div className="quiz-question-card logo-reference">
              <span className="logo-reference-label">الشعار المرجعي</span>
              <LogoMark design={round.reference} />
              <strong>{round.reference.name}</strong>
              <p className="logo-prompt">اختروا النسخة المطابقة</p>
            </div>
            <div className="logo-choices">
              {round.choices.map((choice, index) => {
                const isCorrect = answered && choice.correct;
                const isWrong = answered && selectedChoice === index && !choice.correct;
                return (
                  <button
                    key={`${choice.design.id}-${index}`}
                    type="button"
                    className={`logo-choice ${isCorrect ? "is-correct" : ""} ${isWrong ? "is-wrong" : ""}`}
                    onClick={() => chooseLogo(index)}
                    disabled={answered}
                    aria-label={`اختيار الشعار ${index + 1}`}
                  >
                    <LogoMark design={choice.design} />
                    <span>الشعار {index + 1}</span>
                    {isCorrect && <b aria-label="صحيح">✓</b>}
                    {isWrong && <b aria-label="خطأ">×</b>}
                  </button>
                );
              })}
            </div>
            {answered && (
              <div className="quiz-feedback" role="status">
                <strong>{selectedChoice === null ? "انتهى الوقت!" : round.choices[selectedChoice].correct ? "اختيار صحيح!" : "ليس هذا الشعار المطابق"}</strong>
                <p>الشعار المطابق هو «{round.reference.name}».</p>
                <button type="button" className="primary-button" onClick={nextRound}>
                  {roundIndex + 1 === rounds.length ? "عرض النتيجة" : "الشعار التالي"} <span>←</span>
                </button>
              </div>
            )}
          </section>
        )}
        {phase === "results" && (
          <section className="panel logo-game-panel quiz-results" role="status">
            <span className="quiz-result-icon">🎨</span>
            <h2>انتهى التحدي!</h2>
            {mode === "solo" ? (
              <p>طابقت <strong>{score} من {rounds.length}</strong> شعارات.</p>
            ) : (
              <p>{teamScores[0] === teamScores[1] ? "تعادل!" : `الفائز: ${teamScores[0] > teamScores[1] ? teamLabels[0] : teamLabels[1]}`}<br />{teamLabels[0]} {teamScores[0]} — {teamLabels[1]} {teamScores[1]}</p>
            )}
            <button type="button" className="primary-button" onClick={startGame}>العب مرة أخرى <span>↻</span></button>
          </section>
        )}
      </div>
    </main>
  );
}
