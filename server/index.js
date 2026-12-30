import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";
import { WebSocketServer, WebSocket } from "ws";
import { photoCategories } from "./photoCards.js";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const distRoot = resolve(projectRoot, "dist");
const rooms = new Map();
const categoriesById = new Map(photoCategories.map((category) => [category.id, category]));
const codeCharacters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const mimeTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".webmanifest", "application/manifest+json; charset=utf-8"],
  [".woff2", "font/woff2"],
]);

function send(socket, payload) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  }
}

function sendError(socket, code, message) {
  send(socket, { type: "error", code, message });
}

function cleanText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, maxLength);
}

function createRoomCode() {
  let code;
  do {
    code = Array.from(randomBytes(6), (byte) => codeCharacters[byte % codeCharacters.length]).join("");
  } while (rooms.has(code));
  return code;
}

function getPlayers(room) {
  return [room.host, room.guest].filter(Boolean);
}

function findPlayer(room, token) {
  return getPlayers(room).find((player) => player.token === token);
}

function opponentOf(room, player) {
  return getPlayers(room).find((candidate) => candidate.token !== player.token) ?? null;
}

function stateFor(room, player) {
  const opponent = opponentOf(room, player);
  const pendingQuestion = room.pending
    ? {
        question: room.pending.question,
        askerName: room.pending.asker.name,
        answererName: room.pending.answerer.name,
        youAreAsker: room.pending.asker.token === player.token,
      }
    : null;

  return {
    type: "room_state",
    room: {
      code: room.code,
      token: player.token,
      role: player.role,
      phase: room.phase,
      category: room.category.label,
      categoryId: room.category.id,
      playerName: player.name,
      opponentName: opponent?.name ?? null,
      opponentConnected: Boolean(opponent?.socket?.readyState === WebSocket.OPEN),
      yourCard: player.card,
      isYourTurn: room.phase === "playing" && !room.pending && room.currentTurn === player.role,
      pendingQuestion,
      history: room.history.slice(-12),
      guessCards: room.category.cards.map(({ id, name, emoji }) => ({ id, name, emoji })),
      result: room.phase === "finished"
        ? {
            winnerName: room.winnerName,
            hostCard: room.host.card,
            guestCard: room.guest.card,
          }
        : null,
    },
  };
}

function sendRoomState(room) {
  for (const player of getPlayers(room)) {
    if (player.socket?.readyState === WebSocket.OPEN) {
      send(player.socket, stateFor(room, player));
    }
  }
}

function removeRoom(room, reason) {
  rooms.delete(room.code);
  for (const player of getPlayers(room)) {
    if (player.socket?.readyState === WebSocket.OPEN) {
      send(player.socket, { type: "room_closed", message: reason });
      player.socket.roomCode = null;
      player.socket.playerToken = null;
    }
  }
}

function findRoomForSocket(socket) {
  if (!socket.roomCode || !socket.playerToken) return null;
  const room = rooms.get(socket.roomCode);
  if (!room || !findPlayer(room, socket.playerToken)) return null;
  return room;
}

function scheduleRoomExpiry(room) {
  const expiry = setTimeout(() => {
    const currentRoom = rooms.get(room.code);
    if (currentRoom && getPlayers(currentRoom).every((player) => !player.socket || player.socket.readyState !== WebSocket.OPEN)) {
      removeRoom(currentRoom, "انتهت صلاحية الجلسة بعد انقطاع الاتصال.");
    }
  }, 10 * 60 * 1000);
  expiry.unref();
}

function assignSocket(room, player, socket) {
  if (player.socket && player.socket !== socket && player.socket.readyState === WebSocket.OPEN) {
    player.socket.close(4001, "تم استئناف الجلسة من اتصال آخر.");
  }
  player.socket = socket;
  socket.roomCode = room.code;
  socket.playerToken = player.token;
}

function sendConfig(socket) {
  send(socket, {
    type: "config",
    categories: photoCategories.map(({ id, label, emoji }) => ({ id, label, emoji })),
  });
}

