(function() {
  const params = new URLSearchParams(window.location.search);
  const playerName = params.get('name');
  const joinRoomCode = params.get('room');

  if (!playerName) {
    window.location.href = 'index.html';
    return;
  }

  const socket = io();
  let currentRoomCode = null;
  let currentPhase = 'lobby';
  let isDrawer = false;
  let drawerId = null;
  let currentWord = '';
  let isDrawing = false;
  let currentColor = '#000000';
  let currentSize = 5;
  let eraserActive = false;

  const canvas = document.getElementById('draw-canvas');
  const ctx = canvas.getContext('2d');

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // --- Canvas coordinate helpers ---
  function getCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  // --- Drawing functions ---
  function drawStart(data) {
    ctx.beginPath();
    ctx.moveTo(data.x, data.y);
    ctx.strokeStyle = data.color || '#000000';
    ctx.lineWidth = data.size || 5;
  }

  function drawMove(data) {
    ctx.lineTo(data.x, data.y);
    ctx.stroke();
  }

  function drawEnd() {
    ctx.closePath();
  }

  function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  // --- Canvas event handlers ---
  function handlePointerDown(e) {
    if (!isDrawer || currentPhase !== 'drawing') return;
    e.preventDefault();
    isDrawing = true;
    const clientX = e.clientX || (e.touches && e.touches[0].clientX);
    const clientY = e.clientY || (e.touches && e.touches[0].clientY);
    if (clientX == null) return;
    const coords = getCanvasCoords(clientX, clientY);
    const color = eraserActive ? '#ffffff' : currentColor;
    drawStart({ x: coords.x, y: coords.y, color, size: currentSize });
    socket.emit('drawStart', { roomCode: currentRoomCode, x: coords.x, y: coords.y, color, size: currentSize });
  }

  function handlePointerMove(e) {
    if (!isDrawing || !isDrawer || currentPhase !== 'drawing') return;
    e.preventDefault();
    const clientX = e.clientX || (e.touches && e.touches[0].clientX);
    const clientY = e.clientY || (e.touches && e.touches[0].clientY);
    if (clientX == null) return;
    const coords = getCanvasCoords(clientX, clientY);
    drawMove({ x: coords.x, y: coords.y });
    socket.emit('drawMove', { roomCode: currentRoomCode, x: coords.x, y: coords.y });
  }

  function handlePointerUp(e) {
    if (!isDrawing) return;
    e.preventDefault();
    isDrawing = false;
    drawEnd();
    socket.emit('drawEnd', { roomCode: currentRoomCode });
  }

  // Mouse events
  canvas.addEventListener('mousedown', handlePointerDown);
  canvas.addEventListener('mousemove', handlePointerMove);
  canvas.addEventListener('mouseup', handlePointerUp);
  canvas.addEventListener('mouseleave', handlePointerUp);

  // Touch events
  canvas.addEventListener('touchstart', handlePointerDown, { passive: false });
  canvas.addEventListener('touchmove', handlePointerMove, { passive: false });
  canvas.addEventListener('touchend', handlePointerUp);
  canvas.addEventListener('touchcancel', handlePointerUp);

  // --- Toast ---
  function showToast(message, type) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast' + (type ? ' ' + type : '');
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 4000);
  }

  // --- UI helpers ---
  function showScreen(screenId) {
    document.querySelectorAll('#loading-screen, #lobby-screen, #game-screen, #result-screen').forEach(el => {
      el.style.display = 'none';
    });
    document.getElementById(screenId).style.display = '';
  }

  function renderPlayerList(players, listId) {
    const list = document.getElementById(listId);
    list.innerHTML = players.map(p => {
      return '<li>' + escapeHtml(p.name) + ' — ' + p.score + ' очк.' + (p.isHost ? ' <span class="host-badge">Хост</span>' : '') + (p.isDrawing ? ' ✏️' : '') + '</li>';
    }).join('');
  }

  function renderScoreList(players) {
    const list = document.getElementById('score-list');
    list.innerHTML = players.map(p => {
      return '<div class="score-item' + (p.isDrawing ? ' is-drawer' : '') + '"><span>' + escapeHtml(p.name) + (p.isDrawing ? ' ✏️' : '') + '</span><span class="score-value">' + p.score + '</span></div>';
    }).join('');
  }

  function renderResultList(players) {
    const sorted = [...players].sort((a, b) => b.score - a.score);
    const list = document.getElementById('result-list');
    list.innerHTML = sorted.map((p, i) => {
      const medal = i === 0 ? '🥇 ' : i === 1 ? '🥈 ' : i === 2 ? '🥉 ' : '';
      return '<div class="result-item"><span>' + medal + escapeHtml(p.name) + '</span><span class="result-score">' + p.score + ' очк.</span></div>';
    }).join('');
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function updateTimer(timeLeft) {
    const el = document.getElementById('timer-display');
    el.textContent = timeLeft;
    el.className = '';
    if (timeLeft <= 10) el.classList.add('danger');
    else if (timeLeft <= 20) el.classList.add('warning');
  }

  // --- Initialize canvas ---
  clearCanvas();

  // --- Socket events ---
  socket.on('connect', () => {
    if (joinRoomCode) {
      socket.emit('joinRoom', { name: playerName, roomCode: joinRoomCode });
    } else {
      socket.emit('createRoom', { name: playerName });
    }
  });

  socket.on('roomCreated', (data) => {
    currentRoomCode = data.roomCode;
    document.getElementById('lobby-code').textContent = data.roomCode;
    document.getElementById('game-room-code').textContent = data.roomCode;
    renderPlayerList(data.players, 'lobby-players');
    document.getElementById('player-count').textContent = data.players.length;
    document.getElementById('start-game-btn').style.display = '';
    showScreen('lobby-screen');
  });

  socket.on('roomJoined', (data) => {
    currentRoomCode = data.roomCode;
    document.getElementById('lobby-code').textContent = data.roomCode;
    document.getElementById('game-room-code').textContent = data.roomCode;
    renderPlayerList(data.players, 'lobby-players');
    document.getElementById('player-count').textContent = data.players.length;
    showScreen('lobby-screen');

    if (data.phase !== 'lobby') {
      document.getElementById('start-game-btn').style.display = 'none';
    }
  });

  socket.on('playerJoined', (data) => {
    renderPlayerList(data.players, 'lobby-players');
    document.getElementById('player-count').textContent = data.players.length;
    renderScoreList(data.players);
  });

  socket.on('playerLeft', (data) => {
    renderPlayerList(data.players, 'lobby-players');
    document.getElementById('player-count').textContent = data.players.length;
    renderScoreList(data.players);
  });

  socket.on('wordChoosing', (data) => {
    currentPhase = 'choosing';
    drawerId = data.drawerId;
    isDrawer = (socket.id === data.drawerId);
    showScreen('game-screen');
    document.getElementById('start-game-btn').style.display = 'none';
    document.getElementById('end-game-btn').style.display = '';

    document.getElementById('canvas-overlay').style.display = '';
    document.getElementById('guess-panel').style.display = 'none';
    document.getElementById('word-choosing').style.display = 'none';
    document.getElementById('word-waiting').style.display = 'none';
    renderScoreList(data.players);

    if (isDrawer) {
      document.getElementById('word-waiting').style.display = 'none';
      document.getElementById('word-choosing').style.display = '';
      document.getElementById('guess-panel').style.display = 'none';
      updateTimer(60);
    } else {
      document.getElementById('word-waiting').style.display = '';
      document.getElementById('word-choosing').style.display = 'none';
      document.getElementById('guess-panel').style.display = 'none';
    }
  });

  socket.on('yourWord', (data) => {
    currentWord = data.word;
    const display = document.getElementById('word-display');
    if (display) display.textContent = data.word;
  });

  socket.on('roundStarted', (data) => {
    currentPhase = 'drawing';
    drawerId = data.drawerId;
    isDrawer = (socket.id === data.drawerId);

    document.getElementById('canvas-overlay').style.display = 'none';
    document.getElementById('word-choosing').style.display = 'none';
    document.getElementById('word-waiting').style.display = 'none';
    renderScoreList(data.players);

    if (isDrawer) {
      document.getElementById('guess-panel').style.display = 'none';
      document.getElementById('word-display').textContent = currentWord;
      document.getElementById('word-choosing').style.display = '';
    } else {
      document.getElementById('guess-panel').style.display = '';
      document.getElementById('word-waiting').style.display = '';
      document.getElementById('guess-input').value = '';
      document.getElementById('guess-input').focus();
    }

    updateTimer(data.timeLeft);
  });

  socket.on('timerTick', (data) => {
    updateTimer(data.timeLeft);
  });

  socket.on('drawStart', (data) => {
    drawStart(data);
  });

  socket.on('drawMove', (data) => {
    drawMove(data);
  });

  socket.on('drawEnd', () => {
    drawEnd();
  });

  socket.on('clearCanvas', () => {
    clearCanvas();
  });

  socket.on('correctGuess', (data) => {
    showToast('🎉 ' + escapeHtml(data.guesserName) + ' угадал! Слово: ' + data.word.toUpperCase(), 'success');
    renderScoreList(data.players);
    isDrawing = false;
  });

  socket.on('timeout', (data) => {
    showToast('⏰ Время вышло! Слово: ' + data.word.toUpperCase(), 'info');
    renderScoreList(data.players);
    isDrawing = false;
  });

  socket.on('roundEnded', () => {
    currentPhase = 'choosing';
    isDrawing = false;
    document.getElementById('guess-panel').style.display = 'none';
    document.getElementById('word-choosing').style.display = 'none';
    document.getElementById('word-waiting').style.display = 'none';
    document.getElementById('canvas-overlay').style.display = '';
  });

  socket.on('gameOver', (data) => {
    renderResultList(data.players);
    showScreen('result-screen');
    currentPhase = 'lobby';
  });

  socket.on('gamePaused', (data) => {
    showToast(data.message, 'info');
    document.getElementById('start-game-btn').style.display = 'none';
    renderPlayerList(data.players || [], 'lobby-players');
  });

  socket.on('error', (data) => {
    showToast(data.message, 'error');
  });

  socket.on('disconnect', () => {
    showToast('Потеряно соединение с сервером', 'error');
  });

  // --- UI event handlers ---
  document.getElementById('start-game-btn').addEventListener('click', () => {
    socket.emit('startGame', { roomCode: currentRoomCode });
  });

  document.getElementById('end-game-btn').addEventListener('click', () => {
    socket.emit('endGame', { roomCode: currentRoomCode });
  });

  document.getElementById('quit-btn').addEventListener('click', () => {
    socket.emit('leaveRoom', { roomCode: currentRoomCode });
    window.location.href = 'index.html';
  });

  document.getElementById('back-to-lobby-btn').addEventListener('click', () => {
    window.location.href = 'index.html';
  });

  // Color palette
  document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentColor = btn.dataset.color;
      eraserActive = false;
      document.getElementById('eraser-btn').classList.remove('active');
    });
  });

  // Size options
  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentSize = parseInt(btn.dataset.size);
    });
  });

  // Eraser
  document.getElementById('eraser-btn').addEventListener('click', function() {
    this.classList.toggle('active');
    eraserActive = this.classList.contains('active');
  });

  // Clear canvas
  document.getElementById('clear-canvas-btn').addEventListener('click', () => {
    if (!isDrawer) return;
    clearCanvas();
    socket.emit('clearCanvas', { roomCode: currentRoomCode });
  });

  // Accept word
  document.getElementById('accept-word-btn').addEventListener('click', () => {
    if (currentWord) {
      socket.emit('confirmWord', { roomCode: currentRoomCode, word: currentWord });
    }
  });

  // Random word
  document.getElementById('random-word-btn').addEventListener('click', () => {
    socket.emit('requestRandomWord', { roomCode: currentRoomCode });
  });

  // Custom word
  document.getElementById('custom-word-btn').addEventListener('click', () => {
    const input = document.getElementById('custom-word-input');
    const word = input.value.trim().toLowerCase();
    if (word.length < 2) {
      showToast('Слово должно быть от 2 букв', 'error');
      return;
    }
    socket.emit('confirmWord', { roomCode: currentRoomCode, word });
  });

  document.getElementById('custom-word-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('custom-word-btn').click();
  });

  // Guess
  document.getElementById('guess-btn').addEventListener('click', () => {
    const input = document.getElementById('guess-input');
    const word = input.value.trim();
    if (word) {
      socket.emit('guess', { roomCode: currentRoomCode, word });
      input.value = '';
      input.focus();
    }
  });

  document.getElementById('guess-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('guess-btn').click();
  });

  // Initial color selection
  document.querySelector('.color-btn').classList.add('active');
})();
