// 小鬼消消乐 - 核心数据模型

/**
 * 小鬼类型常量（0-5 六种类型）
 */
export const GhostType = {
  PURPLE_SURPRISED: 0, // 紫色惊讶鬼
  GREEN_HAPPY:      1, // 绿色开心鬼
  ORANGE_ANGRY:     2, // 橙色生气鬼
  BLUE_CRYING:      3, // 蓝色哭泣鬼
  PINK_SHY:         4, // 粉色害羞鬼
  YELLOW_NAUGHTY:   5, // 黄色调皮鬼
};

export const GHOST_COUNT = 6;
export const BOARD_SIZE = 8;
export const INITIAL_MOVES = 30;
export const INITIAL_SCORE = 0;
export const INITIAL_COMBO = 1;

/**
 * 游戏状态类
 */
export class GameState {
  constructor() {
    /** @type {number[][]} 8×8 二维数组，每格存储 GhostType 值（0-5）或 null */
    this.board = Array.from({ length: BOARD_SIZE }, () => new Array(BOARD_SIZE).fill(null));
    /** @type {number} 当前分数 */
    this.score = INITIAL_SCORE;
    /** @type {number} 剩余步数 */
    this.moves = INITIAL_MOVES;
    /** @type {number} 连击计数器（初始为 1） */
    this.comboCounter = INITIAL_COMBO;
    /** @type {{row: number, col: number} | null} 当前选中的单元格 */
    this.selectedCell = null;
    /** @type {boolean} 是否正在播放动画 */
    this.isAnimating = false;
    /** @type {boolean} 游戏是否结束 */
    this.isGameOver = false;
  }
}

/**
 * 创建一个 MatchGroup 数据结构
 * @param {{row: number, col: number}[]} cells - 匹配组中所有单元格坐标
 * @param {number} type - 小鬼类型（0-5）
 * @param {'H' | 'V'} direction - 水平（H）或垂直（V）
 * @returns {{ cells: {row: number, col: number}[], type: number, direction: 'H' | 'V' }}
 */
export function createMatchGroup(cells, type, direction) {
  return { cells, type, direction };
}

/**
 * 游戏逻辑类
 */
export class GameLogic {
  constructor() {
    this.state = new GameState();
  }

  /**
   * 初始化游戏板：随机填充 8×8，确保无初始匹配且存在合法交换
   */
  initBoard() {
    this.state.score = INITIAL_SCORE;
    this.state.moves = INITIAL_MOVES;
    this.state.comboCounter = INITIAL_COMBO;
    this.state.selectedCell = null;
    this.state.isAnimating = false;
    this.state.isGameOver = false;

    let attempts = 0;
    do {
      this._fillBoardRandom();
      attempts++;
      // 防止无限循环（理论上不会发生）
      if (attempts > 1000) break;
    } while (this.detectMatches().length > 0 || !this._hasValidSwap());
  }

