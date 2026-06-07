/**
 * ═══════════════════════════════════════════════════════════════
 *  Tic-Tac-Toe AI — Minimax with Alpha-Beta Pruning
 * ═══════════════════════════════════════════════════════════════
 *
 *  This module implements:
 *    1. Core game state management
 *    2. Minimax algorithm with alpha-beta pruning (Hard mode)
 *    3. Mixed strategy AI (Medium mode)
 *    4. Random move AI (Easy mode)
 *    5. Sound effects via Web Audio API
 *    6. Confetti celebration animation
 *    7. Theme toggling (dark/light)
 *    8. Score persistence (localStorage)
 *    9. Move history tracking
 *
 *  The human plays as "X" and always goes first.
 *  The AI plays as "O".
 * ═══════════════════════════════════════════════════════════════
 */

;(function () {
  'use strict';

  // ────────────────────────────────────────────────────────────
  // Constants
  // ────────────────────────────────────────────────────────────

  const HUMAN = 'X';
  const AI    = 'O';
  const EMPTY = '';

  /**
   * All possible winning combinations (indices into the 1D board array).
   * There are 8 ways to win: 3 rows, 3 columns, 2 diagonals.
   */
  const WIN_COMBOS = [
    [0, 1, 2], // Row 1
    [3, 4, 5], // Row 2
    [6, 7, 8], // Row 3
    [0, 3, 6], // Col 1
    [1, 4, 7], // Col 2
    [2, 5, 8], // Col 3
    [0, 4, 8], // Diagonal ↘
    [2, 4, 6], // Diagonal ↙
  ];

  /** Map cell positions to human-readable labels for the move history */
  const POS_LABELS = [
    'R1·C1', 'R1·C2', 'R1·C3',
    'R2·C1', 'R2·C2', 'R2·C3',
    'R3·C1', 'R3·C2', 'R3·C3',
  ];

  // ────────────────────────────────────────────────────────────
  // DOM References
  // ────────────────────────────────────────────────────────────

  const $board       = document.getElementById('board');
  const $cells       = document.querySelectorAll('.cell');
  const $status      = document.getElementById('status-bar');
  const $scoreX      = document.getElementById('score-x');
  const $scoreO      = document.getElementById('score-o');
  const $scoreDraw   = document.getElementById('score-draw');
  const $historyList = document.getElementById('history-list');
  const $overlay     = document.getElementById('result-overlay');
  const $resultEmoji = document.getElementById('result-emoji');
  const $resultTitle = document.getElementById('result-title');
  const $resultSub   = document.getElementById('result-sub');
  const $btnRestart  = document.getElementById('btn-restart');
  const $btnReset    = document.getElementById('btn-reset-scores');
  const $btnAgain    = document.getElementById('btn-play-again');
  const $btnClose    = document.getElementById('btn-close-modal');
  const $btnSound    = document.getElementById('btn-sound');
  const $btnTheme    = document.getElementById('btn-theme');
  const $diffBtns    = document.querySelectorAll('.difficulty-btn');
  const $canvas      = document.getElementById('confetti-canvas');

  // ────────────────────────────────────────────────────────────
  // Game State
  // ────────────────────────────────────────────────────────────

  /** The board is represented as a flat array of 9 cells. */
  let board = Array(9).fill(EMPTY);

  /** Whose turn it is: HUMAN or AI */
  let currentPlayer = HUMAN;

  /** Whether the game has ended */
  let gameOver = false;

  /** Current difficulty: 'easy' | 'medium' | 'hard' */
  let difficulty = 'medium';

  /** Score tallies */
  let scores = loadScores();

  /** Move history for the current game */
  let moveHistory = [];

  /** Move counter */
  let moveCount = 0;

  /** Is sound enabled? */
  let soundEnabled = true;

  /** Is the AI currently "thinking"? */
  let aiThinking = false;

  // ────────────────────────────────────────────────────────────
  // Sound Effects (Web Audio API — no external files needed)
  // ────────────────────────────────────────────────────────────

  let audioCtx = null;

  /** Lazily create AudioContext on first user interaction */
  function getAudioCtx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
  }

  /**
   * Play a short synthesized tone.
   * @param {number} freq      – Frequency in Hz
   * @param {string} type      – Oscillator type (sine, square, triangle, sawtooth)
   * @param {number} duration  – Duration in seconds
   * @param {number} volume    – Gain (0–1)
   */
  function playTone(freq, type = 'sine', duration = 0.12, volume = 0.15) {
    if (!soundEnabled) return;
    try {
      const ctx  = getAudioCtx();
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type            = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch (_) {
      // Audio not supported — silently ignore
    }
  }

  /** Sound presets */
  const SFX = {
    place:   () => playTone(600, 'triangle', 0.10, 0.12),
    aiPlace: () => playTone(440, 'sine',     0.12, 0.10),
    win:     () => {
      playTone(523, 'sine', 0.15, 0.15);
      setTimeout(() => playTone(659, 'sine', 0.15, 0.15), 120);
      setTimeout(() => playTone(784, 'sine', 0.25, 0.18), 240);
    },
    lose:    () => {
      playTone(400, 'sawtooth', 0.2, 0.10);
      setTimeout(() => playTone(300, 'sawtooth', 0.3, 0.10), 180);
    },
    draw:    () => {
      playTone(440, 'triangle', 0.15, 0.10);
      setTimeout(() => playTone(440, 'triangle', 0.15, 0.10), 200);
    },
    click:   () => playTone(800, 'sine', 0.05, 0.08),
  };

  // ════════════════════════════════════════════════════════════
  //  MINIMAX ALGORITHM WITH ALPHA-BETA PRUNING
  // ════════════════════════════════════════════════════════════

  /**
   * Minimax Algorithm
   * ─────────────────
   * Minimax is a recursive decision-making algorithm used in two-player
   * zero-sum games (like Tic-Tac-Toe, Chess, Go).
   *
   * Core idea:
   *   • The "maximizer" (AI = O) tries to MAXIMIZE its score.
   *   • The "minimizer" (Human = X) tries to MINIMIZE the AI's score.
   *   • At each game state the algorithm explores ALL possible future
   *     moves recursively, building a game tree.
   *   • Terminal states (win/loss/draw) are scored:
   *       +10 − depth  → AI wins  (prefer faster wins)
   *       -10 + depth  → Human wins (prefer slower losses)
   *        0           → Draw
   *   • The depth parameter penalises longer paths so the AI prefers
   *     the quickest win and delays losses as long as possible.
   *
   * Alpha-Beta Pruning
   * ──────────────────
   * Alpha-beta pruning is an optimization layered on top of minimax.
   * It eliminates branches of the game tree that CANNOT influence the
   * final decision, dramatically reducing the number of nodes evaluated.
   *
   *   • Alpha (α) = best score the maximizer can guarantee so far.
   *   • Beta  (β) = best score the minimizer can guarantee so far.
   *   • If at any point α ≥ β, we "prune" (skip) the remaining
   *     siblings because the current player already has a better
   *     option elsewhere in the tree.
   *
   * Time complexity:
   *   • Minimax alone: O(b^d) where b=branching factor, d=depth
   *     For Tic-Tac-Toe: worst case ≈ 9! = 362,880 nodes
   *   • With alpha-beta: O(b^(d/2)) in best case
   *     Reduces to ≈ √362,880 ≈ 600 nodes with good move ordering
   *
   * Why the AI is unbeatable:
   *   Tic-Tac-Toe's state space is small enough for minimax to
   *   exhaustively explore EVERY possible future. The AI literally
   *   considers all outcomes and picks the move that leads to the
   *   best guaranteed result. No heuristic guessing is needed.
   *
   * @param {string[]} boardState  – Current board (array of 9 cells)
   * @param {number}   depth       – Current depth in the game tree
   * @param {boolean}  isMaximizing – True if it's the AI's turn (maximizer)
   * @param {number}   alpha       – Best guaranteed score for maximizer
   * @param {number}   beta        – Best guaranteed score for minimizer
   * @returns {number} The evaluated score of this board state
   */
  function minimax(boardState, depth, isMaximizing, alpha, beta) {
    // ── Terminal state checks ──
    const winner = checkWinnerOf(boardState);

    // If AI (O) has won, return positive score (minus depth to prefer faster wins)
    if (winner === AI)    return 10 - depth;

    // If Human (X) has won, return negative score (plus depth to prefer slower losses)
    if (winner === HUMAN) return -10 + depth;

    // If no empty cells remain, it's a draw
    if (boardState.every(cell => cell !== EMPTY)) return 0;

    if (isMaximizing) {
      // ── Maximizer's turn (AI) ──
      // The AI wants the HIGHEST possible score
      let bestScore = -Infinity;

      for (let i = 0; i < 9; i++) {
        if (boardState[i] !== EMPTY) continue;  // Skip occupied cells

        // Try placing AI's mark
        boardState[i] = AI;

        // Recursively evaluate this move
        const score = minimax(boardState, depth + 1, false, alpha, beta);

        // Undo the move (backtrack)
        boardState[i] = EMPTY;

        // Update best score
        bestScore = Math.max(bestScore, score);

        // Update alpha (best guaranteed score for maximizer)
        alpha = Math.max(alpha, score);

        // ── Alpha-Beta Pruning ──
        // If alpha >= beta, the minimizer already has a better option
        // elsewhere, so we can skip remaining siblings (prune).
        if (alpha >= beta) break;
      }

      return bestScore;

    } else {
      // ── Minimizer's turn (Human) ──
      // The human wants the LOWEST possible score
      let bestScore = Infinity;

      for (let i = 0; i < 9; i++) {
        if (boardState[i] !== EMPTY) continue;

        // Try placing Human's mark
        boardState[i] = HUMAN;

        // Recursively evaluate this move
        const score = minimax(boardState, depth + 1, true, alpha, beta);

        // Undo the move (backtrack)
        boardState[i] = EMPTY;

        // Update best score
        bestScore = Math.min(bestScore, score);

        // Update beta (best guaranteed score for minimizer)
        beta = Math.min(beta, score);

        // ── Alpha-Beta Pruning ──
        if (alpha >= beta) break;
      }

      return bestScore;
    }
  }

  /**
   * Find the best move for the AI using the Minimax algorithm.
   * Iterates over all empty cells, evaluates each with minimax,
   * and returns the index of the optimal move.
   *
   * @returns {number} Index (0–8) of the best cell to play
   */
  function findBestMove() {
    let bestScore = -Infinity;
    let bestMove  = -1;

    for (let i = 0; i < 9; i++) {
      if (board[i] !== EMPTY) continue;

      // Try this move
      board[i] = AI;

      // Evaluate with minimax (AI just moved, so next is minimizer)
      // Alpha starts at -Infinity, Beta starts at +Infinity
      const score = minimax(board, 0, false, -Infinity, Infinity);

      // Undo the move
      board[i] = EMPTY;

      // Track the best move
      if (score > bestScore) {
        bestScore = score;
        bestMove  = i;
      }
    }

    return bestMove;
  }

  // ════════════════════════════════════════════════════════════
  //  DIFFICULTY-LEVEL AI STRATEGIES
  // ════════════════════════════════════════════════════════════

  /**
   * Easy AI: Picks a completely random empty cell.
   * This simulates an inexperienced player who doesn't think ahead.
   */
  function findRandomMove() {
    const empty = board.reduce((acc, cell, i) => {
      if (cell === EMPTY) acc.push(i);
      return acc;
    }, []);
    return empty[Math.floor(Math.random() * empty.length)];
  }

  /**
   * Medium AI: Mixed strategy.
   *   • 40% chance → optimal move (minimax)
   *   • 60% chance → random move
   *
   * But it will ALWAYS block an immediate win and ALWAYS take
   * an immediate win, giving it a baseline competence.
   */
  function findMediumMove() {
    // Always take an immediate win
    for (let i = 0; i < 9; i++) {
      if (board[i] !== EMPTY) continue;
      board[i] = AI;
      if (checkWinnerOf(board) === AI) { board[i] = EMPTY; return i; }
      board[i] = EMPTY;
    }

    // Always block the human's immediate win
    for (let i = 0; i < 9; i++) {
      if (board[i] !== EMPTY) continue;
      board[i] = HUMAN;
      if (checkWinnerOf(board) === HUMAN) { board[i] = EMPTY; return i; }
      board[i] = EMPTY;
    }

    // 40% chance of optimal play, 60% random
    return Math.random() < 0.4 ? findBestMove() : findRandomMove();
  }

  /**
   * Get the AI's move based on the current difficulty setting.
   */
  function getAIMove() {
    switch (difficulty) {
      case 'easy':   return findRandomMove();
      case 'medium': return findMediumMove();
      case 'hard':   return findBestMove();
      default:       return findBestMove();
    }
  }

  // ════════════════════════════════════════════════════════════
  //  GAME LOGIC
  // ════════════════════════════════════════════════════════════

  /**
   * Check if a player has won on the given board state.
   * @param {string[]} b – Board array to check
   * @returns {string|null} 'X', 'O', or null
   */
  function checkWinnerOf(b) {
    for (const [a, c, d] of WIN_COMBOS) {
      if (b[a] !== EMPTY && b[a] === b[c] && b[a] === b[d]) {
        return b[a];
      }
    }
    return null;
  }

  /**
   * Get the winning combination indices (for highlighting).
   * @returns {number[]|null} Array of 3 indices, or null
   */
  function getWinCombo() {
    for (const combo of WIN_COMBOS) {
      const [a, b, c] = combo;
      if (board[a] !== EMPTY && board[a] === board[b] && board[a] === board[c]) {
        return combo;
      }
    }
    return null;
  }

  /** Check if the board is full (draw condition) */
  function isBoardFull() {
    return board.every(cell => cell !== EMPTY);
  }

  // ════════════════════════════════════════════════════════════
  //  UI RENDERING
  // ════════════════════════════════════════════════════════════

  /** Render the board state to the DOM */
  function renderBoard() {
    $cells.forEach((cell, i) => {
      cell.textContent = board[i];
      cell.classList.remove('cell--x', 'cell--o', 'cell--filled', 'cell--win');

      if (board[i] === HUMAN) {
        cell.classList.add('cell--x', 'cell--filled');
      } else if (board[i] === AI) {
        cell.classList.add('cell--o', 'cell--filled');
      }
    });
  }

  /** Update the status bar text */
  function setStatus(html, modifier = '') {
    $status.innerHTML = html;
    $status.className = 'status-bar';
    if (modifier) $status.classList.add(modifier);
  }

  /** Highlight winning cells */
  function highlightWin(combo) {
    combo.forEach(i => {
      $cells[i].classList.add('cell--win');
    });
    drawWinLine(combo);
  }

  /**
   * Draw a visual line through the winning combo.
   * Maps combo indices to CSS classes for positioning.
   */
  function drawWinLine(combo) {
    // Remove any existing win lines
    document.querySelectorAll('.win-line').forEach(el => el.remove());

    const key = combo.join(',');
    let lineClass = '';

    // Determine line type from the combo
    const lineMap = {
      '0,1,2': 'win-line--h win-line--h-0',
      '3,4,5': 'win-line--h win-line--h-1',
      '6,7,8': 'win-line--h win-line--h-2',
      '0,3,6': 'win-line--v win-line--v-0',
      '1,4,7': 'win-line--v win-line--v-1',
      '2,5,8': 'win-line--v win-line--v-2',
      '0,4,8': 'win-line--d win-line--d-0',
      '2,4,6': 'win-line--d win-line--d-1',
    };

    lineClass = lineMap[key] || '';
    if (!lineClass) return;

    const line = document.createElement('div');
    line.className = `win-line ${lineClass}`;
    document.querySelector('.board-wrapper').appendChild(line);

    // Trigger animation after DOM paint
    requestAnimationFrame(() => {
      line.classList.add('win-line--visible');
    });
  }

  /** Update the scoreboard display */
  function renderScores() {
    $scoreX.textContent    = scores.x;
    $scoreO.textContent    = scores.o;
    $scoreDraw.textContent = scores.draw;
  }

  /** Add a move to the history panel */
  function addHistoryEntry(player, index) {
    // Remove "empty" placeholder
    const empty = $historyList.querySelector('.history-empty');
    if (empty) empty.remove();

    moveCount++;
    const item = document.createElement('div');
    item.className = 'history-item';
    item.innerHTML = `
      <span class="history-item__number">#${moveCount}</span>
      <span class="history-item__player history-item__player--${player.toLowerCase()}">${player}</span>
      <span class="history-item__pos">→ ${POS_LABELS[index]}</span>
    `;
    $historyList.prepend(item);
  }

  /** Clear the move history panel */
  function clearHistory() {
    $historyList.innerHTML = '<div class="history-empty">No moves yet — start playing!</div>';
    moveCount = 0;
  }

  /** Disable the board (e.g., while AI is thinking or game is over) */
  function disableBoard() {
    $board.classList.add('board--disabled');
  }

  /** Enable the board for human input */
  function enableBoard() {
    $board.classList.remove('board--disabled');
  }

  // ════════════════════════════════════════════════════════════
  //  GAME FLOW
  // ════════════════════════════════════════════════════════════

  /**
   * Handle a cell click by the human player.
   */
  function handleCellClick(e) {
    if (gameOver || aiThinking) return;

    const index = parseInt(e.target.dataset.index);
    if (isNaN(index) || board[index] !== EMPTY) return;

    // Place human's mark
    makeMove(index, HUMAN);
    SFX.place();

    // Check for end-of-game
    if (checkEndGame()) return;

    // Switch to AI
    currentPlayer = AI;
    setStatus('AI is thinking <span class="thinking-dots"><span></span><span></span><span></span></span>', 'status-bar--o-turn');
    disableBoard();
    aiThinking = true;

    // Add a small delay so the "thinking" state is visible
    const delay = difficulty === 'hard' ? 500 : difficulty === 'medium' ? 350 : 200;
    setTimeout(() => {
      const aiMove = getAIMove();
      if (aiMove !== -1 && aiMove !== undefined) {
        makeMove(aiMove, AI);
        SFX.aiPlace();
      }

      aiThinking = false;

      if (!checkEndGame()) {
        currentPlayer = HUMAN;
        setStatus('Your turn — place <strong>X</strong>', 'status-bar--x-turn');
        enableBoard();
      }
    }, delay);
  }

  /**
   * Place a mark on the board and update the UI.
   */
  function makeMove(index, player) {
    board[index] = player;
    moveHistory.push({ player, index });
    renderBoard();
    addHistoryEntry(player, index);
  }

  /**
   * Check if the game has ended (win or draw).
   * @returns {boolean} True if the game is over
   */
  function checkEndGame() {
    const winner = checkWinnerOf(board);

    if (winner) {
      gameOver = true;
      const combo = getWinCombo();
      if (combo) highlightWin(combo);
      disableBoard();

      if (winner === HUMAN) {
        scores.x++;
        SFX.win();
        setStatus('🎉 <strong>You Win!</strong> Amazing!', 'status-bar--win');
        showResult('🎉', 'You Win!', 'You beat the AI — impressive!', 'result-modal__title--x');
        launchConfetti();
      } else {
        scores.o++;
        SFX.lose();
        setStatus('🤖 <strong>AI Wins!</strong> Better luck next time.', 'status-bar--win');
        showResult('🤖', 'AI Wins!', 'The Minimax algorithm strikes again.', 'result-modal__title--o');
      }

      saveScores();
      renderScores();
      highlightActiveScore(winner);
      return true;
    }

    if (isBoardFull()) {
      gameOver = true;
      scores.draw++;
      SFX.draw();
      disableBoard();
      setStatus("🤝 <strong>It's a Draw!</strong>", 'status-bar--win');
      showResult('🤝', "It's a Draw!", 'A hard-fought battle.', 'result-modal__title--draw');
      saveScores();
      renderScores();
      return true;
    }

    return false;
  }

  /** Show the result overlay modal */
  function showResult(emoji, title, sub, titleClass) {
    $resultEmoji.textContent = emoji;
    $resultTitle.textContent = title;
    $resultTitle.className   = 'result-modal__title ' + titleClass;
    $resultSub.textContent   = sub;

    setTimeout(() => {
      $overlay.classList.add('result-overlay--visible');
    }, 800);
  }

  /** Hide the result overlay */
  function hideResult() {
    $overlay.classList.remove('result-overlay--visible');
  }

  /** Briefly highlight the winning score card */
  function highlightActiveScore(winner) {
    document.querySelectorAll('.score-card').forEach(c => c.classList.remove('score-card--active'));
    if (winner === HUMAN) {
      document.getElementById('score-card-x').classList.add('score-card--active');
    } else if (winner === AI) {
      document.getElementById('score-card-o').classList.add('score-card--active');
    } else {
      document.getElementById('score-card-draw').classList.add('score-card--active');
    }
  }

  /** Restart the game (new round, keep scores) */
  function restartGame() {
    board = Array(9).fill(EMPTY);
    currentPlayer = HUMAN;
    gameOver = false;
    aiThinking = false;
    moveHistory = [];

    renderBoard();
    clearHistory();
    enableBoard();
    hideResult();
    setStatus('Your turn — place <strong>X</strong>', 'status-bar--x-turn');

    // Remove win lines
    document.querySelectorAll('.win-line').forEach(el => el.remove());
    document.querySelectorAll('.score-card').forEach(c => c.classList.remove('score-card--active'));

    SFX.click();
  }

  /** Reset all scores to zero */
  function resetScores() {
    scores = { x: 0, o: 0, draw: 0 };
    saveScores();
    renderScores();
    restartGame();
  }

  // ════════════════════════════════════════════════════════════
  //  SCORE PERSISTENCE (localStorage)
  // ════════════════════════════════════════════════════════════

  function loadScores() {
    try {
      const saved = JSON.parse(localStorage.getItem('ttt-scores'));
      if (saved && typeof saved.x === 'number') return saved;
    } catch (_) {}
    return { x: 0, o: 0, draw: 0 };
  }

  function saveScores() {
    try {
      localStorage.setItem('ttt-scores', JSON.stringify(scores));
    } catch (_) {}
  }

  // ════════════════════════════════════════════════════════════
  //  THEME TOGGLE
  // ════════════════════════════════════════════════════════════

  function initTheme() {
    const saved = localStorage.getItem('ttt-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    updateThemeIcon(saved);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ttt-theme', next);
    updateThemeIcon(next);
    // Update theme-color meta
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', next === 'dark' ? '#0a0a1a' : '#f0f0f8');
    SFX.click();
  }

  function updateThemeIcon(theme) {
    $btnTheme.textContent = theme === 'dark' ? '🌙' : '☀️';
  }

  // ════════════════════════════════════════════════════════════
  //  SOUND TOGGLE
  // ════════════════════════════════════════════════════════════

  function initSound() {
    const saved = localStorage.getItem('ttt-sound');
    soundEnabled = saved !== 'false';
    updateSoundIcon();
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    localStorage.setItem('ttt-sound', soundEnabled);
    updateSoundIcon();
  }

  function updateSoundIcon() {
    $btnSound.textContent = soundEnabled ? '🔊' : '🔇';
  }

  // ════════════════════════════════════════════════════════════
  //  DIFFICULTY SELECTOR
  // ════════════════════════════════════════════════════════════

  function setDifficulty(level) {
    difficulty = level;
    $diffBtns.forEach(btn => {
      const isActive = btn.dataset.difficulty === level;
      btn.classList.toggle('difficulty-btn--active', isActive);
      btn.setAttribute('aria-checked', isActive);
    });
    localStorage.setItem('ttt-difficulty', level);
    restartGame();
  }

  function initDifficulty() {
    const saved = localStorage.getItem('ttt-difficulty') || 'medium';
    difficulty = saved;
    $diffBtns.forEach(btn => {
      const isActive = btn.dataset.difficulty === saved;
      btn.classList.toggle('difficulty-btn--active', isActive);
      btn.setAttribute('aria-checked', isActive);
    });
  }

  // ════════════════════════════════════════════════════════════
  //  CONFETTI CELEBRATION 🎊
  // ════════════════════════════════════════════════════════════

  function launchConfetti() {
    const ctx = $canvas.getContext('2d');
    $canvas.width  = window.innerWidth;
    $canvas.height = window.innerHeight;

    const particles = [];
    const colors = ['#ff6b6b', '#4ecdc4', '#7c5cfc', '#ffd93d', '#ff9ff3', '#54a0ff', '#5f27cd'];

    // Create 120 particles
    for (let i = 0; i < 120; i++) {
      particles.push({
        x: Math.random() * $canvas.width,
        y: Math.random() * $canvas.height - $canvas.height,
        w: Math.random() * 10 + 5,
        h: Math.random() * 6 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 4,
        vy: Math.random() * 3 + 2,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 8,
        opacity: 1,
      });
    }

    let frame = 0;
    const maxFrames = 180; // ~3 seconds at 60fps

    function animate() {
      frame++;
      if (frame > maxFrames) {
        ctx.clearRect(0, 0, $canvas.width, $canvas.height);
        return;
      }

      ctx.clearRect(0, 0, $canvas.width, $canvas.height);

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;  // Gravity
        p.rotation += p.rotationSpeed;

        // Fade out in last 60 frames
        if (frame > maxFrames - 60) {
          p.opacity = Math.max(0, 1 - (frame - (maxFrames - 60)) / 60);
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });

      requestAnimationFrame(animate);
    }

    animate();
  }

  // ════════════════════════════════════════════════════════════
  //  EVENT LISTENERS
  // ════════════════════════════════════════════════════════════

  // Cell clicks
  $cells.forEach(cell => {
    cell.addEventListener('click', handleCellClick);
  });

  // Buttons
  $btnRestart.addEventListener('click', restartGame);
  $btnReset.addEventListener('click', resetScores);
  $btnAgain.addEventListener('click', () => { hideResult(); restartGame(); });
  $btnClose.addEventListener('click', hideResult);
  $btnTheme.addEventListener('click', toggleTheme);
  $btnSound.addEventListener('click', toggleSound);

  // Difficulty buttons
  $diffBtns.forEach(btn => {
    btn.addEventListener('click', () => setDifficulty(btn.dataset.difficulty));
  });

  // Close modal on overlay click
  $overlay.addEventListener('click', (e) => {
    if (e.target === $overlay) hideResult();
  });

  // Close modal on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideResult();
  });

  // Handle window resize for confetti canvas
  window.addEventListener('resize', () => {
    $canvas.width  = window.innerWidth;
    $canvas.height = window.innerHeight;
  });

  // ════════════════════════════════════════════════════════════
  //  INITIALIZATION
  // ════════════════════════════════════════════════════════════

  function init() {
    initTheme();
    initSound();
    initDifficulty();
    renderScores();
    renderBoard();
    setStatus('Your turn — place <strong>X</strong>', 'status-bar--x-turn');
  }

  init();

})();
