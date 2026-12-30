import { useEffect, useRef, useState } from "react";
import GameHeader, { type ThemeMode } from "../components/GameHeader";

interface PhotoChallengeGameProps {
  onBack: () => void;
  theme: ThemeMode;
  muted: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
}

interface PhotoCategory {
  id: string;
  label: string;
  emoji: string;
}

interface PhotoCard {
  id: string;
  name: string;
  emoji: string;
}

type HistoryEntry =
  | { type: "answer"; question: string; askerName: string; answererName: string; answer: boolean }
  | { type: "wrong_guess" | "correct_guess"; playerName: string; cardName: string };

interface PhotoRoom {
  code: string;
  token: string;
  role: "host" | "guest";
  phase: "waiting" | "playing" | "finished";
  category: string;
  categoryId: string;
  playerName: string;
  opponentName: string | null;
  opponentConnected: boolean;
  yourCard: PhotoCard;
  isYourTurn: boolean;
  pendingQuestion: {
    question: string;
    askerName: string;
    answererName: string;
    youAreAsker: boolean;
  } | null;
  history: HistoryEntry[];
  guessCards: PhotoCard[];
  result: {
    winnerName: string;
    hostCard: PhotoCard;
    guestCard: PhotoCard;
  } | null;
}

type ServerMessage =
  | { type: "config"; categories: PhotoCategory[] }
  | { type: "room_state"; room: PhotoRoom }
  | { type: "room_closed"; message: string }
  | { type: "error"; code: string; message: string };

interface SavedSession {
  code: string;
  token: string;
}

const sessionKey = "photo-challenge-session";

