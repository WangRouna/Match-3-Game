// 小鬼消消乐 - 渲染器

/**
 * 6 种小鬼的视觉配置
 * 每种小鬼包含颜色和 SVG 表情路径
 */
const GHOST_VISUALS = [
  // 0: 紫色惊讶鬼
  {
    color: '#9B59B6',
    darkColor: '#7D3C98',
    name: '惊讶鬼',
    svgFace: `
      <!-- 圆眼左 -->
      <circle cx="35" cy="42" r="7" fill="white"/>
      <circle cx="35" cy="42" r="4" fill="#333"/>
      <!-- 圆眼右 -->
      <circle cx="65" cy="42" r="7" fill="white"/>
      <circle cx="65" cy="42" r="4" fill="#333"/>
      <!-- O形嘴 -->
      <ellipse cx="50" cy="62" rx="8" ry="9" fill="#333"/>
      <ellipse cx="50" cy="62" rx="5" ry="6" fill="#7D3C98"/>
    `,
  },
  // 1: 绿色开心鬼
  {
    color: '#2ECC71',
    darkColor: '#1A9E50',
    name: '开心鬼',
    svgFace: `
      <!-- 弯眼左（闭合弧线） -->
      <path d="M28 40 Q35 34 42 40" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>
      <!-- 弯眼右 -->
      <path d="M58 40 Q65 34 72 40" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>
      <!-- 上扬嘴角（笑脸弧） -->
      <path d="M34 58 Q50 72 66 58" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>
    `,
  },
  // 2: 橙色生气鬼
  {
    color: '#E67E22',
    darkColor: '#BA6010',
    name: '生气鬼',
    svgFace: `
      <!-- 皱眉左 -->
      <path d="M28 38 Q35 44 42 38" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>
      <!-- 皱眉右 -->
      <path d="M58 38 Q65 44 72 38" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>
      <!-- 眼睛左 -->
      <ellipse cx="35" cy="46" rx="5" ry="4" fill="#333"/>
      <!-- 眼睛右 -->
      <ellipse cx="65" cy="46" rx="5" ry="4" fill="#333"/>
      <!-- 下撇嘴 -->
      <path d="M34 66 Q50 56 66 66" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>
    `,
  },
  // 3: 蓝色哭泣鬼
  {
    color: '#3498DB',
    darkColor: '#1A6FA8',
    name: '哭泣鬼',
    svgFace: `
      <!-- 眼睛左（弯弧，哭眼） -->
      <path d="M28 42 Q35 36 42 42" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>
      <!-- 眼睛右 -->
      <path d="M58 42 Q65 36 72 42" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>
      <!-- 泪滴左 -->
      <ellipse cx="32" cy="52" rx="3" ry="5" fill="#AED6F1"/>
      <!-- 泪滴右 -->
      <ellipse cx="68" cy="52" rx="3" ry="5" fill="#AED6F1"/>
      <!-- 弯嘴（哭脸） -->
      <path d="M34 66 Q50 56 66 66" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>
    `,
  },
  // 4: 粉色害羞鬼
  {
    color: '#FF69B4',
    darkColor: '#CC3D82',
    name: '害羞鬼',
    svgFace: `
      <!-- 半闭眼左 -->
      <path d="M28 42 Q35 38 42 42" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>
      <line x1="28" y1="42" x2="42" y2="42" stroke="#333" stroke-width="2.5"/>
      <!-- 半闭眼右 -->
      <path d="M58 42 Q65 38 72 42" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>
      <line x1="58" y1="42" x2="72" y2="42" stroke="#333" stroke-width="2.5"/>
      <!-- 腮红左 -->
      <ellipse cx="28" cy="56" rx="9" ry="6" fill="#FF9EC4" opacity="0.7"/>
      <!-- 腮红右 -->
      <ellipse cx="72" cy="56" rx="9" ry="6" fill="#FF9EC4" opacity="0.7"/>
      <!-- 小嘴 -->
      <path d="M42 62 Q50 68 58 62" stroke="#333" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    `,
  },
  // 5: 黄色调皮鬼
  {
    color: '#F1C40F',
    darkColor: '#C09B0A',
    name: '调皮鬼',
    svgFace: `
      <!-- 眨眼左（闭合线） -->
      <line x1="28" y1="42" x2="42" y2="42" stroke="#333" stroke-width="3" stroke-linecap="round"/>
      <!-- 睁眼右 -->
      <circle cx="65" cy="42" r="6" fill="white"/>
      <circle cx="65" cy="42" r="3.5" fill="#333"/>
      <!-- 吐舌头 -->
      <path d="M38 60 Q50 70 62 60" stroke="#333" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="50" cy="68" rx="7" ry="5" fill="#E74C3C"/>
    `,
  },
];

