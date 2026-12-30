import { useEffect, useState } from "react";
import { getSpyWord, spyCategoryLabels, type SpyCategory } from "../data/spyWords";
import { shuffle } from "./gameUtils";
import GameHeader, { type ThemeMode } from "../components/GameHeader";
import { playGameSound } from "./gameSounds";

type Phase = "setup" | "passing" | "discussion" | "result";

interface SpyRound {
  word: string;
  spies: number[];
  players: number;
  playerNames: string[];
  duration: number;
}

interface SpyGameProps {
  onBack: () => void;
  theme: ThemeMode;
  muted: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
}

export default function SpyGame({ onBack, theme, muted, onToggleTheme, onToggleMute }: SpyGameProps) {
  const [players, setPlayers] = useState(5);
  const [playerNames, setPlayerNames] = useState(() => Array.from({ length: 5 }, () => ""));
  const [spyCount, setSpyCount] = useState(1);
  const [category, setCategory] = useState<SpyCategory>("random");
  const [duration, setDuration] = useState(3);
  const [phase, setPhase] = useState<Phase>("setup");
  const [round, setRound] = useState<SpyRound | null>(null);
  const [playerIndex, setPlayerIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [timerRunning, setTimerRunning] = useState(false);
  const playerNamesComplete = playerNames.length === players && playerNames.every((name) => name.trim().length > 0);

  useEffect(() => {
    if (phase !== "discussion" || !timerRunning || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((remaining) => {
        if (remaining === 11) playGameSound(muted, "tick");
        if (remaining <= 1) {
          playGameSound(muted, "finish");
          setTimerRunning(false);
          return 0;
        }
        return remaining - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, timerRunning, secondsLeft, muted]);

  const startRound = () => {
    if (!playerNamesComplete) return;
    playGameSound(muted);
    const spyPlayers = shuffle(Array.from({ length: players }, (_, index) => index + 1)).slice(0, spyCount);
    setRound({
      word: getSpyWord(category),
      spies: spyPlayers,
      players,
      playerNames: playerNames.map((name) => name.trim()),
      duration: duration * 60,
    });
    setPlayerIndex(1);
    setRevealed(false);
    setSecondsLeft(duration * 60);
    setTimerRunning(false);
    setPhase("passing");
  };

  const advancePlayer = () => {
    setRevealed(false);
    if (round && playerIndex >= round.players) {
      setSecondsLeft(round.duration);
      setPhase("discussion");
      return;
    }
    setPlayerIndex((current) => current + 1);
  };

  const formattedTime = `${Math.floor(secondsLeft / 60).toString().padStart(2, "0")}:${(secondsLeft % 60).toString().padStart(2, "0")}`;

  return (
    <main className="game-page" dir="rtl">
      <GameHeader
        title="مافيا"
        icon="mafia"
        rules="اختاروا عدد اللاعبين وأدخلوا أسماءهم، ثم مرّروا الهاتف ليعرف كل لاعب دوره. يعرف اللاعبون العاديون الكلمة السرية، بينما يحاول أفراد المافيا اكتشافها دون أن يُكشفوا. ناقشوا قبل انتهاء المؤقت ثم اكشفوا الأدوار."
        onBack={onBack}
        theme={theme}
        muted={muted}
        onToggleTheme={onToggleTheme}
        onToggleMute={onToggleMute}
      />

      <div className="game-content spy-theme">
        <div className="game-heading">
          <span className="eyebrow">لعبة جماعية · تمرير الهاتف</span>
          <h1>{phase === "setup" ? "من المافيا؟" : phase === "passing" ? "مرّر الهاتف" : phase === "discussion" ? "وقت النقاش" : "انتهى النقاش"}</h1>
          <p>اكتشفوا أفراد المافيا قبل أن يكشفوا الكلمة السرية.</p>
        </div>

        {phase === "setup" && (
          <section className="panel setup-panel">
            <div className="field-group">
              <label htmlFor="spy-players">عدد اللاعبين</label>
              <div className="stepper">
                <button
                  type="button"
                  onClick={() => {
                    const count = Math.max(3, players - 1);
                    setPlayers(count);
                    setPlayerNames((names) => Array.from({ length: count }, (_, index) => names[index] ?? ""));
                  }}
                  aria-label="تقليل اللاعبين"
                >−</button>
                <strong id="spy-players">{players} لاعبين</strong>
                <button
                  type="button"
                  onClick={() => {
                    const count = Math.min(10, players + 1);
                    setPlayers(count);
                    setPlayerNames((names) => Array.from({ length: count }, (_, index) => names[index] ?? ""));
                  }}
                  aria-label="زيادة اللاعبين"
                >+</button>
              </div>
              <span className="field-hint">من 3 إلى 10 لاعبين</span>
            </div>

            <div className="field-group">
              <span className="quiz-label">أسماء اللاعبين</span>
              <div className="team-name-fields">
                {playerNames.map((name, index) => (
                  <label className="team-name-field" key={index}>
                    <span className="quiz-label">اللاعب {index + 1}</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(event) => {
                        const value = event.target.value;
                        setPlayerNames((names) => names.map((currentName, nameIndex) => nameIndex === index ? value : currentName));
                      }}
                      placeholder={`اكتب اسم اللاعب ${index + 1}`}
                      maxLength={20}
                      autoComplete="off"
                      required
                    />
                  </label>
                ))}
              </div>
              {!playerNamesComplete && <span className="field-hint">اكتبوا اسم كل لاعب قبل بدء الجولة.</span>}
            </div>

            <div className="field-group">
              <label htmlFor="spy-count">عدد أفراد المافيا</label>
              <div className="option-row" id="spy-count">
                {[1, 2].map((count) => (
                  <button key={count} type="button" className={`option-button ${spyCount === count ? "selected" : ""}`} onClick={() => setSpyCount(count)}>
                    {count === 1 ? "فرد واحد" : "فردان"}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="spy-category">فئة الكلمة</label>
              <select id="spy-category" className="select-control" value={category} onChange={(event) => setCategory(event.target.value as SpyCategory)}>
                {(Object.keys(spyCategoryLabels) as SpyCategory[]).map((key) => <option key={key} value={key}>{spyCategoryLabels[key]}</option>)}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="spy-duration">مدة النقاش</label>
              <select id="spy-duration" className="select-control" value={duration} onChange={(event) => setDuration(Number(event.target.value))}>
                {[1, 2, 3, 4, 5].map((minute) => <option key={minute} value={minute}>{minute} {minute === 1 ? "دقيقة" : "دقائق"}</option>)}
              </select>
            </div>

            <button type="button" className="primary-button" onClick={startRound} disabled={!playerNamesComplete}>ابدأ الجولة <span>←</span></button>
          </section>
        )}

        {phase === "passing" && round && (
          <section className="panel pass-panel">
            <span className="step-indicator">دور {round.playerNames[playerIndex - 1]} · {playerIndex} من {round.players}</span>
            {!revealed ? (
              <button type="button" className="reveal-card" onClick={() => { playGameSound(muted); setRevealed(true); }}>
                <span className="reveal-lock">✦</span>
                <strong>مرّر الهاتف إلى {round.playerNames[playerIndex - 1]}</strong>
                <small>تأكد أن بقية اللاعبين لا ينظرون إلى الشاشة</small>
              </button>
            ) : (
              <div className={`role-card ${round.spies.includes(playerIndex) ? "spy-role" : ""}`} aria-live="polite">
                <span>{round.spies.includes(playerIndex) ? `دورك يا ${round.playerNames[playerIndex - 1]}` : `الكلمة السرية يا ${round.playerNames[playerIndex - 1]}`}</span>
                <strong>{round.spies.includes(playerIndex) ? "أنت من المافيا!" : round.word}</strong>
                <small>{round.spies.includes(playerIndex) ? "حاول ألا تُكشف، واكتشف الكلمة." : "احفظها ولا تخبر أحداً بها."}</small>
              </div>
            )}
            {revealed && (
              <button type="button" className="primary-button" onClick={advancePlayer}>
                {playerIndex >= round.players ? "إخفاء وبدء النقاش" : `إخفاء وتمرير إلى ${round.playerNames[playerIndex]}`} <span>←</span>
              </button>
            )}
          </section>
        )}

        {phase === "discussion" && round && (
          <section className="panel discussion-panel">
            <div className={`timer-display ${secondsLeft === 0 ? "timer-ended" : ""}`} aria-live="polite">{formattedTime}</div>
            <p>تبادلوا الأسئلة وحاولوا معرفة من لا يعرف الكلمة.</p>
            {secondsLeft === 0 && <span className="timer-message">انتهى الوقت! حان وقت التخمين.</span>}
            <div className="button-stack">
              <button type="button" className="primary-button" disabled={secondsLeft === 0} onClick={() => setTimerRunning((running) => !running)}>
                {timerRunning ? "إيقاف المؤقت مؤقتاً" : secondsLeft === 0 ? "انتهى المؤقت" : "بدء المؤقت"}
                <span>{timerRunning ? "Ⅱ" : "▶"}</span>
              </button>
              <button type="button" className="secondary-button" onClick={() => { playGameSound(muted, "finish"); setTimerRunning(false); setPhase("result"); }}>كشف هوية المافيا</button>
            </div>
          </section>
        )}

        {phase === "result" && round && (
          <section className="panel result-panel">
            <span className="result-sparkle">✦</span>
            <span className="eyebrow">الكلمة كانت</span>
            <strong className="result-word">{round.word}</strong>
            <p>{round.spies.length === 1 ? "فرد المافيا هو اللاعب:" : "فردا المافيا هما اللاعبان:"}</p>
            <div className="spy-player-list">{round.spies.map((spy) => <span key={spy}>{round.playerNames[spy - 1]}</span>)}</div>
            <button type="button" className="primary-button" onClick={() => setPhase("setup")}>جولة جديدة <span>↻</span></button>
          </section>
        )}
        <p className="game-footnote">لا تحتاجون حساباً — يكفي هاتف واحد ورفقة حلوة.</p>
      </div>
    </main>
  );
}
