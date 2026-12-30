import { useEffect, useState } from "react";
import GameHeader, { type ThemeMode } from "../components/GameHeader";
import TeamModeSetup, { teamNamesComplete } from "../components/TeamModeSetup";
import { playGameSound } from "./gameSounds";
import useTeamPlay from "./useTeamPlay";

interface FirstWordGameProps {
  onBack: () => void;
  theme: ThemeMode;
  muted: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
}

type Phase = "setup" | "playing" | "finished";

const categories = ["أكلات", "دول", "أفلام", "مهن", "مدن"];
const letters = [..."ابتثجحخدذرزسشصضطظعغفقكلمنهوي"];

function randomItem(items: string[], current?: string): string {
  const choices = items.filter((item) => item !== current);
  return choices[Math.floor(Math.random() * choices.length)] ?? items[0];
}

export default function FirstWordGame({ onBack, theme, muted, onToggleTheme, onToggleMute }: FirstWordGameProps) {
  const { teamNames, setTeamName, teamLabels, teamScores, setTeamScores, resetTeamPlay } = useTeamPlay("teams");
  const [phase, setPhase] = useState<Phase>("setup");
  const [duration, setDuration] = useState(60);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [category, setCategory] = useState(() => randomItem(categories));
  const [letter, setLetter] = useState(() => randomItem(letters));

  useEffect(() => {
    if (phase !== "playing") return;
    const timer = window.setInterval(() => setSecondsLeft((remaining) => Math.max(0, remaining - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "playing" && secondsLeft === 0) {
      setPhase("finished");
      playGameSound(muted, "finish");
    }
  }, [phase, secondsLeft, muted]);

  const startGame = () => {
    if (!teamNamesComplete(teamNames)) return;
    setSecondsLeft(duration);
    resetTeamPlay();
    setCategory(randomItem(categories));
    setLetter(randomItem(letters));
    setPhase("playing");
    playGameSound(muted);
  };

  const nextPrompt = () => {
    setCategory((current) => randomItem(categories, current));
    setLetter((current) => randomItem(letters, current));
    playGameSound(muted);
  };

  const addPoint = (teamIndex: number) => {
    setTeamScores((scores) => teamIndex === 0 ? [scores[0] + 1, scores[1]] : [scores[0], scores[1] + 1]);
    playGameSound(muted, "success");
  };

  return (
    <main className="game-page" dir="rtl">
      <GameHeader
        title="أول كلمة"
        icon="choice"
        rules="أدخلوا اسمَي الفريقين واختاروا مدة التحدي. على الفريقين قول كلمة صحيحة ضمن الفئة تبدأ بالحرف الظاهر. امنحوا النقطة للفريق الذي أجاب، ثم اضغطوا حرف جديد لمواصلة اللعب حتى ينتهي الوقت."
        onBack={onBack}
        theme={theme}
        muted={muted}
        onToggleTheme={onToggleTheme}
        onToggleMute={onToggleMute}
      />
      <div className="game-content first-word-theme">
        <div className="game-heading">
          <span className="eyebrow">كلمات وسرعة · فريقان</span>
          <h1>{phase === "finished" ? "انتهى الوقت!" : "أول كلمة"}</h1>
          <p>فكروا بسرعة.. كلمة واحدة ممكن تغيّر النتيجة!</p>
        </div>
        {phase === "setup" && (
          <section className="panel first-word-panel">
            <TeamModeSetup mode={null} teamNames={teamNames} onTeamNameChange={setTeamName} />
            <div className="field-group">
              <span className="quiz-label">مدة الجولة</span>
              <div className="option-row">
                {[30, 60].map((seconds) => (
                  <button key={seconds} type="button" className={`option-button ${duration === seconds ? "selected" : ""}`} onClick={() => setDuration(seconds)}>
                    {seconds} ثانية
                  </button>
                ))}
              </div>
            </div>
            <p className="quiz-hint">سمّوا كلمة من الفئة تبدأ بالحرف، وسجّلوا نقطة للفريق الذي يجيب.</p>
            <button type="button" className="primary-button" onClick={startGame} disabled={!teamNamesComplete(teamNames)}>ابدأ التحدي <span>←</span></button>
          </section>
        )}
        {(phase === "playing" || phase === "finished") && (
          <section className="panel first-word-panel">
            <div className="quiz-status">
              <span>{teamLabels[0]} <strong>{teamScores[0]}</strong></span>
              <span className={`quiz-timer ${secondsLeft <= 10 ? "is-urgent" : ""}`}>⏱ {secondsLeft} ثانية</span>
              <span>{teamLabels[1]} <strong>{teamScores[1]}</strong></span>
            </div>
            {phase === "playing" && (
              <div className="team-turn-banner team-both" role="status" aria-live="polite">
                التحدي مفتوح للفريقين! من يسبق إلى الإجابة؟
              </div>
            )}
            <div className="first-word-prompt" aria-live="polite">
              <span>الفئة: <strong>{category}</strong></span>
              <small>أول كلمة تبدأ بحرف</small>
              <strong className="first-word-letter">{letter}</strong>
            </div>
            {phase === "playing" ? (
              <>
                <div className="first-word-team-actions">
                  <button type="button" className="first-word-point team-a" onClick={() => addPoint(0)}>نقطة لـ{teamLabels[0]} <span>+١</span></button>
                  <button type="button" className="first-word-point team-b" onClick={() => addPoint(1)}>نقطة لـ{teamLabels[1]} <span>+١</span></button>
                </div>
                <button type="button" className="secondary-button" onClick={nextPrompt}>حرف جديد <span>↻</span></button>
              </>
            ) : (
              <div className="quiz-feedback" role="status">
                <strong>{teamScores[0] === teamScores[1] ? "تعادل رائع!" : `الفائز: ${teamScores[0] > teamScores[1] ? teamLabels[0] : teamLabels[1]}`}</strong>
                <p>النتيجة: {teamLabels[0]} {teamScores[0]} — {teamLabels[1]} {teamScores[1]}</p>
                <button type="button" className="primary-button" onClick={startGame}>العب مرة أخرى <span>↻</span></button>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