/**
 * Renderer 类：负责将游戏状态渲染为 DOM 元素
 */
export class Renderer {
  /**
   * @param {HTMLElement} boardElement - 游戏板 DOM 容器
   */
  constructor(boardElement) {
    this.boardElement = boardElement;
    this._comboTimeout = null;
  }

  /**
   * 渲染整个游戏板
   * @param {import('./game.js').GameState} state
   */
  renderBoard(state) {
    this.boardElement.innerHTML = '';
    const size = state.board.length;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.row = r;
        cell.dataset.col = c;

        const ghostType = state.board[r][c];
        if (ghostType !== null) {
          this.renderGhost(ghostType, cell);
        }

        this.boardElement.appendChild(cell);
      }
    }
  }

  /**
   * 在指定单元格内渲染一个小鬼（inline SVG）
   * @param {number} ghost - 小鬼类型（0-5）
   * @param {HTMLElement} cell - 目标单元格 DOM 元素
   */
  renderGhost(ghost, cell) {
    const visual = GHOST_VISUALS[ghost];
    if (!visual) return;

    const svg = `<svg
      class="ghost-svg"
      viewBox="0 0 100 110"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="${visual.name}"
      role="img"
    >
      <!-- 小鬼身体 -->
      <ellipse cx="50" cy="48" rx="38" ry="36" fill="${visual.color}"/>
      <!-- 底部波浪裙摆 -->
      <path d="M12 70 Q12 90 22 90 Q32 90 32 78 Q32 90 42 90 Q52 90 52 78 Q52 90 62 90 Q72 90 72 78 Q72 90 82 90 Q88 90 88 70 Z"
            fill="${visual.color}"/>
      <!-- 身体高光 -->
      <ellipse cx="38" cy="32" rx="10" ry="7" fill="white" opacity="0.25"/>
      <!-- 表情 -->
      ${visual.svgFace}
    </svg>`;

    cell.innerHTML = svg;
    cell.dataset.ghost = ghost;
  }

  /**
   * 为选中单元格添加 box-shadow 发光高亮
   * @param {number} row
   * @param {number} col
   */
  highlightCell(row, col) {
    this.clearHighlight();
    const cell = this._getCell(row, col);
    if (cell) {
      cell.classList.add('cell--selected');
    }
  }

  /**
   * 清除所有单元格的高亮状态
   */
  clearHighlight() {
    const highlighted = this.boardElement.querySelectorAll('.cell--selected');
    highlighted.forEach(el => el.classList.remove('cell--selected'));
  }

  /**
   * 更新分数和步数显示
   * @param {number} score
   * @param {number} moves
   */
  renderScore(score, moves) {
    const scoreEl = document.getElementById('score-value');
    const movesEl = document.getElementById('moves-value');
    if (scoreEl) scoreEl.textContent = score;
    if (movesEl) movesEl.textContent = moves;
  }

  /**
   * 连击 ≥ 2 时显示连击提示文字，带淡入淡出动画
   * @param {number} combo
   */
  showComboText(combo) {
    if (combo < 2) return;

    // 清除上一个连击提示
    if (this._comboTimeout) {
      clearTimeout(this._comboTimeout);
      this._comboTimeout = null;
    }

    let comboEl = document.getElementById('combo-text');
    if (!comboEl) {
      comboEl = document.createElement('div');
      comboEl.id = 'combo-text';
      document.body.appendChild(comboEl);
    }

    comboEl.textContent = `${combo}连击！`;
    comboEl.className = 'combo-text combo-text--show';

    this._comboTimeout = setTimeout(() => {
      comboEl.className = 'combo-text combo-text--hide';
    }, 1200);
  }

  /**
   * 显示游戏结束覆盖层，包含最终得分和"再玩一次"按钮
   * @param {number} score
   */
  showGameOver(score) {
    let overlay = document.getElementById('game-over-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'game-over-overlay';
      overlay.className = 'game-over-overlay';
      document.body.appendChild(overlay);
    }

    overlay.innerHTML = `
      <div class="game-over-panel">
        <h2 class="game-over-title">游戏结束</h2>
        <p class="game-over-score-label">最终得分</p>
        <p class="game-over-score">${score}</p>
        <button class="btn-restart" id="btn-restart">再玩一次</button>
      </div>
    `;
    overlay.classList.add('game-over-overlay--visible');
  }

  /**
   * 隐藏游戏结束覆盖层
   */
  hideGameOver() {
    const overlay = document.getElementById('game-over-overlay');
    if (overlay) {
      overlay.classList.remove('game-over-overlay--visible');
    }
  }

  /**
   * 获取指定行列的单元格 DOM 元素
   * @private
   */
  _getCell(row, col) {
    return this.boardElement.querySelector(`[data-row="${row}"][data-col="${col}"]`);
  }
}
