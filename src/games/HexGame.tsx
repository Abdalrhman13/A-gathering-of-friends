import { useState } from "react";
import GameHeader, { type ThemeMode } from "../components/GameHeader";
import QuestionImage from "../components/QuestionImage";
import { hexQuestions } from "../data/hexQuestions";
import { playGameSound } from "./gameSounds";
import { shuffle } from "./gameUtils";

interface HexGameProps {
  onBack: () => void;
  theme: ThemeMode;
  muted: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
}

type Team = "team1" | "team2";
type TeamColor = "blue" | "green";

interface HexCell {
  value: number;
  owner: Team | null;
  blocked: boolean;
}

function createBoard(): HexCell[] {
  return shuffle([
    ...Array.from({ length: 12 }, () => 200),
    ...Array.from({ length: 12 }, () => 400),
    ...Array.from({ length: 12 }, () => 600),
  ]).map((value) => ({ value, owner: null, blocked: false }));
}

export default function HexGame({ onBack, theme, muted, onToggleTheme, onToggleMute }: HexGameProps) {
  const [board, setBoard] = useState(createBoard);
  const [questions, setQuestions] = useState(() => shuffle(hexQuestions));
  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentTeam, setCurrentTeam] = useState<Team>("team1");
  const [team1Name, setTeam1Name] = useState("");
  const [team2Name, setTeam2Name] = useState("");
  const [team1Color, setTeam1Color] = useState<TeamColor>("blue");
  const [setup, setSetup] = useState(true);
  const [disableMode, setDisableMode] = useState(false);
  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");

  const team2Color: TeamColor = team1Color === "blue" ? "green" : "blue";
  const team1Score = board.reduce((score, cell) => score + (cell.owner === "team1" ? cell.value : 0), 0);
  const team2Score = board.reduce((score, cell) => score + (cell.owner === "team2" ? cell.value : 0), 0);
  const gameOver = !setup && board.every((cell) => cell.owner !== null || cell.blocked);
  const question = questions[questionIndex];
  const activeCell = selectedCell === null ? null : board[selectedCell];
  const team1Label = team1Name.trim() || "الفريق الأول";
  const team2Label = team2Name.trim() || "الفريق الثاني";
  const currentTeamLabel = currentTeam === "team1" ? team1Label : team2Label;

  const startGame = () => {
    if (!team1Name.trim() || !team2Name.trim() || board.every((cell) => cell.blocked)) return;
    playGameSound(muted);
    setSetup(false);
    setCurrentTeam("team1");
    setFeedback("");
    setDisableMode(false);
  };

  const newGame = () => {
    playGameSound(muted);
    setBoard(createBoard());
    setQuestions(shuffle(hexQuestions));
    setQuestionIndex(0);
    setCurrentTeam("team1");
    setSelectedCell(null);
    setFeedback("");
    setDisableMode(false);
    setSetup(true);
  };

  const handleCellClick = (index: number) => {
    const cell = board[index];
    if (setup) {
      if (disableMode && !cell.owner) {
        setBoard((currentBoard) => currentBoard.map((item, itemIndex) => (
          itemIndex === index ? { ...item, blocked: !item.blocked } : item
        )));
      }
      return;
    }
    if (cell.owner || cell.blocked || gameOver) return;
    playGameSound(muted);
    setFeedback("");
    setSelectedCell(index);
  };

  const answerQuestion = (answerIndex: number) => {
    if (selectedCell === null) return;
    const isCorrect = answerIndex === question.correctIndex;
    const nextTeam = currentTeam === "team1" ? "team2" : "team1";
    const nextTeamLabel = nextTeam === "team1" ? team1Label : team2Label;

    if (isCorrect) {
      const claimedValue = board[selectedCell].value;
      setBoard((currentBoard) => currentBoard.map((cell, index) => (
        index === selectedCell ? { ...cell, owner: currentTeam } : cell
      )));
      setFeedback(`إجابة صحيحة! ${currentTeamLabel} كسب ${claimedValue} نقطة. الدور الآن لـ${nextTeamLabel}.`);
      playGameSound(muted, "success");
    } else {
      setFeedback(`إجابة غير صحيحة. الدور الآن لـ${nextTeamLabel}.`);
      playGameSound(muted);
    }

    setCurrentTeam(nextTeam);
    setSelectedCell(null);
    if (questionIndex + 1 >= questions.length) {
      setQuestions(shuffle(hexQuestions));
      setQuestionIndex(0);
    } else {
      setQuestionIndex((index) => index + 1);
    }
  };

  return (
    <main className="game-page" dir="rtl">
      <GameHeader
        title="الخلية"
        icon="hex"
        rules="سجّلوا اسمَي الفريقين أولاً. يتناوب الفريقان سؤالاً بسؤال على اختيار خلية والإجابة عن سؤال معلومات عامة. الإجابة الصحيحة تمنح الفريق نقاط الخلية، وبعد كل إجابة ينتقل الدور للفريق الآخر. الفريق صاحب النقاط الأعلى عند امتلاء اللوحة يفوز."
        onBack={onBack}
        theme={theme}
        muted={muted}
        onToggleTheme={onToggleTheme}
        onToggleMute={onToggleMute}
      />

      <div className="game-content hex-theme">
        <div className="game-heading">
          <span className="eyebrow">تحدي معلومات · فريقان</span>
          <h1>{gameOver ? "انتهت اللعبة!" : "الخلية"}</h1>
          <p>جاوبوا صح وخذوا الخلية بلون فريقكم!</p>
        </div>

        <section className="hex-game-panel" aria-label="لعبة الخلية">
          {setup ? (
            <div className="hex-setup">
              <div className="hex-team-name-fields">
                <label className="hex-team-name-field">
                  <span>اسم الفريق الأول</span>
                  <input
                    type="text"
                    value={team1Name}
                    onChange={(event) => setTeam1Name(event.target.value)}
                    placeholder="مثال: الصقور"
                    maxLength={20}
                    autoComplete="off"
                    aria-required="true"
                  />
                </label>
                <label className="hex-team-name-field">
                  <span>اسم الفريق الثاني</span>
                  <input
                    type="text"
                    value={team2Name}
                    onChange={(event) => setTeam2Name(event.target.value)}
                    placeholder="مثال: النمور"
                    maxLength={20}
                    autoComplete="off"
                    aria-required="true"
                  />
                </label>
              </div>
              <div className="hex-team-preview">
                <span className={`hex-team-dot ${team1Color}`} />
                <strong>{team1Label}</strong>
                <span className={`hex-team-dot ${team2Color}`} />
                <strong>{team2Label}</strong>
              </div>
              <div className="hex-setup-actions">
                <button type="button" className="hex-control-button" onClick={() => setTeam1Color((color) => color === "blue" ? "green" : "blue")}>
                  <span aria-hidden="true">⇄</span> تبديل اللون
                </button>
                <button
                  type="button"
                  className={`hex-control-button ${disableMode ? "is-active" : ""}`}
                  onClick={() => setDisableMode((active) => !active)}
                  aria-pressed={disableMode}
                >
                  <span aria-hidden="true">⬡</span> {disableMode ? "اختر خلايا للتعطيل" : "تعطيل خلية"}
                </button>
              </div>
              <p className="hex-setup-hint">
                {disableMode
                  ? "اضغطوا على أي خلية لتعطيلها قبل بدء التحدي."
                  : !team1Name.trim() || !team2Name.trim()
                    ? "أدخلوا اسمَي الفريقين للانتقال إلى الأسئلة."
                    : "اختاروا الألوان، ويمكنكم تعطيل خلايا قبل بداية اللعب."}
              </p>
              <button
                type="button"
                className="primary-button hex-start-button"
                onClick={startGame}
                disabled={!team1Name.trim() || !team2Name.trim() || board.every((cell) => cell.blocked)}
              >
                العبوا الخلية <span>←</span>
              </button>
            </div>
          ) : (
            <>
              <div className={`team-turn-banner ${gameOver ? "" : currentTeam === "team1" ? "team-a" : "team-b"}`} role="status" aria-live="polite">
                {gameOver ? "النتيجة النهائية" : `دوركم الآن يا ${currentTeamLabel}!`}
              </div>
              <div className="hex-scoreboard" aria-live="polite">
                <div className={`hex-score-card ${currentTeam === "team1" && !gameOver ? "is-turn" : ""}`}>
                  <span className={`hex-team-dot ${team1Color}`} />
                  <span>{team1Label}</span>
                  <strong>{team1Score}</strong>
                </div>
                <div className={`hex-score-card ${currentTeam === "team2" && !gameOver ? "is-turn" : ""}`}>
                  <span className={`hex-team-dot ${team2Color}`} />
                  <span>{team2Label}</span>
                  <strong>{team2Score}</strong>
                </div>
              </div>
            </>
          )}

          <div className="hex-board" role="group" aria-label="لوحة الخلايا">
            {Array.from({ length: 6 }, (_, row) => (
              <div className="hex-row" key={row}>
                {board.slice(row * 6, row * 6 + 6).map((cell, column) => {
                  const index = row * 6 + column;
                  const color = cell.owner === "team1" ? team1Color : cell.owner === "team2" ? team2Color : "";
                  const label = cell.blocked
                    ? `خلية ${cell.value} نقطة، معطلة`
                    : cell.owner
                      ? `خلية ${cell.value} نقطة، استحوذ عليها ${cell.owner === "team1" ? team1Label : team2Label}`
                      : `خلية بقيمة ${cell.value} نقطة`;
                  return (
                    <button
                      type="button"
                      className={`hex-cell ${color ? `owned-${color}` : ""} ${cell.blocked ? "is-blocked" : ""}`}
                      key={index}
                      onClick={() => handleCellClick(index)}
                      disabled={setup ? !disableMode : cell.blocked || Boolean(cell.owner) || gameOver}
                      aria-label={label}
                    >
                      <span>{cell.blocked ? "×" : cell.value}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {!setup && !gameOver && (
            <p className="hex-board-hint">اضغطوا على خلية لاختيار سؤالها. الإجابة الصحيحة تكسب قيمتها.</p>
          )}
          {feedback && <p className="hex-feedback" role="status">{feedback}</p>}
          {gameOver && (
            <div className="hex-finish" role="status">
              <strong>{team1Score === team2Score ? "تعادل!" : `فاز ${team1Score > team2Score ? team1Label : team2Label}!`}</strong>
              <p>النتيجة: {team1Score} — {team2Score}</p>
              <button type="button" className="primary-button" onClick={newGame}>لعبة جديدة <span>↻</span></button>
            </div>
          )}
          {!setup && !gameOver && (
            <button type="button" className="secondary-button hex-new-game" onClick={newGame}>إنهاء وبدء لعبة جديدة</button>
          )}
        </section>
      </div>

      {activeCell && (
        <div className="hex-question-backdrop">
          <section className="hex-question-dialog" role="dialog" aria-modal="true" aria-labelledby="hex-question-title">
            <div className={`team-turn-banner ${currentTeam === "team1" ? "team-a" : "team-b"}`} role="status" aria-live="polite">
              دوركم الآن يا {currentTeamLabel}!
            </div>
            <span className="eyebrow">{activeCell.value} نقطة</span>
            <div className="quiz-question-card hex-question-card">
              <QuestionImage
                key={question.question}
                src={question.image}
                alt={question.imageAlt ?? question.question}
                fallback={question.imageFallback ?? "🌍"}
              />
              <h2 id="hex-question-title" className="quiz-question">{question.question}</h2>
            </div>
            <div className="hex-answer-grid">
              {question.answers.map((answer, index) => (
                <button className="quiz-answer" type="button" key={answer} onClick={() => answerQuestion(index)}>
                  <span>{answer}</span>
                </button>
              ))}
            </div>
            <button type="button" className="hex-cancel-button" onClick={() => setSelectedCell(null)}>إلغاء السؤال</button>
          </section>
        </div>
      )}
    </main>
  );
}
