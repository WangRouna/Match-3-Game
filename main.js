// 小鬼消消乐 - 主入口，串联所有模块
import { GameLogic } from './game.js';
import { Renderer } from './renderer.js';
import { AnimationEngine } from './animation.js';

const boardEl = document.getElementById('game-board');
const logic = new GameLogic();
const renderer = new Renderer(boardEl);
const anim = new AnimationEngine(boardEl);

// ── 辅助：获取单元格 DOM ──────────────────────────────────────────
function getCell(row, col) {
  return boardEl.querySelector(`[data-row="${row}"][data-col="${col}"]`);
}

function getCellsForCoords(coords) {
  return coords.map(({ row, col }) => getCell(row, col)).filter(Boolean);
}

// ── 带动画的连击主循环 ────────────────────────────────────────────
async function runComboLoopWithAnim() {
  let groups = logic.detectMatches();
  while (groups.length > 0) {
    // 收集所有待消除单元格（去重）
    const seen = new Set();
    const coords = [];
    for (const g of groups) {
      for (const c of g.cells) {
        const key = `${c.row},${c.col}`;
        if (!seen.has(key)) { seen.add(key); coords.push(c); }
      }
    }

    // 消除动画
    await anim.animateEliminate(getCellsForCoords(coords));

    // 更新逻辑状态（消除 + 计分）
    logic.eliminateMatches(groups);
    renderer.renderScore(logic.state.score, logic.state.moves);

    // 连击提示
    if (logic.state.comboCounter >= 2) {
      renderer.showComboText(logic.state.comboCounter);
      anim.animateCombo(logic.state.comboCounter); // 不 await，让震动与下落并行
    }

    logic.state.comboCounter++;

    // 填充逻辑
    logic.refill();

    // 重新渲染棋盘，然后播放下落动画
    renderer.renderBoard(logic.state);
    const allCells = Array.from(boardEl.querySelectorAll('.cell'));
    await anim.animateFall(allCells);

    groups = logic.detectMatches();
  }
  logic.state.comboCounter = 1;
}

// ── 处理单元格点击 ────────────────────────────────────────────────
async function handleCellClick(row, col) {
  if (logic.state.isAnimating || logic.state.isGameOver) return;

  const sel = logic.state.selectedCell;

  // 第一次点击：选中
  if (sel === null) {
    logic.state.selectedCell = { row, col };
    renderer.highlightCell(row, col);
    return;
  }

  // 点击同一格：取消选中
  if (sel.row === row && sel.col === col) {
    logic.state.selectedCell = null;
    renderer.clearHighlight();
    return;
  }

  const dr = Math.abs(row - sel.row);
  const dc = Math.abs(col - sel.col);
  const isAdjacent = (dr === 1 && dc === 0) || (dr === 0 && dc === 1);

  // 非相邻：重新选中
  if (!isAdjacent) {
    logic.state.selectedCell = { row, col };
    renderer.highlightCell(row, col);
    return;
  }

  // 相邻：尝试交换
  renderer.clearHighlight();
  logic.state.selectedCell = null;
  logic.state.isAnimating = true;

  const cell1El = getCell(sel.row, sel.col);
  const cell2El = getCell(row, col);

  // 交换动画
  await anim.animateSwap(cell1El, cell2El);

  // 临时交换逻辑状态，检测匹配
  const board = logic.state.board;
  const tmp = board[sel.row][sel.col];
  board[sel.row][sel.col] = board[row][col];
  board[row][col] = tmp;

  const groups = logic.detectMatches();

  if (groups.length === 0) {
    // 无匹配：回退动画
    board[row][col] = board[sel.row][sel.col];
    board[sel.row][sel.col] = tmp;
    await anim.animateInvalidSwap(cell1El, cell2El);
    renderer.renderBoard(logic.state);
  } else {
    // 有匹配：扣步数，进入连击循环
    logic.state.moves--;
    renderer.renderScore(logic.state.score, logic.state.moves);
    renderer.renderBoard(logic.state);
    await runComboLoopWithAnim();

    // 死局检测
    if (logic.checkDeadlock()) {
      logic.reshuffleBoard();
      renderer.renderBoard(logic.state);
      const allCells = Array.from(boardEl.querySelectorAll('.cell'));
      await anim.animateSpawn(allCells);
    }

    // 游戏结束检测
    if (logic.state.moves <= 0) {
      logic.state.isGameOver = true;
      renderer.showGameOver(logic.state.score);
    }
  }

  logic.state.isAnimating = false;
}

// ── 绑定点击事件（事件委托） ──────────────────────────────────────
boardEl.addEventListener('click', (e) => {
  const cell = e.target.closest('.cell');
  if (!cell) return;
  const row = parseInt(cell.dataset.row, 10);
  const col = parseInt(cell.dataset.col, 10);
  handleCellClick(row, col);
});

// ── 触摸支持 ─────────────────────────────────────────────────────
boardEl.addEventListener('touchend', (e) => {
  e.preventDefault();
  const touch = e.changedTouches[0];
  const el = document.elementFromPoint(touch.clientX, touch.clientY);
  const cell = el && el.closest('.cell');
  if (!cell) return;
  const row = parseInt(cell.dataset.row, 10);
  const col = parseInt(cell.dataset.col, 10);
  handleCellClick(row, col);
}, { passive: false });

// ── 再玩一次 ─────────────────────────────────────────────────────
document.addEventListener('click', (e) => {
  if (e.target.id === 'btn-restart') {
    renderer.hideGameOver();
    startGame();
  }
});

// ── 启动游戏 ─────────────────────────────────────────────────────
function startGame() {
  logic.initBoard();
  renderer.renderBoard(logic.state);
  renderer.renderScore(logic.state.score, logic.state.moves);
  // 初始淡入动画
  const allCells = Array.from(boardEl.querySelectorAll('.cell'));
  anim.animateSpawn(allCells);
}

startGame();
