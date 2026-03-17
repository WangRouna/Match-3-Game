# 实现计划：小鬼消消乐

## 概述

基于设计文档，将游戏拆分为以下增量实现步骤：先搭建项目结构和数据模型，再实现核心逻辑，然后添加渲染和动画，最后完成输入处理和游戏流程的整体串联。

## 任务

- [x] 1. 搭建项目结构与核心数据模型
  - 创建 `game.js`（或在 `index.html` 中内联），定义 `GhostType` 常量（0-5 六种类型）
  - 定义 `GameState` 类，包含 `board`、`score`、`moves`、`comboCounter`、`selectedCell`、`isAnimating`、`isGameOver` 字段
  - 定义 `MatchGroup` 数据结构 `{ cells, type, direction }`
  - 配置 Vitest 测试环境（`package.json` + `vitest.config.js`），安装 `vitest` 和 `fast-check`
  - _需求：1.1, 1.4, 1.5, 6.1_

- [x] 2. 实现游戏逻辑核心：初始化与匹配检测
  - [x] 2.1 实现 `GameLogic.initBoard()`
    - 随机填充 8×8 棋盘，循环重新生成直到无初始匹配组且存在合法交换
    - 初始化 `score=0`、`moves=30`、`comboCounter=1`
    - _需求：1.2, 1.3, 1.4, 1.5_

  - [x]* 2.2 为属性 1 编写属性测试：初始化无匹配
    - **属性 1：初始化无匹配**
    - **验证：需求 1.3**
    - `// Feature: ghost-match-game, Property 1: 初始化无匹配`
    - 使用 fast-check 生成随机种子，断言 `initBoard()` 后 `detectMatches()` 返回空数组

  - [x]* 2.3 为属性 2 编写属性测试：初始状态正确
    - **属性 2：初始状态正确**
    - **验证：需求 1.4, 1.5, 6.1**
    - `// Feature: ghost-match-game, Property 2: 初始状态正确`
    - 断言任意初始化后 `score===0`、`moves===30`、`comboCounter===1`

  - [x] 2.4 实现 `GameLogic.detectMatches()`
    - 扫描所有行（水平）和列（垂直），找出长度 ≥ 3 的同类型连续序列
    - 返回 `MatchGroup[]`，支持同一次检测中多个匹配组
    - _需求：4.1, 4.2_

  - [x]* 2.5 为匹配检测编写单元测试
    - 测试水平三连、垂直三连、交叉匹配、四连、五连等具体棋盘布局
    - _需求：4.1, 4.2_

- [x] 3. 实现游戏逻辑核心：消除、填充与连击
  - [x] 3.1 实现 `GameLogic.eliminateMatches(groups)`
    - 将匹配组中所有单元格置为空（`null`）
    - 按公式 `N × 10 × comboCounter` 计算并累加分数
    - _需求：4.3, 4.4, 4.5_

  - [x]* 3.2 为属性 5 编写属性测试：得分计算正确性
    - **属性 5：得分计算正确性**
    - **验证：需求 4.4**
    - `// Feature: ghost-match-game, Property 5: 得分计算正确性`
    - 生成随机消除场景，断言得分增量 `=== N × 10 × comboCounter`

  - [x] 3.3 实现 `GameLogic.refill()`
    - 同列上方小鬼向下移动填充空缺，列顶部生成随机新小鬼
    - _需求：5.1, 5.2_

  - [x]* 3.4 为属性 7 编写属性测试：填充后棋盘完整性
    - **属性 7：填充后棋盘完整性**
    - **验证：需求 5.1, 5.2**
    - `// Feature: ghost-match-game, Property 7: 填充后棋盘完整性`
    - 任意消除后调用 `refill()`，断言所有 64 个单元格均为 0-5 的有效类型

  - [x] 3.5 实现 `GameLogic.runComboLoop()`
    - 循环：`detectMatches()` → `eliminateMatches()` → `comboCounter++` → `refill()` → 直到无新匹配
    - 循环结束后将 `comboCounter` 重置为 1
    - _需求：5.3, 5.4, 6.2, 6.3, 6.4_

  - [x]* 3.6 为属性 6 编写属性测试：连击计数器单调递增后重置
    - **属性 6：连击计数器单调递增后重置**
    - **验证：需求 6.2, 6.4**
    - `// Feature: ghost-match-game, Property 6: 连击计数器单调递增后重置`
    - 构造多轮连击场景，断言每轮 `comboCounter` 递增，流程结束后重置为 1

- [x] 4. 检查点 —— 确保所有测试通过
  - 运行 `npx vitest --run`，确保所有测试通过，如有问题请向用户说明。

- [x] 5. 实现交换操作与步数管理
  - [x] 5.1 实现 `GameLogic.selectGhost(row, col)` 和 `GameLogic.trySwap(r1, c1, r2, c2)`
    - 验证两格是否水平或垂直相邻（拒绝对角线）
    - 执行交换 → `detectMatches()`：有匹配则进入消除流程并扣 1 步；无匹配则回退交换，步数不变
    - 处理点击非相邻单元格时取消选中并重新选中
    - _需求：3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

  - [x]* 5.2 为属性 3 编写属性测试：有效交换消耗步数
    - **属性 3：有效交换消耗步数**
    - **验证：需求 3.3**
    - `// Feature: ghost-match-game, Property 3: 有效交换消耗步数`
    - 生成随机棋盘，找到产生匹配的交换，断言 `moves` 恰好减少 1

  - [x]* 5.3 为属性 4 编写属性测试：无效交换不消耗步数
    - **属性 4：无效交换不消耗步数**
    - **验证：需求 3.4**
    - `// Feature: ghost-match-game, Property 4: 无效交换不消耗步数`
    - 生成随机棋盘，找到不产生匹配的交换，断言 `moves` 不变且两格小鬼回到原位

