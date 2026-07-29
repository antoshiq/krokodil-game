const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const WORDS = [
  // Животные
  'собака', 'кошка', 'корова', 'лошадь', 'свинья', 'овца', 'коза', 'курица',
  'петух', 'утка', 'гусь', 'индюк', 'заяц', 'кролик', 'волк', 'лиса',
  'медведь', 'лось', 'олень', 'кабан', 'ёж', 'белка', 'бобр', 'мышь',
  'крыса', 'хомяк', 'попугай', 'голубь', 'ворона', 'воробей', 'сорока',
  'синица', 'сова', 'филин', 'орёл', 'сокол', 'ястреб', 'лебедь', 'журавль',
  'аист', 'страус', 'пингвин', 'жираф', 'слон', 'зебра', 'носорог', 'бегемот',
  'крокодил', 'черепаха', 'ящерица', 'змея', 'удав', 'лягушка', 'жаба',
  'рыба', 'акула', 'дельфин', 'кит', 'осьминог', 'краб', 'улитка', 'паук',
  'муравей', 'пчела', 'бабочка', 'стрекоза', 'кузнечик', 'таракан',
  // Предметы
  'стол', 'стул', 'диван', 'кровать', 'шкаф', 'полка', 'зеркало', 'часы',
  'лампа', 'люстра', 'свеча', 'книга', 'журнал', 'ручка', 'карандаш',
  'фломастер', 'бумага', 'тетрадь', 'альбом', 'ножницы', 'клей', 'скотч',
  'нитки', 'иголка', 'булавка', 'ключ', 'замок', 'цепь', 'зонт', 'сумка',
  'рюкзак', 'чемодан', 'кошелёк', 'телефон', 'компьютер', 'ноутбук',
  'телевизор', 'пульт', 'наушники', 'колонка', 'очки', 'чашка', 'стакан',
  'кружка', 'тарелка', 'миска', 'ложка', 'вилка', 'нож', 'кастрюля',
  'сковорода', 'чайник', 'ваза', 'кувшин', 'бутылка', 'коробка', 'конверт',
  'марка', 'монета', 'купюра', 'карта', 'флаг', 'колокол', 'верёвка',
  'лестница', 'ведро', 'таз', 'швабра', 'метла', 'лопата', 'грабли',
  'топор', 'молоток', 'пила', 'отвёртка', 'гвоздь', 'шуруп',
  // Действия
  'бежать', 'прыгать', 'летать', 'плыть', 'ползти', 'сидеть', 'стоять',
  'лежать', 'идти', 'шагать', 'танцевать', 'петь', 'свистеть', 'рисовать',
  'чертить', 'писать', 'печатать', 'читать', 'готовить', 'варить', 'жарить',
  'печь', 'стирать', 'гладить', 'убирать', 'мыть', 'чистить', 'вытирать',
  'подметать', 'пылесосить', 'рубить', 'пилить', 'строгать', 'копать',
  'сажать', 'поливать', 'собирать', 'шить', 'вязать', 'вышивать', 'резать',
  'мешать', 'взбивать', 'открывать', 'закрывать', 'поднимать', 'опускать',
  'бросать', 'кидать', 'ловить', 'толкать', 'тянуть', 'нести', 'везти',
  'катить', 'стучать', 'звонить', 'кричать', 'шептать', 'смеяться',
  'плакать', 'улыбаться', 'хмуриться', 'моргать', 'чихать', 'кашлять',
  'зевать', 'храпеть', 'нырять', 'кататься', 'качаться',
  // Еда
  'хлеб', 'батон', 'булка', 'масло', 'сыр', 'творог', 'молоко', 'кефир',
  'сметана', 'йогурт', 'яйцо', 'мясо', 'говядина', 'свинина', 'курица',
  'индейка', 'рыба', 'креветка', 'колбаса', 'сосиска', 'картошка', 'морковь',
  'лук', 'чеснок', 'капуста', 'помидор', 'огурец', 'перец', 'свёкла',
  'редис', 'репа', 'тыква', 'кабачок', 'баклажан', 'яблоко', 'груша',
  'банан', 'апельсин', 'мандарин', 'лимон', 'виноград', 'гранат', 'арбуз',
  'дыня', 'вишня', 'черешня', 'слива', 'персик', 'абрикос', 'клубника',
  'малина', 'смородина', 'торт', 'пирог', 'пирожок', 'кекс', 'печенье',
  'конфета', 'шоколад', 'мороженое', 'вафля', 'зефир', 'мармелад', 'каша',
  'суп', 'борщ', 'щи', 'салат', 'окрошка', 'пицца', 'бургер', 'сэндвич',
  // Природа
  'дерево', 'дуб', 'берёза', 'сосна', 'ель', 'клён', 'куст', 'цветок',
  'роза', 'тюльпан', 'ромашка', 'трава', 'лист', 'ветка', 'корень', 'ствол',
  'лес', 'роща', 'поле', 'луг', 'гора', 'холм', 'река', 'ручей', 'озеро',
  'пруд', 'море', 'океан', 'водопад', 'дождь', 'ливень', 'снег', 'снежинка',
  'град', 'туман', 'ветер', 'ураган', 'буря', 'гроза', 'молния', 'гром',
  'радуга', 'солнце', 'луна', 'звезда', 'облако', 'туча', 'небо', 'земля',
  'песок', 'камень', 'скала', 'глина', 'вода', 'лёд', 'огонь', 'костёр',
  'пламя', 'дым', 'вулкан', 'пустыня', 'болото', 'пещера', 'нора', 'гнездо',
  // Человек
  'голова', 'лицо', 'лоб', 'щека', 'шея', 'плечо', 'рука', 'локоть',
  'ладонь', 'палец', 'ноготь', 'кулак', 'спина', 'грудь', 'живот', 'нога',
  'колено', 'стопа', 'пятка', 'сердце', 'глаз', 'ухо', 'нос', 'рот',
  'язык', 'зуб', 'губа', 'бровь', 'волосы', 'борода', 'усы',
  // Одежда
  'пальто', 'куртка', 'шуба', 'плащ', 'костюм', 'пиджак', 'брюки', 'джинсы',
  'шорты', 'юбка', 'платье', 'рубашка', 'футболка', 'свитер', 'кофта',
  'шапка', 'кепка', 'шляпа', 'панама', 'шарф', 'перчатки', 'носки',
  'обувь', 'туфли', 'ботинки', 'сапоги', 'кроссовки', 'тапки',
  // Разное
  'школа', 'парта', 'доска', 'учитель', 'урок', 'экзамен', 'больница',
  'врач', 'аптека', 'таблетка', 'магазин', 'продавец', 'деньги', 'цена',
  'спорт', 'мяч', 'ворота', 'гол', 'клюшка', 'ракетка', 'стадион', 'музыка',
  'песня', 'гитара', 'пианино', 'барабан', 'скрипка', 'флейта', 'театр',
  'сцена', 'актёр', 'фильм', 'кино', 'мультфильм', 'цирк', 'клоун', 'фокус'
];

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code;
  do {
    code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
  } while (rooms[code]);
  return code;
}