function getSocketUrl() {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/game-ws`;
}

function readSavedSession(): SavedSession | null {
  try {
    const saved = window.sessionStorage.getItem(sessionKey);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as Partial<SavedSession>;
    return typeof parsed.code === "string" && typeof parsed.token === "string"
      ? { code: parsed.code, token: parsed.token }
      : null;
  } catch (error) {
    console.warn("تعذرت قراءة بيانات استعادة جلسة تحدي الصور.", error);
    return null;
  }
}

function saveSession(room: PhotoRoom, onError: () => void) {
  try {
    window.sessionStorage.setItem(sessionKey, JSON.stringify({ code: room.code, token: room.token }));
  } catch (error) {
    console.error("تعذر حفظ جلسة تحدي الصور لهذا التبويب.", error);
    onError();
  }
}

function clearSavedSession() {
  try {
    window.sessionStorage.removeItem(sessionKey);
  } catch (error) {
    console.warn("تعذر حذف بيانات جلسة تحدي الصور.", error);
  }
}

export default function PhotoChallengeGame({
  onBack,
  theme,
  muted,
  onToggleTheme,
  onToggleMute,
}: PhotoChallengeGameProps) {
  const socketRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [categories, setCategories] = useState<PhotoCategory[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [roomCode, setRoomCode] = useState(() => new URLSearchParams(window.location.search).get("photoRoom")?.toUpperCase() ?? "");
  const [room, setRoom] = useState<PhotoRoom | null>(null);
  const [notice, setNotice] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [guessCardId, setGuessCardId] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let stopped = false;
    let retryTimer = 0;

    const connect = () => {
      if (stopped) return;
      const socket = new WebSocket(getSocketUrl());
      socketRef.current = socket;

      socket.onopen = () => {
        setConnected(true);
        const saved = readSavedSession();
        if (saved) socket.send(JSON.stringify({ type: "rejoin_room", ...saved }));
      };

      socket.onmessage = (event) => {
        let message: ServerMessage;
        try {
          message = JSON.parse(String(event.data)) as ServerMessage;
        } catch (error) {
          console.error("وصلت رسالة غير صالحة من خادم تحدي الصور.", error);
          setNotice("تعذر قراءة استجابة الخادم. حاول تحديث الصفحة.");
          return;
        }

        if (message.type === "config") {
          setCategories(message.categories);
          setCategoryId((current) => current || message.categories[0]?.id || "");
          return;
        }
        if (message.type === "room_state") {
          setRoom(message.room);
          setRoomCode(message.room.code);
          setPlayerName(message.room.playerName);
          setCategoryId(message.room.categoryId);
          setBusy(false);
          setNotice("");
          saveSession(message.room, () => setNotice("تعذر حفظ الجلسة لاستعادتها بعد تحديث الصفحة."));
          return;
        }
        if (message.type === "room_closed") {
          setRoom(null);
          setBusy(false);
          clearSavedSession();
          setNotice(message.message);
          return;
        }
        setBusy(false);
        setNotice(message.message);
        if (message.code === "session_not_found") {
          setRoom(null);
          clearSavedSession();
        }
      };

      socket.onerror = (error) => {
        console.error("تعذر الاتصال بخادم تحدي الصور.", error);
        setConnected(false);
      };

      socket.onclose = () => {
        if (socketRef.current === socket) socketRef.current = null;
        setConnected(false);
        if (!stopped) retryTimer = window.setTimeout(connect, 2500);
      };
    };

    connect();
    return () => {
      stopped = true;
      window.clearTimeout(retryTimer);
      socketRef.current?.close();
      socketRef.current = null;
    };
  }, []);

  const sendMessage = (message: Record<string, string | boolean>) => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      setNotice("الاتصال بالخادم غير جاهز. انتظر لحظة ثم حاول مجدداً.");
      return false;
    }
    socket.send(JSON.stringify(message));
    return true;
  };

  const createRoom = () => {
    if (!playerName.trim()) {
      setNotice("اكتب اسمك قبل إنشاء اللعبة.");
      return;
    }
    if (!categoryId) {
      setNotice("اختر فئة للصور.");
      return;
    }
    setBusy(true);
    setNotice("");
    sendMessage({ type: "create_room", name: playerName.trim(), category: categoryId });
  };

  const joinRoom = () => {
    const code = roomCode.replace(/[^A-Z0-9]/gi, "").toUpperCase();
    if (!playerName.trim()) {
      setNotice("اكتب اسمك قبل الانضمام.");
      return;
    }
    if (code.length !== 6) {
      setNotice("رمز اللعبة يتكون من ٦ أحرف أو أرقام.");
      return;
    }
    setBusy(true);
    setNotice("");
    sendMessage({ type: "join_room", name: playerName.trim(), code });
  };

  const askQuestion = () => {
    if (!questionText.trim()) {
      setNotice("اكتب سؤالاً يمكن الإجابة عنه بنعم أو لا.");
      return;
    }
    if (sendMessage({ type: "ask_question", question: questionText.trim() })) setQuestionText("");
  };

  const guess = () => {
    if (!guessCardId) {
      setNotice("اختر صورة قبل التخمين.");
      return;
    }
    sendMessage({ type: "guess", cardId: guessCardId });
  };

  const answerQuestion = (answer: boolean) => {
    sendMessage({ type: "answer_question", answer });
  };

  const inviteLink = room
    ? `${window.location.origin}${window.location.pathname}?photoRoom=${encodeURIComponent(room.code)}`
    : "";

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("تعذر نسخ رابط دعوة تحدي الصور.", error);
      setNotice("تعذر نسخ الرابط؛ شارك رمز اللعبة يدوياً.");
    }
  };

  const leaveRoom = () => {
    sendMessage({ type: "leave_room" });
    setRoom(null);
    setBusy(false);
    setNotice("");
    clearSavedSession();
    const url = new URL(window.location.href);
    url.searchParams.delete("photoRoom");
    window.history.replaceState(null, "", url);
  };

  const opponentConnected = Boolean(room?.opponentConnected);

  return (
    <main className="game-page" dir="rtl">
      <GameHeader
        title="تحدي الصور"
        icon="photo"
        rules="واحد ضد واحد! كل لاعب يرى بطاقته السرية فقط، ويسأل منافسه أسئلة إجابتها نعم أو لا. بعد الإجابة ينتقل الدور للاعب الآخر. في دورك يمكنك تخمين بطاقة المنافس؛ أول من يخمنها يفوز وتنكشف البطاقتان."
        onBack={onBack}
        theme={theme}
        muted={muted}
        onToggleTheme={onToggleTheme}
        onToggleMute={onToggleMute}
      />

      <div className="game-content photo-challenge-theme">
        <div className="game-heading">
          <span className="eyebrow">واحد ضد واحد · تحدي التخمين</span>
          <h1>تحدي الصور</h1>
          <p>خمّن صورة منافسك السرية قبل أن يخمّن صورتك!</p>
        </div>

        <section className="photo-challenge-panel" aria-label="تحدي الصور">
          <div className={`photo-connection ${connected ? "is-connected" : ""}`} role="status">
            <span />
            {connected ? "متصل بخادم اللعبة" : "جارٍ الاتصال بخادم اللعبة…"}
          </div>

          {!room ? (
            <div className="photo-lobby">
              <label className="photo-field">
                <span>اسمك في اللعبة</span>
                <input
                  value={playerName}
                  onChange={(event) => setPlayerName(event.target.value)}
                  placeholder="اكتب اسمك"
                  maxLength={20}
                  autoComplete="nickname"
                />
              </label>

              <label className="photo-field">
                <span>فئة الصور</span>
                <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} disabled={!categories.length}>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.emoji} {category.label}</option>
                  ))}
                </select>
              </label>

              <button type="button" className="primary-button photo-action-button" onClick={createRoom} disabled={!connected || busy}>
                {busy ? "جارٍ إنشاء اللعبة…" : "إنشاء لعبة جديدة"} <span>✦</span>
              </button>

              <div className="photo-lobby-divider"><span>أو انضم إلى منافسك</span></div>
              <label className="photo-field">
                <span>رمز اللعبة</span>
                <input
                  value={roomCode}
                  onChange={(event) => setRoomCode(event.target.value.replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 6))}
                  placeholder="مثال: A7K2QP"
                  maxLength={6}
                  autoComplete="off"
                  dir="ltr"
                />
              </label>
              <button type="button" className="secondary-button photo-action-button" onClick={joinRoom} disabled={!connected || busy}>
                دخول إلى لعبة بالكود <span>↗</span>
              </button>
              <p className="photo-lobby-footnote">لا تحتاجون إلى حساب. أنشئ لعبة وشارك الرمز مع منافسك.</p>
            </div>
          ) : (
            <div className="photo-room">
              <div className="photo-room-topline">
                <span>{room.category}</span>
                <button type="button" className="photo-leave-button" onClick={leaveRoom}>إنهاء الجلسة</button>
              </div>

              {room.phase === "waiting" && (
                <div className="photo-waiting">
                  <span className="photo-waiting-icon">✉</span>
                  <h2>شارك الرمز مع منافسك</h2>
                  <p>عندما ينضم، ستبدأ اللعبة وتظهر لكل منكما بطاقته السرية.</p>
                  <div className="photo-room-code" dir="ltr">{room.code}</div>
                  <button type="button" className="primary-button photo-action-button" onClick={copyInvite}>
                    {copied ? "تم نسخ رابط الدعوة!" : "نسخ رابط الدعوة"} <span>↗</span>
                  </button>
                </div>
              )}

              {room.phase !== "waiting" && (
                <>
                  <div className="photo-player-bar">
                    <span>{room.playerName}</span>
                    <b>VS</b>
                    <span>{room.opponentName ?? "المنافس"}</span>
                  </div>

                  <div className="photo-secret-card">
                    <span>بطاقتك السرية — لا تكشفها لمنافسك</span>
                    <div className="photo-card-picture" aria-label={room.yourCard.name}>{room.yourCard.emoji}</div>
                    <strong>{room.yourCard.name}</strong>
                  </div>

                  {room.phase === "playing" && !opponentConnected && (
                    <p className="photo-waiting-message" role="status">انقطع اتصال المنافس؛ ننتظر عودته للمتابعة.</p>
                  )}

                  {room.phase === "playing" && room.pendingQuestion && (
                    <div className="quiz-question-card photo-question-box">
                      <span>{room.pendingQuestion.youAreAsker ? "سؤالك للمنافس" : `سؤال ${room.pendingQuestion.askerName}`}</span>
                      <strong>{room.pendingQuestion.question}</strong>
                      {room.pendingQuestion.youAreAsker ? (
                        <p>بانتظار إجابة منافسك بنعم أو لا…</p>
                      ) : (
                        <div className="photo-answer-actions">
                          <button className="quiz-answer" type="button" onClick={() => answerQuestion(true)} disabled={!connected}>
                            <span>نعم</span>
                          </button>
                          <button className="quiz-answer" type="button" onClick={() => answerQuestion(false)} disabled={!connected}>
                            <span>لا</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {room.phase === "playing" && !room.pendingQuestion && (
                    <div className="photo-turn-panel">
                      {room.isYourTurn && opponentConnected ? (
                        <>
                          <h2>دورك يا {room.playerName}</h2>
                          <label className="photo-field">
                            <span>اسأل سؤالاً إجابته نعم أو لا</span>
                            <input
                              value={questionText}
                              onChange={(event) => setQuestionText(event.target.value)}
                              onKeyDown={(event) => {
                                if (event.key === "Enter") askQuestion();
                              }}
                              placeholder="مثلاً: هل تعيش في الماء؟"
                              maxLength={140}
                            />
                          </label>
                          <button type="button" className="primary-button photo-action-button" onClick={askQuestion} disabled={!connected}>
                            إرسال السؤال <span>↗</span>
                          </button>
                          <div className="photo-guess-row">
                            <label className="photo-field">
                              <span>أو خمّن صورة منافسك</span>
                              <select value={guessCardId} onChange={(event) => setGuessCardId(event.target.value)}>
                                <option value="">اختر صورة…</option>
                                {room.guessCards.map((card) => (
                                  <option key={card.id} value={card.id}>{card.emoji} {card.name}</option>
                                ))}
                              </select>
                            </label>
                            <button type="button" className="photo-guess-button" onClick={guess} disabled={!connected || !guessCardId}>خمّن</button>
                          </div>
                        </>
                      ) : (
                        <p className="photo-waiting-message" role="status">
                          {opponentConnected ? `دور ${room.opponentName} الآن؛ انتظر سؤاله أو تخمينه.` : "ننتظر اتصال المنافس…"}
                        </p>
                      )}
                    </div>
                  )}

                  {room.phase === "finished" && room.result && (
                    <div className="photo-result" role="status">
                      <span className="photo-result-spark">🏆</span>
                      <h2>فاز {room.result.winnerName}!</h2>
                      <p>انكشفت البطاقتان السرّيتان:</p>
                      <div className="photo-revealed-cards">
                        <div><span>{room.result.hostCard.emoji}</span><strong>{room.result.hostCard.name}</strong></div>
                        <div><span>{room.result.guestCard.emoji}</span><strong>{room.result.guestCard.name}</strong></div>
                      </div>
                      <button type="button" className="primary-button photo-action-button" onClick={leaveRoom}>العودة إلى البداية <span>↻</span></button>
                    </div>
                  )}

                  {room.history.length > 0 && (
                    <ol className="photo-history" aria-label="سجل الجولة">
                      {room.history.map((entry, index) => (
                        <li key={`${entry.type}-${index}`}>
                          {entry.type === "answer"
                            ? <><span>{entry.askerName} سأل: {entry.question}</span><strong>{entry.answer ? "نعم" : "لا"} · {entry.answererName}</strong></>
                            : <><span>{entry.playerName} خمّن {entry.cardName}</span><strong>{entry.type === "correct_guess" ? "إجابة صحيحة" : "إجابة خاطئة"}</strong></>}
                        </li>
                      ))}
                    </ol>
                  )}
                </>
              )}
            </div>
          )}

          {notice && <p className="photo-notice" role="alert">{notice}</p>}
        </section>
      </div>
    </main>
  );
}
