// 小鬼消消乐 - 动画引擎

/**
 * 等待某个 DOM 元素（或其子元素）上的 animationend 事件，带超时保底
 * animationend 会冒泡，所以在父元素上监听也能捕获子元素的动画结束
 * @param {HTMLElement} el
 * @param {number} timeout - 超时毫秒数（保底 resolve）
 * @returns {Promise<void>}
 */
function waitForAnimation(el, timeout) {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    // animationend 冒泡，可在父元素上捕获
    el.addEventListener('animationend', finish, { once: true });
    setTimeout(finish, timeout + 50); // 超时保底
  });
}

/**
 * 等待多个元素（或其子元素）的 animationend 全部触发，带超时保底
 * @param {HTMLElement[]} els
 * @param {number} timeout
 * @returns {Promise<void>}
 */
function waitForAllAnimations(els, timeout) {
  if (els.length === 0) return Promise.resolve();
  return Promise.all(
    els.map(el => waitForAnimation(el, timeout))
  ).then(() => undefined);
}

/**
 * AnimationEngine 类：管理所有动画，提供 Promise-based 接口
 */
export class AnimationEngine {
  /**
   * @param {HTMLElement} boardElement - 游戏板 DOM 元素
   */
  constructor(boardElement) {
    this.boardElement = boardElement;
  }

  /**
   * 交换动画：两个小鬼互换位置，≤300ms
   * 使用 Web Animations API 实现 CSS transform translate
   * @param {HTMLElement} cell1El
   * @param {HTMLElement} cell2El
   * @returns {Promise<void>}
   */
  animateSwap(cell1El, cell2El) {
    const rect1 = cell1El.getBoundingClientRect();
    const rect2 = cell2El.getBoundingClientRect();

    const dx1 = rect2.left - rect1.left;
    const dy1 = rect2.top - rect1.top;
    const dx2 = rect1.left - rect2.left;
    const dy2 = rect1.top - rect2.top;

    const duration = 280;
    const easing = 'ease-in-out';

    const anim1 = cell1El.animate(
      [
        { transform: 'translate(0, 0)', zIndex: 2 },
        { transform: `translate(${dx1}px, ${dy1}px)`, zIndex: 2 },
      ],
      { duration, easing, fill: 'none' }
    );

    const anim2 = cell2El.animate(
      [
        { transform: 'translate(0, 0)', zIndex: 1 },
        { transform: `translate(${dx2}px, ${dy2}px)`, zIndex: 1 },
      ],
      { duration, easing, fill: 'none' }
    );

    return Promise.all([anim1.finished, anim2.finished]).then(() => undefined);
  }

  /**
   * 消除动画：单元格缩放消失，≤400ms
   * 添加 cell--eliminating 类，监听 animationend
   * @param {HTMLElement[]} cellEls
   * @returns {Promise<void>}
   */
  animateEliminate(cellEls) {
    if (cellEls.length === 0) return Promise.resolve();

    for (const el of cellEls) {
      el.classList.add('cell--eliminating');
    }

    return waitForAllAnimations(cellEls, 400).then(() => {
      for (const el of cellEls) {
        el.classList.remove('cell--eliminating');
      }
    });
  }

  /**
   * 下落动画：小鬼从上方落入，≤300ms
   * 添加 cell--falling 类，监听 animationend
   * @param {HTMLElement[]} cellEls
   * @returns {Promise<void>}
   */
  animateFall(cellEls) {
    if (cellEls.length === 0) return Promise.resolve();

    for (const el of cellEls) {
      el.classList.add('cell--falling');
    }

    return waitForAllAnimations(cellEls, 300).then(() => {
      for (const el of cellEls) {
        el.classList.remove('cell--falling');
      }
    });
  }

  /**
   * 淡入动画：新生成小鬼淡入，≤200ms
   * 添加 cell--spawning 类，监听 animationend
   * @param {HTMLElement[]} cellEls
   * @returns {Promise<void>}
   */
  animateSpawn(cellEls) {
    if (cellEls.length === 0) return Promise.resolve();

    for (const el of cellEls) {
      el.classList.add('cell--spawning');
    }

    return waitForAllAnimations(cellEls, 200).then(() => {
      for (const el of cellEls) {
        el.classList.remove('cell--spawning');
      }
    });
  }

  /**
   * 连击特效：屏幕震动，≤500ms（level ≥ 2）
   * 添加 board--shaking 类到游戏板元素，监听 animationend
   * @param {number} level - 连击级别（整数 ≥ 2）
   * @returns {Promise<void>}
   */
  animateCombo(level) {
    if (level < 2) return Promise.resolve();

    const target = this.boardElement;
    // 先移除再添加，确保重复触发时动画重新播放
    target.classList.remove('board--shaking');
    // 强制 reflow 使动画重置
    void target.offsetWidth;
    target.classList.add('board--shaking');

    return waitForAnimation(target, 500).then(() => {
      target.classList.remove('board--shaking');
    });
  }

  /**
   * 无效交换回退动画：抖动效果，≤300ms
   * 添加 cell--shake 类到两个单元格，监听 animationend
   * @param {HTMLElement} cell1El
   * @param {HTMLElement} cell2El
   * @returns {Promise<void>}
   */
  animateInvalidSwap(cell1El, cell2El) {
    cell1El.classList.add('cell--shake');
    cell2El.classList.add('cell--shake');

    return waitForAllAnimations([cell1El, cell2El], 300).then(() => {
      cell1El.classList.remove('cell--shake');
      cell2El.classList.remove('cell--shake');
    });
  }
}