function getRandomWord(room) {
  const available = WORDS.filter(w => !room.usedWords.has(w.toLowerCase()));
  if (available.length === 0) {
    room.usedWords.clear();
    return WORDS[Math.floor(Math.random() * WORDS.length)];
  }
  return available[Math.floor(Math.random() * available.length)];
}

const rooms = {};

function getPlayersData(room) {
  return Object.values(room.players).map(p => ({
    id: p.id,
    name: p.name,
    isHost: p.isHost,
    score: p.score,
    isDrawing: p.isDrawing
  }));
}

function getActivePlayers(room) {
  return room.playerOrder.filter(id => room.players[id]);
}

function startChoosingPhase(room, roomCode) {
  const activePlayers = getActivePlayers(room);
  if (activePlayers.length < 2) {
    room.phase = 'lobby';
    io.to(roomCode).emit('gamePaused', { message: 'Недостаточно игроков. Ожидание...' });
    return;
  }

  room.currentDrawerIndex = (room.currentDrawerIndex + 1) % activePlayers.length;
  const drawerId = activePlayers[room.currentDrawerIndex];
  const drawer = room.players[drawerId];
  if (!drawer) return;

  const randomWord = getRandomWord(room);

  room.word = null;
  room.tempWord = randomWord;
  room.phase = 'choosing';
  room.drawerId = drawerId;

  io.to(roomCode).emit('wordChoosing', {
    drawerId: drawerId,
    drawerName: drawer.name,
    players: getPlayersData(room)
  });

  io.to(drawerId).emit('yourWord', { word: randomWord });
}