function handleCreateRoom(socket, message) {
  const name = cleanText(message.name, 20);
  const category = categoriesById.get(message.category);
  if (!name) return sendError(socket, "invalid_name", "اكتب اسمك أولاً.");
  if (!category) return sendError(socket, "invalid_category", "اختر فئة صحيحة.");
  if (socket.roomCode) return sendError(socket, "already_in_room", "أغلق جلستك الحالية أولاً.");

  const pair = [...category.cards].sort(() => Math.random() - 0.5).slice(0, 2);
  const room = {
    code: createRoomCode(),
    category,
    host: {
      token: randomBytes(24).toString("base64url"),
      role: "host",
      name,
      card: pair[0],
      socket,
    },
    guest: null,
    phase: "waiting",
    currentTurn: "host",
    pending: null,
    history: [],
    winnerName: null,
  };
  rooms.set(room.code, room);
  socket.roomCode = room.code;
  socket.playerToken = room.host.token;
  send(socket, stateFor(room, room.host));
}

function handleJoinRoom(socket, message) {
  const name = cleanText(message.name, 20);
  const code = cleanText(message.code, 8).toUpperCase();
  const room = rooms.get(code);
  if (!name) return sendError(socket, "invalid_name", "اكتب اسمك أولاً.");
  if (!room) return sendError(socket, "room_not_found", "لم نجد لعبة بهذا الرمز.");
  if (room.phase !== "waiting" || room.guest) return sendError(socket, "room_full", "هذه اللعبة ممتلئة أو بدأت بالفعل.");
  if (socket.roomCode) return sendError(socket, "already_in_room", "أغلق جلستك الحالية أولاً.");

  const guestCard = room.category.cards.find((card) => card.id !== room.host.card.id);
  if (!guestCard) return sendError(socket, "category_unavailable", "لا توجد بطاقات كافية في هذه الفئة.");
  room.guest = {
    token: randomBytes(24).toString("base64url"),
    role: "guest",
    name,
    card: guestCard,
    socket,
  };
  socket.roomCode = room.code;
  socket.playerToken = room.guest.token;
  room.phase = "playing";
  sendRoomState(room);
}

function handleRejoinRoom(socket, message) {
  const code = cleanText(message.code, 8).toUpperCase();
  const token = cleanText(message.token, 64);
  const room = rooms.get(code);
  const player = room ? findPlayer(room, token) : null;
  if (!room || !player) {
    return sendError(socket, "session_not_found", "تعذر استعادة الجلسة؛ أنشئ لعبة جديدة أو استخدم رمزاً صالحاً.");
  }
  assignSocket(room, player, socket);
  sendRoomState(room);
}

function handleAskQuestion(room, player, message) {
  if (room.phase !== "playing" || room.pending || room.currentTurn !== player.role) {
    return sendError(player.socket, "not_your_turn", "انتظر دورك قبل طرح السؤال.");
  }
  const question = cleanText(message.question, 140);
  if (question.length < 3) return sendError(player.socket, "invalid_question", "اكتب سؤالاً من ٣ أحرف على الأقل.");
  const answerer = opponentOf(room, player);
  if (!answerer || answerer.socket?.readyState !== WebSocket.OPEN) {
    return sendError(player.socket, "opponent_offline", "المنافس غير متصل حالياً.");
  }
  room.pending = { question, asker: player, answerer };
  sendRoomState(room);
}

function handleAnswerQuestion(room, player, message) {
  if (!room.pending || room.pending.answerer.token !== player.token || typeof message.answer !== "boolean") {
    return sendError(player.socket, "not_your_question", "هذا السؤال موجّه إلى المنافس.");
  }
  room.history.push({
    type: "answer",
    question: room.pending.question,
    askerName: room.pending.asker.name,
    answererName: player.name,
    answer: message.answer,
  });
  room.currentTurn = player.role;
  room.pending = null;
  sendRoomState(room);
}