  /**
   * 随机填充整个棋盘
   * @private
   */
  _fillBoardRandom() {
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        this.state.board[r][c] = Math.floor(Math.random() * GHOST_COUNT);
      }
    }
  }

  /**
   * 检测棋盘上是否存在至少一个合法交换（交换后能产生匹配）
   * @returns {boolean}
   * @private
   */
  _hasValidSwap() {
    const board = this.state.board;
    // 检查水平相邻
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE - 1; c++) {
        // 临时交换
        const tmp = board[r][c];
        board[r][c] = board[r][c + 1];
        board[r][c + 1] = tmp;
        const hasMatch = this.detectMatches().length > 0;
        // 还原
        board[r][c + 1] = board[r][c];
        board[r][c] = tmp;
        if (hasMatch) return true;
      }
    }
    // 检查垂直相邻
    for (let r = 0; r < BOARD_SIZE - 1; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const tmp = board[r][c];
        board[r][c] = board[r + 1][c];
        board[r + 1][c] = tmp;
        const hasMatch = this.detectMatches().length > 0;
        board[r + 1][c] = board[r][c];
        board[r][c] = tmp;
        if (hasMatch) return true;
      }
    }
    return false;
  }

  /**
   * 消除匹配组中所有单元格，并按公式 N × 10 × comboCounter 累加分数
   * N 为本次消除的小鬼总数（去重）
   * @param {Array<{cells: {row:number,col:number}[], type: number, direction: 'H'|'V'}>} groups
   */
  eliminateMatches(groups) {
    // 收集所有需要消除的单元格（去重）
    const seen = new Set();
    const toEliminate = [];
    for (const group of groups) {
      for (const cell of group.cells) {
        const key = `${cell.row},${cell.col}`;
        if (!seen.has(key)) {
          seen.add(key);
          toEliminate.push(cell);
        }
      }
    }
    const N = toEliminate.length;
    // 将单元格置为 null
    for (const { row, col } of toEliminate) {
      this.state.board[row][col] = null;
    }
    // 累加分数
    this.state.score += N * 10 * this.state.comboCounter;
  }

  /**
   * 填充空缺：同列上方小鬼向下移动，列顶部生成随机新小鬼
   */
  refill() {
    const board = this.state.board;
    for (let c = 0; c < BOARD_SIZE; c++) {
      // 从底部向上收集非 null 的小鬼
      const ghosts = [];
      for (let r = BOARD_SIZE - 1; r >= 0; r--) {
        if (board[r][c] !== null) {
          ghosts.push(board[r][c]);
        }
      }
      // 从底部填回已有小鬼，顶部补充随机新小鬼
      for (let r = BOARD_SIZE - 1; r >= 0; r--) {
        const idx = BOARD_SIZE - 1 - r;
        if (idx < ghosts.length) {
          board[r][c] = ghosts[idx];
        } else {
          board[r][c] = Math.floor(Math.random() * GHOST_COUNT);
        }
      }
    }
  }

  /**
   * 连击主循环（同步，不含动画）：
   * 循环 detectMatches → eliminateMatches → comboCounter++ → refill，直到无新匹配
   * 循环结束后将 comboCounter 重置为 1
   */
  runComboLoop() {
    let groups = this.detectMatches();
    while (groups.length > 0) {
      this.eliminateMatches(groups);
      this.state.comboCounter++;
      this.refill();
      groups = this.detectMatches();
    }
    this.state.comboCounter = 1;
  }

  /**
   * 选中小鬼（需求 3.1, 3.2, 3.5, 3.6）
   * - 动画播放中忽略操作
   * - 无选中：将该格设为 selectedCell
   * - 已有选中：
   *   - 相邻格：调用 trySwap
   *   - 非相邻格：取消选中，重新选中新格
   * @param {number} row
   * @param {number} col
   */
  selectGhost(row, col) {
    if (this.state.isAnimating) return;

    const sel = this.state.selectedCell;
    if (sel === null) {
      this.state.selectedCell = { row, col };
      return;
    }

    const dr = Math.abs(row - sel.row);
    const dc = Math.abs(col - sel.col);
    const isAdjacent = (dr === 1 && dc === 0) || (dr === 0 && dc === 1);

    if (isAdjacent) {
      this.trySwap(sel.row, sel.col, row, col);
    } else {
      // 非相邻：取消选中，重新选中新格
      this.state.selectedCell = { row, col };
    }
  }

  /**
   * 尝试交换两格小鬼（需求 3.2, 3.3, 3.4, 3.6）
   * - 仅允许水平或垂直相邻（拒绝对角线）
   * - 有匹配：runComboLoop，moves--，清除 selectedCell
   * - 无匹配：回退交换，步数不变，清除 selectedCell
   * @param {number} r1
   * @param {number} c1
   * @param {number} r2
   * @param {number} c2
   * @returns {{ valid: boolean, hasMatch: boolean }}
   */
  trySwap(r1, c1, r2, c2) {
    const dr = Math.abs(r2 - r1);
    const dc = Math.abs(c2 - c1);
    const isAdjacent = (dr === 1 && dc === 0) || (dr === 0 && dc === 1);

    if (!isAdjacent) {
      return { valid: false, hasMatch: false };
    }

    const board = this.state.board;
    // 执行交换
    const tmp = board[r1][c1];
    board[r1][c1] = board[r2][c2];
    board[r2][c2] = tmp;

    const groups = this.detectMatches();
    if (groups.length > 0) {
      // 有匹配：消除流程 + 扣步数
      this.runComboLoop();
      this.state.moves--;
      this.state.selectedCell = null;
      return { valid: true, hasMatch: true };
    } else {
      // 无匹配：回退交换
      board[r2][c2] = board[r1][c1];
      board[r1][c1] = tmp;
      this.state.selectedCell = null;
      return { valid: true, hasMatch: false };
    }
  }

  /**
   * 检测当前棋盘是否为死局（无任何合法交换）
   * 是 _hasValidSwap() 的公开版本，返回值取反
   * @returns {boolean} true 表示死局，false 表示存在合法交换
   */
  checkDeadlock() {
    return !this._hasValidSwap();
  }

  /**
   * 重新洗牌棋盘：随机打乱，循环直到无初始匹配且存在合法交换
   * 保留 score 和 moves 不变（需求 9.3, 9.4）
   */
  reshuffleBoard() {
    const savedScore = this.state.score;
    const savedMoves = this.state.moves;

    let attempts = 0;
    do {
      this._fillBoardRandom();
      attempts++;
      if (attempts > 1000) break;
    } while (this.detectMatches().length > 0 || !this._hasValidSwap());

    // 保留分数和步数
    this.state.score = savedScore;
    this.state.moves = savedMoves;
  }

  /**
   * 检测棋盘上所有水平和垂直方向的匹配组（长度 ≥ 3）
   * @returns {Array<{cells: {row:number,col:number}[], type: number, direction: 'H'|'V'}>}
   */
  detectMatches() {
    const board = this.state.board;
    const groups = [];

    // 水平扫描
    for (let r = 0; r < BOARD_SIZE; r++) {
      let c = 0;
      while (c < BOARD_SIZE) {
        const type = board[r][c];
        if (type === null) { c++; continue; }
        let end = c + 1;
        while (end < BOARD_SIZE && board[r][end] === type) end++;
        if (end - c >= 3) {
          const cells = [];
          for (let k = c; k < end; k++) cells.push({ row: r, col: k });
          groups.push(createMatchGroup(cells, type, 'H'));
        }
        c = end;
      }
    }

    // 垂直扫描
    for (let c = 0; c < BOARD_SIZE; c++) {
      let r = 0;
      while (r < BOARD_SIZE) {
        const type = board[r][c];
        if (type === null) { r++; continue; }
        let end = r + 1;
        while (end < BOARD_SIZE && board[end][c] === type) end++;
        if (end - r >= 3) {
          const cells = [];
          for (let k = r; k < end; k++) cells.push({ row: k, col: c });
          groups.push(createMatchGroup(cells, type, 'V'));
        }
        r = end;
      }
    }

    return groups;
  }

    /**
       * 重置游戏：清空所有状态并重新初始化棋盘（需求 8.4）
       */
      resetGame() {
        this.state = new GameState();
        this.initBoard();
      }
}

