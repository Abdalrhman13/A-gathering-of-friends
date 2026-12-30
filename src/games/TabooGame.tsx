import { useEffect, useState } from "react";
import { tabooCards } from "../data/tabooCards";
import { shuffle } from "./gameUtils";
import GameHeader, { type ThemeMode } from "../components/GameHeader";
import TeamModeSetup, { teamNamesComplete } from "../components/TeamModeSetup";
import { playGameSound } from "./gameSounds";
import useTeamPlay from "./useTeamPlay";

const TURN_SECONDS = 60;

interface TabooGameProps {
  onBack: () => void;
  theme: ThemeMode;
  muted: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
}

export default function TabooGame({ onBack, theme, muted, onToggleTheme, onToggleMute }: TabooGameProps) {
  const { teamNames, setTeamName, teamLabels, teamScores, setTeamScores, currentTeam, resetTeamPlay, advanceTeam } = useTeamPlay("teams");
  const [deck, setDeck] = useState(() => shuffle(tabooCards));
  const [cardIndex, setCardIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(TURN_SECONDS);
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const current = deck[cardIndex];
  const gameFinished = cardIndex >= deck.length;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((remaining) => {
        if (remaining === 11) playGameSound(muted, "tick");
        if (remaining <= 1) {
          playGameSound(muted, "finish");
          setRunning(false);
          advanceTeam();
          return TURN_SECONDS;
        }
        return remaining - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, muted, advanceTeam]);

  const moveToNextCard = () => {
    const nextIndex = cardIndex + 1;
    if (nextIndex >= deck.length) setRunning(false);
    setCardIndex(nextIndex);
  };

  const scoreCard = (points: number) => {
    playGameSound(muted, points > 0 ? "success" : "tick");
    setTeamScores((scores) => currentTeam === 0
      ? [Math.max(0, scores[0] + points), scores[1]]
      : [scores[0], Math.max(0, scores[1] + points)]);
    moveToNextCard();
  };

  const startGame = () => {
    if (!teamNamesComplete(teamNames)) return;
    setCardIndex(0);
    setSecondsLeft(TURN_SECONDS);
    setRunning(false);
    resetTeamPlay();
    setStarted(true);
    playGameSound(muted);
  };

  const restart = () => {
    playGameSound(muted);
    setDeck(shuffle(tabooCards));
    setCardIndex(0);
    setSecondsLeft(TURN_SECONDS);
    setRunning(false);
    resetTeamPlay();
  };

  const formattedTime = `00:${secondsLeft.toString().padStart(2, "0")}`;

  return (
    <main className="game-page" dir="rtl">
      <GameHeader
        title="الممنوعات"
        icon="taboo"
        rules="أدخلوا اسمَي الفريقين أولاً. يحاول لاعب شرح الكلمة لفريقه دون نطق الكلمات الثلاث الممنوعة. اضغطوا إجابة صحيحة لإضافة نقطة، أو تخطي للانتقال، والخطأ يخصم نقطة. لكل فريق 60 ثانية في دوره."
        onBack={onBack}
        theme={theme}
        muted={muted}
        onToggleTheme={onToggleTheme}
        onToggleMute={onToggleMute}
      />

      <div className="game-content taboo-theme">
        <div className="game-heading">
          <span className="eyebrow">لعبة جماعية · تحدي الكلمات</span>
          <h1>قلها بدون ما تقولها!</h1>
          <p>اشرح الكلمة لفريقك من غير ما تنطق الكلمات الممنوعة.</p>
        </div>

        {!started ? (
          <section className="panel quiz-panel">
            <TeamModeSetup mode={null} teamNames={teamNames} onTeamNameChange={setTeamName} />
            <p className="quiz-hint">يدخل الفريقان أسماءهما قبل بدء اللعب.</p>
            <button type="button" className="primary-button" onClick={startGame} disabled={!teamNamesComplete(teamNames)}>ابدأ اللعبة <span>←</span></button>
          </section>
        ) : (
          <>
            <section className="scoreboard" aria-label="النقاط">
              {teamLabels.map((teamName, teamIndex) => (
                <div key={teamIndex} className={`score-card ${currentTeam === teamIndex ? "team-active" : ""}`}>
                  <span>{teamName}</span>
                  <strong>{teamScores[teamIndex]}</strong>
                </div>
              ))}
            </section>
            {!gameFinished && <div className={`team-turn-banner ${currentTeam === 0 ? "team-a" : "team-b"}`} role="status" aria-live="polite">دوركم الآن يا {teamLabels[currentTeam]}!</div>}
            <section className="panel taboo-panel">
              <div className={`taboo-timer ${secondsLeft <= 10 ? "timer-urgent" : ""}`} aria-live="polite">{formattedTime}</div>
              {!gameFinished && current ? (
                <>
                  <div className="taboo-word-card">
                    <span className="card-label">الكلمة المطلوبة</span>
                    <h2>{current.word}</h2>
                    <span className="forbidden-label">ممنوع تقول</span>
                    <div className="forbidden-list">{current.forbidden.map((word) => <span key={word}>{word}</span>)}</div>
                  </div>
                  {!running ? (
                    <button type="button" className="primary-button" onClick={() => { playGameSound(muted); setRunning(true); }}>ابدأ دور {teamLabels[currentTeam]} <span>▶</span></button>
                  ) : (
                    <div className="taboo-actions">
                      <button type="button" className="correct-button" onClick={() => scoreCard(1)}>إجابة صحيحة <b>+1</b></button>
                      <button type="button" className="skip-button" onClick={moveToNextCard}>تخطي <b>↻</b></button>
                      <button type="button" className="wrong-button" onClick={() => scoreCard(-1)}>خطأ / كلمة ممنوعة <b>−1</b></button>
                    </div>
                  )}
                  <span className="deck-progress">البطاقة {cardIndex + 1} من {deck.length}</span>
                </>
              ) : (
                <div className="result-panel taboo-finish">
                  <span className="eyebrow">أحسنتم اللعب!</span>
                  <h2>{teamScores[0] === teamScores[1] ? "تعادل رائع!" : `الفائز: ${teamScores[0] > teamScores[1] ? teamLabels[0] : teamLabels[1]}`}</h2>
                  <p>{teamLabels[0]}: {teamScores[0]} نقطة · {teamLabels[1]}: {teamScores[1]} نقطة</p>
                  <button type="button" className="primary-button" onClick={restart}>العبوا من جديد <span>↻</span></button>
                </div>
              )}
            </section>
            <p className="game-footnote">تنتهي الجولة بعد 60 ثانية، ثم يبدأ دور الفريق الآخر.</p>
          </>
        )}
      </div>
    </main>
  );
}