- [x] 6. 实现死局检测与洗牌
  - [x] 6.1 实现 `GameLogic.checkDeadlock()` 和 `GameLogic.reshuffleBoard()`
    - `checkDeadlock()`：遍历所有相邻格对，模拟交换后检测是否产生匹配，若无则返回 `true`
    - `reshuffleBoard()`：随机打乱棋盘，循环直到无初始匹配且存在合法交换，保留 `score` 和 `moves`
    - _需求：9.1, 9.2, 9.3, 9.4_

  - [x]* 6.2 为属性 8 编写属性测试：洗牌保留分数和步数
    - **属性 8：洗牌保留分数和步数**
    - **验证：需求 9.4**
    - `// Feature: ghost-match-game, Property 8: 洗牌保留分数和步数`
    - 任意游戏状态触发 `reshuffleBoard()`，断言 `score` 和 `moves` 与洗牌前完全相同

  - [x]* 6.3 为属性 9 编写属性测试：洗牌后局面有效
    - **属性 9：洗牌后局面有效**
    - **验证：需求 9.3**
    - `// Feature: ghost-match-game, Property 9: 洗牌后局面有效`
    - 任意洗牌后，断言 `detectMatches()` 返回空数组且 `checkDeadlock()` 返回 `false`

- [x] 7. 实现渲染器
  - [x] 7.1 实现 `Renderer.renderBoard(state)` 和 `Renderer.renderGhost(ghost, cell)`
    - 用 CSS + inline SVG 绘制 6 种小鬼（颜色、表情），无外部图片依赖
    - 每个小鬼居中显示，尺寸不超过单元格 80%
    - _需求：2.1, 2.2, 2.4_

  - [x] 7.2 实现 `Renderer.highlightCell()`、`Renderer.clearHighlight()`、`Renderer.renderScore()`、`Renderer.showComboText()`、`Renderer.showGameOver()`
    - 选中状态：box-shadow 发光效果
    - 实时显示当前分数和剩余步数
    - 连击 ≥ 2 时显示连击提示文字
    - 游戏结束界面包含最终得分和"再玩一次"按钮
    - _需求：2.3, 6.5, 8.2, 8.3, 8.5_

- [x] 8. 实现动画引擎
  - [ ] 8.1 实现 `AnimationEngine` 所有方法（使用 Web Animations API 或 CSS transition）
    - `animateSwap`：≤300ms 位移动画
    - `animateEliminate`：≤400ms 缩放消失或淡出
    - `animateFall`：≤300ms 下落动画
    - `animateSpawn`：≤200ms 淡入动画
    - `animateCombo`：连击特效（屏幕震动或粒子）
    - `animateInvalidSwap`：无效交换回退动画
    - 所有方法返回 `Promise<void>`，动画完成后 resolve
    - _需求：7.1, 7.2, 7.3, 7.4, 7.5_

- [x] 9. 实现输入处理与动画锁定
  - [x] 9.1 实现 `InputHandler.attach()` 和 `InputHandler.detach()`
    - 绑定点击和触摸事件到游戏板 DOM 元素
    - 动画播放期间（`isAnimating === true`）忽略所有输入
    - _需求：3.1, 7.6_

  - [ ]* 9.2 为属性 10 编写属性测试：动画期间禁止输入
    - **属性 10：动画期间禁止输入**
    - **验证：需求 7.6**
    - `// Feature: ghost-match-game, Property 10: 动画期间禁止输入`
    - 模拟 `isAnimating=true` 状态下的交换请求，断言游戏状态不发生任何变化

- [x] 10. 串联所有模块，完成游戏主流程
  - [x] 10.1 在 `index.html` 中初始化所有模块并连接主循环
    - 页面加载后调用 `GameLogic.initBoard()`，`Renderer.renderBoard()`
    - `InputHandler` 将点击事件路由到 `GameLogic.trySwap()`
    - `trySwap` 完成后依次调用 `AnimationEngine`、`runComboLoop()`、`checkDeadlock()`、`Renderer` 更新界面
    - 步数归零时触发 `Renderer.showGameOver()`，"再玩一次"按钮调用 `GameLogic.resetGame()`
    - _需求：1.1, 8.1, 8.4_

  - [x] 10.2 实现 `GameLogic.resetGame()`
    - 重置所有 `GameState` 字段，重新调用 `initBoard()`
    - _需求：8.4_

- [x] 11. 最终检查点 —— 确保所有测试通过
  - 运行 `npx vitest --run`，确保所有测试通过，如有问题请向用户说明。

## 备注

- 标有 `*` 的子任务为可选测试任务，可跳过以加快 MVP 进度
- 每个任务均引用具体需求条款以保证可追溯性
- 检查点确保增量验证，避免后期集成问题
- 属性测试使用 fast-check，每个属性最少运行 100 次迭代
- 单元测试与属性测试互补，共同覆盖游戏逻辑正确性