function startRound(room, roomCode) {
  room.phase = 'drawing';
  room.timeLeft = 60;
  room.roundActive = true;
  const drawer = room.players[room.drawerId];

  Object.values(room.players).forEach(p => { p.isDrawing = false; });
  if (drawer) drawer.isDrawing = true;

  io.to(roomCode).emit('roundStarted', {
    drawerId: room.drawerId,
    drawerName: drawer ? drawer.name : '???',
    timeLeft: 60,
    players: getPlayersData(room)
  });

  if (drawer) {
    io.to(room.drawerId).emit('yourWord', { word: room.word });
  }

  room.timerInterval = setInterval(() => {
    room.timeLeft--;
    io.to(roomCode).emit('timerTick', { timeLeft: room.timeLeft });

    if (room.timeLeft <= 0) {
      clearInterval(room.timerInterval);
      room.timerInterval = null;
      room.roundActive = false;
      io.to(roomCode).emit('timeout', {
        word: room.word,
        players: getPlayersData(room)
      });
      setTimeout(() => {
        io.to(roomCode).emit('roundEnded');
        setTimeout(() => startChoosingPhase(room, roomCode), 1000);
      }, 3000);
    }
  }, 1000);
}

function endRoundByGuess(room, roomCode, guesserName) {
  if (!room.roundActive) return;
  room.roundActive = false;

  if (room.timerInterval) {
    clearInterval(room.timerInterval);
    room.timerInterval = null;
  }

  io.to(roomCode).emit('correctGuess', {
    guesserName: guesserName,
    word: room.word,
    players: getPlayersData(room)
  });

  setTimeout(() => {
    io.to(roomCode).emit('clearCanvas');
    io.to(roomCode).emit('roundEnded');
    setTimeout(() => startChoosingPhase(room, roomCode), 1000);
  }, 2000);
}

function handlePlayerLeave(roomCode, socketId, socket) {
  const room = rooms[roomCode];
  if (!room) return;

  const player = room.players[socketId];
  if (!player) return;

  const wasHost = player.isHost;
  const wasDrawing = player.isDrawing;

  delete room.players[socketId];
  room.playerOrder = room.playerOrder.filter(id => id !== socketId);

  if (socket) {
    socket.leave(roomCode);
  }

  const activePlayers = getActivePlayers(room);

  if (activePlayers.length === 0) {
    if (room.timerInterval) clearInterval(room.timerInterval);
    delete rooms[roomCode];
    return;
  }

  if (wasHost) {
    const newHost = room.players[activePlayers[0]];
    if (newHost) newHost.isHost = true;
  }

  io.to(roomCode).emit('playerLeft', { players: getPlayersData(room) });

  if (room.phase === 'lobby') return;

  if (activePlayers.length < 2) {
    if (room.timerInterval) {
      clearInterval(room.timerInterval);
      room.timerInterval = null;
    }
    room.phase = 'lobby';
    io.to(roomCode).emit('gamePaused', { message: 'Недостаточно игроков. Ожидание...' });
    return;
  }

  if (wasDrawing) {
    if (room.timerInterval) {
      clearInterval(room.timerInterval);
      room.timerInterval = null;
    }
    room.roundActive = false;
    io.to(roomCode).emit('roundEnded');
    setTimeout(() => startChoosingPhase(room, roomCode), 1000);
  }
}