function handleGuess(room, player, message) {
  if (room.phase !== "playing" || room.pending || room.currentTurn !== player.role) {
    return sendError(player.socket, "not_your_turn", "انتظر دورك قبل التخمين.");
  }
  const opponent = opponentOf(room, player);
  if (!opponent) return sendError(player.socket, "opponent_missing", "لم ينضم منافس إلى هذه اللعبة.");
  const guess = room.category.cards.find((card) => card.id === message.cardId);
  if (!guess) return sendError(player.socket, "invalid_guess", "اختر صورة من الفئة الحالية.");
  if (guess.id === opponent.card.id) {
    room.phase = "finished";
    room.winnerName = player.name;
    room.history.push({ type: "correct_guess", playerName: player.name, cardName: guess.name });
  } else {
    room.history.push({ type: "wrong_guess", playerName: player.name, cardName: guess.name });
    room.currentTurn = opponent.role;
  }
  sendRoomState(room);
}

function handleMessage(socket, rawMessage) {
  let message;
  try {
    message = JSON.parse(rawMessage.toString());
  } catch {
    return sendError(socket, "invalid_message", "تعذر قراءة الرسالة.");
  }
  if (!message || typeof message !== "object" || typeof message.type !== "string") {
    return sendError(socket, "invalid_message", "صيغة الرسالة غير صحيحة.");
  }

  if (message.type === "create_room") return handleCreateRoom(socket, message);
  if (message.type === "join_room") return handleJoinRoom(socket, message);
  if (message.type === "rejoin_room") return handleRejoinRoom(socket, message);

  const room = findRoomForSocket(socket);
  const player = room ? findPlayer(room, socket.playerToken) : null;
  if (!room || !player) return sendError(socket, "not_in_room", "أنشئ لعبة أو انضم إلى واحدة أولاً.");

  if (message.type === "ask_question") return handleAskQuestion(room, player, message);
  if (message.type === "answer_question") return handleAnswerQuestion(room, player, message);
  if (message.type === "guess") return handleGuess(room, player, message);
  if (message.type === "leave_room") return removeRoom(room, "غادر أحد اللاعبين؛ انتهت الجلسة.");
  sendError(socket, "unknown_action", "هذا الإجراء غير معروف.");
}

async function serveStatic(request, response) {
  const requestUrl = new URL(request.url ?? "/", "http://localhost");
  const decodedPath = decodeURIComponent(requestUrl.pathname);
  const target = resolve(distRoot, `.${decodedPath}`);
  if (target !== distRoot && !target.startsWith(`${distRoot}${sep}`)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  let file = decodedPath === "/" ? resolve(distRoot, "index.html") : target;
  try {
    await access(file, constants.R_OK);
  } catch (error) {
    if (error.code !== "ENOENT" && error.code !== "ENOTDIR") throw error;
    if (extname(decodedPath)) {
      response.writeHead(404).end("Not found");
      return;
    }
    file = resolve(distRoot, "index.html");
  }

  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Content-Type", mimeTypes.get(extname(file)) ?? "application/octet-stream");
  response.setHeader("Cache-Control", extname(file) === ".html" ? "no-cache" : "public, max-age=3600");
  createReadStream(file).pipe(response);
}

const server = createServer((request, response) => {
  if (request.url === "/health") {
    response.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    response.end(JSON.stringify({ status: "ok", rooms: rooms.size }));
    return;
  }
  serveStatic(request, response).catch((error) => {
    console.error("تعذر تقديم ملف التطبيق.", error);
    if (!response.headersSent) response.writeHead(500);
    response.end("Internal server error");
  });
});

const webSocketServer = new WebSocketServer({
  server,
  path: "/game-ws",
  maxPayload: 8 * 1024,
});

webSocketServer.on("connection", (socket) => {
  sendConfig(socket);
  socket.on("message", (message) => handleMessage(socket, message));
  socket.on("close", () => {
    const room = findRoomForSocket(socket);
    const player = room ? findPlayer(room, socket.playerToken) : null;
    if (player?.socket === socket) {
      player.socket = null;
      sendRoomState(room);
      scheduleRoomExpiry(room);
    }
  });
  socket.on("error", (error) => console.error("خطأ في اتصال لعبة الصور.", error));
});

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? "0.0.0.0";
server.listen(port, host, () => {
  console.log(`Photo challenge server listening on http://${host}:${port}`);
});
