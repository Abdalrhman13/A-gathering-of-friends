import { useEffect, useState } from "react";
import { tabooCards } from "../data/tabooCards";
import { shuffle } from "./gameUtils";
import GameHeader, { type ThemeMode } from "../components/GameHeader";
import { playGameSound } from "./gameSounds";

const TURN_SECONDS = 60;

interface TabooGameProps {
  onBack: () => void;
  theme: ThemeMode;
  muted: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
}

export default function TabooGame({ onBack, theme, muted, onToggleTheme, onToggleMute }: TabooGameProps) {
  const [deck, setDeck] = useState(() => shuffle(tabooCards));
  const [cardIndex, setCardIndex] = useState(0);
  const [scores, setScores] = useState([0, 0]);
  const [team, setTeam] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(TURN_SECONDS);
  const [running, setRunning] = useState(false);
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
          setTeam((currentTeam) => 1 - currentTeam);
          return TURN_SECONDS;
        }
        return remaining - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, muted]);

  const moveToNextCard = () => {
    const nextIndex = cardIndex + 1;
    if (nextIndex >= deck.length) setRunning(false);
    setCardIndex(nextIndex);
  };

  const scoreCard = (points: number) => {
    playGameSound(muted, points > 0 ? "success" : "tick");
    setScores((currentScores) => currentScores.map((score, index) => index === team ? Math.max(0, score + points) : score));
    moveToNextCard();
  };

  const restart = () => {
    playGameSound(muted);
    setDeck(shuffle(tabooCards));
    setCardIndex(0);
    setScores([0, 0]);
    setTeam(0);
    setSecondsLeft(TURN_SECONDS);
    setRunning(false);
  };

  const formattedTime = `00:${secondsLeft.toString().padStart(2, "0")}`;

  return (
    <main className="game-page" dir="rtl">
      <GameHeader
        title="الممنوعات"
        icon="taboo"
        rules="قسّموا أنفسكم إلى فريقين. يحاول لاعب شرح الكلمة لفريقه دون نطق الكلمات الثلاث الممنوعة. اضغطوا إجابة صحيحة لإضافة نقطة، أو تخطي للانتقال، والخطأ يخصم نقطة. لكل فريق 60 ثانية في دوره."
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

        <section className="scoreboard" aria-label="النقاط">
          {[0, 1].map((teamIndex) => (
            <div key={teamIndex} className={`score-card ${team === teamIndex ? "team-active" : ""}`}>
              <span>فريق {teamIndex === 0 ? "أ" : "ب"}</span>
              <strong>{scores[teamIndex]}</strong>
              {team === teamIndex && <small>دوركم الآن</small>}
            </div>
          ))}
        </section>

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
                <button type="button" className="primary-button" onClick={() => { playGameSound(muted); setRunning(true); }}>ابدأ دور فريق {team === 0 ? "أ" : "ب"} <span>▶</span></button>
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
              <h2>{scores[0] === scores[1] ? "تعادل رائع!" : `الفائز: فريق ${scores[0] > scores[1] ? "أ" : "ب"}`}</h2>
              <p>فريق أ: {scores[0]} نقطة · فريق ب: {scores[1]} نقطة</p>
              <button type="button" className="primary-button" onClick={restart}>العبوا من جديد <span>↻</span></button>
            </div>
          )}
        </section>
        <p className="game-footnote">تنتهي الجولة بعد 60 ثانية، ثم يبدأ دور الفريق الآخر.</p>
      </div>
    </main>
  );
}