io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);

  socket.on('createRoom', ({ name }) => {
    if (!name || name.trim().length === 0) {
      socket.emit('error', { message: 'Введите имя' });
      return;
    }

    const roomCode = generateRoomCode();
    const player = {
      id: socket.id,
      name: name.trim(),
      isHost: true,
      score: 0,
      isDrawing: false
    };

    rooms[roomCode] = {
      players: { [socket.id]: player },
      playerOrder: [socket.id],
      currentDrawerIndex: -1,
      drawerId: null,
      word: null,
      tempWord: null,
      timeLeft: 60,
      timerInterval: null,
      roundActive: false,
      usedWords: new Set(),
      phase: 'lobby'
    };

    socket.join(roomCode);
    socket.emit('roomCreated', {
      roomCode: roomCode,
      players: getPlayersData(rooms[roomCode])
    });
  });

  socket.on('joinRoom', ({ name, roomCode }) => {
    if (!name || name.trim().length === 0) {
      socket.emit('error', { message: 'Введите имя' });
      return;
    }
    if (!roomCode || roomCode.trim().length === 0) {
      socket.emit('error', { message: 'Введите код комнаты' });
      return;
    }

    const code = roomCode.trim().toUpperCase();
    const room = rooms[code];
    if (!room) {
      socket.emit('error', { message: 'Комната не найдена' });
      return;
    }

    if (Object.keys(room.players).length >= 10) {
      socket.emit('error', { message: 'Комната переполнена' });
      return;
    }

    const player = {
      id: socket.id,
      name: name.trim(),
      isHost: false,
      score: 0,
      isDrawing: false
    };

    room.players[socket.id] = player;
    room.playerOrder.push(socket.id);

    socket.join(code);
    socket.emit('roomJoined', {
      roomCode: code,
      players: getPlayersData(room),
      phase: room.phase
    });

    socket.to(code).emit('playerJoined', { players: getPlayersData(room) });
  });

  socket.on('requestRandomWord', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;
    if (room.drawerId !== socket.id) return;

    const newWord = getRandomWord(room);
    room.tempWord = newWord;
    io.to(socket.id).emit('yourWord', { word: newWord });
  });

  socket.on('confirmWord', ({ roomCode, word }) => {
    const room = rooms[roomCode];
    if (!room) return;
    if (room.drawerId !== socket.id) return;

    const finalWord = (word || room.tempWord || '').trim().toLowerCase();
    if (!finalWord || finalWord.length < 2 || finalWord.length > 20) {
      socket.emit('error', { message: 'Слово должно быть от 2 до 20 букв' });
      return;
    }

    room.word = finalWord;
    room.usedWords.add(finalWord);
    startRound(room, roomCode);
  });

  socket.on('startGame', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;
    const player = room.players[socket.id];
    if (!player || !player.isHost) return;

    const activePlayers = getActivePlayers(room);
    if (activePlayers.length < 2) {
      socket.emit('error', { message: 'Нужно минимум 2 игрока' });
      return;
    }

    startChoosingPhase(room, roomCode);
  });

  socket.on('drawStart', ({ roomCode, x, y, color, size }) => {
    const room = rooms[roomCode];
    if (!room) return;
    if (room.drawerId !== socket.id || !room.roundActive) return;
    socket.to(roomCode).emit('drawStart', { x, y, color, size });
  });

  socket.on('drawMove', ({ roomCode, x, y }) => {
    const room = rooms[roomCode];
    if (!room) return;
    if (room.drawerId !== socket.id || !room.roundActive) return;
    socket.to(roomCode).emit('drawMove', { x, y });
  });

  socket.on('drawEnd', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;
    if (room.drawerId !== socket.id || !room.roundActive) return;
    socket.to(roomCode).emit('drawEnd');
  });

  socket.on('clearCanvas', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;
    if (room.drawerId !== socket.id) return;
    io.to(roomCode).emit('clearCanvas');
  });

  socket.on('guess', ({ roomCode, word }) => {
    const room = rooms[roomCode];
    if (!room) return;
    if (!room.roundActive) return;
    if (room.drawerId === socket.id) return;

    const guess = (word || '').trim().toLowerCase();
    if (!guess) return;

    const player = room.players[socket.id];
    if (!player) return;

    if (guess === room.word) {
      player.score++;
      endRoundByGuess(room, roomCode, player.name);
    }
  });

  socket.on('endGame', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;
    const player = room.players[socket.id];
    if (!player || !player.isHost) return;

    if (room.timerInterval) {
      clearInterval(room.timerInterval);
      room.timerInterval = null;
    }
    room.roundActive = false;

    io.to(roomCode).emit('gameOver', { players: getPlayersData(room) });
  });

  socket.on('leaveRoom', ({ roomCode }) => {
    if (rooms[roomCode]) {
      handlePlayerLeave(roomCode, socket.id, socket);
    }
  });

  socket.on('disconnect', () => {
    for (const [code, room] of Object.entries(rooms)) {
      if (room.players[socket.id]) {
        handlePlayerLeave(code, socket.id, socket);
        break;
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log(`http://localhost:${PORT}`);
});
