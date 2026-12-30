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
  const [playerCount, setPlayerCount] = useState(4);
  const [playerNames, setPlayerNames] = useState(() => Array.from({ length: 4 }, () => ""));
  const [votes, setVotes] = useState<number[]>([]);
  const current = questions[questionIndex];
  const playersReady = playerNames.length === playerCount && playerNames.every((name) => name.trim().length > 0);
  const votingComplete = votes.length === playerCount;
  const firstVotes = votes.filter((vote) => vote === 0).length;
  const secondVotes = votes.length - firstVotes;
  const firstPercent = votingComplete ? Math.round((firstVotes / playerCount) * 100) : 0;
  const secondPercent = 100 - firstPercent;

  const nextQuestion = () => {
    playGameSound(muted);
    if (questionIndex + 1 >= questions.length) {
      setQuestions(shuffle(wouldYouRatherQuestions));
      setQuestionIndex(0);
    } else {
      setQuestionIndex((index) => index + 1);
    }
    setVotes([]);
  };

  const castVote = (optionIndex: number) => {
    if (!playersReady || votingComplete) return;
    playGameSound(muted, "success");
    setVotes((currentVotes) => currentVotes.length < playerCount
      ? [...currentVotes, optionIndex]
      : currentVotes);
  };

  return (
    <main className="game-page" dir="rtl">
      <GameHeader
        title="لو خيروك؟"
        icon="choice"
        rules="حددوا عدد اللاعبين واكتبوا أسماءهم، ثم مرروا الهاتف ليصوّت كل لاعب بدوره. شاركوا النتيجة وناقشوا اختياراتكم."
        onBack={onBack}
        theme={theme}
        muted={muted}
        onToggleTheme={onToggleTheme}
        onToggleMute={onToggleMute}
      />

      <div className="game-content choice-theme">
        {current && (
          <>
            <section className="choice-player-setup" aria-label="إعدادات التصويت الجماعي">
              <div className="choice-player-heading">
                <strong>كم عدد اللاعبين؟</strong>
                <span>من ٢ إلى ١٠</span>
              </div>
              <div className="choice-player-counts">
                {Array.from({ length: 9 }, (_, index) => index + 2).map((count) => (
                  <button
                    key={count}
                    type="button"
                    className={`choice-player-count ${playerCount === count ? "is-active" : ""}`}
                    onClick={() => {
                      setPlayerCount(count);
                      setPlayerNames((names) => Array.from({ length: count }, (_, index) => names[index] ?? ""));
                      setVotes([]);
                    }}
                    disabled={votes.length > 0 && !votingComplete}
                    aria-pressed={playerCount === count}
                  >
                    {count}
                  </button>
                ))}
              </div>
              <div className="choice-player-names">
                {playerNames.map((name, index) => (
                  <label key={index} className="photo-field choice-player-field" htmlFor={`choice-player-${index + 1}`}>
                    <span>اسم اللاعب {index + 1}</span>
                    <input
                      id={`choice-player-${index + 1}`}
                      value={name}
                      onChange={(event) => {
                        const value = event.target.value;
                        setPlayerNames((names) => names.map((currentName, nameIndex) => nameIndex === index ? value : currentName));
                      }}
                      placeholder="اكتب الاسم"
                      maxLength={20}
                      autoComplete="nickname"
                      disabled={votes.length > 0}
                      aria-required="true"
                    />
                  </label>
                ))}
              </div>
              <p>اكتبوا أسماء اللاعبين ليظهر اسم صاحب الدور أثناء التصويت.</p>
            </section>

            <section className="choice-board" aria-label="سؤال لو خيروك">
              <header className="choice-board-heading">
                <h1>لو خيروك؟</h1>
                <span className="choice-board-underline" aria-hidden="true" />
              </header>
              <div className="question-count">
                السؤال {questionIndex + 1} <span>من {questions.length}</span>
              </div>
              <div className={`choice-turn ${votingComplete ? "choice-turn-complete" : ""}`} aria-live="polite">
                {votingComplete
                  ? "اكتمل التصويت! شوفوا رأي المجموعة 🎉"
                  : playersReady
                    ? `دور ${playerNames[votes.length].trim()} · ${votes.length + 1} من ${playerCount}`
                    : "اكتبوا أسماء اللاعبين للبدء"}
              </div>
              <div className="choice-grid" role="group" aria-label="خيارات السؤال">
                <span className="choice-divider" aria-hidden="true" />
                {[
                  { option: current.first, emoji: current.firstEmoji },
                  { option: current.second, emoji: current.secondEmoji },
                ].map(({ option, emoji }, index) => (
                  <button
                    key={option}
                    type="button"
                    className={`choice-card choice-${index + 1} ${votingComplete && firstVotes !== secondVotes && (index === 0 ? firstVotes > secondVotes : secondVotes > firstVotes) ? "choice-selected" : ""}`}
                    onClick={() => castVote(index)}
                    disabled={votingComplete || !playersReady}
                    aria-pressed={votingComplete && (index === 0 ? firstVotes > secondVotes : secondVotes > firstVotes)}
                  >
                    <span className="choice-overline">الخيار {index === 0 ? "الأول" : "الثاني"}</span>
                    <strong>{option}</strong>
                    <span className="choice-illustration" aria-hidden="true">{emoji}</span>
                    {votingComplete && (
                      <span className="vote-result">
                        <span className="vote-bar"><i style={{ width: `${index === 0 ? firstPercent : secondPercent}%` }} /></span>
                        <b>{index === 0 ? firstVotes : secondVotes} من {playerCount} · {index === 0 ? firstPercent : secondPercent}%</b>
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </section>
            {votingComplete && (
              <div className="choice-feedback" aria-live="polite">
                <p>
                  {firstVotes === secondVotes
                    ? <>تعادل! كل خيار حصل على <strong>{firstVotes} أصوات</strong>.</>
                    : <>أغلبكم اختار <strong>{firstVotes > secondVotes ? current.first : current.second}</strong>، بفارق {Math.abs(firstVotes - secondVotes)} صوت.</>}
                </p>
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
