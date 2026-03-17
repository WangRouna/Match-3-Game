# 设计文档：小鬼消消乐

## 概述

"小鬼消消乐"是一款纯前端的 HTML5 休闲消除游戏，运行于单个 HTML 页面中，无需后端服务。游戏采用经典的三消玩法：玩家在 8×8 网格上交换相邻小鬼，形成三连或更多连线后触发消除、填充和连击流程。

技术栈选择：
- 纯 HTML5 + CSS3 + 原生 JavaScript（ES6+）
- 使用 CSS 动画和 Web Animations API 处理动画效果
- 使用 HTML5 Canvas 或纯 CSS/SVG 绘制小鬼角色（无外部图片依赖）
- 单文件或少量文件结构，便于在 Netlify 静态托管

---

## 架构

游戏采用模块化的 MVC 风格架构，将游戏逻辑、渲染和动画分离：

```mermaid
graph TD
    A[用户输入 Input Handler] --> B[游戏逻辑 Game Logic]
    B --> C[状态管理 Game State]
    C --> D[渲染器 Renderer]
    C --> E[动画引擎 Animation Engine]
    B --> E
    D --> F[DOM / Canvas]
    E --> F
```

### 核心模块

| 模块 | 职责 |
|------|------|
| `GameState` | 持有游戏板数据、分数、步数、连击计数器等状态 |
| `GameLogic` | 匹配检测、消除、填充、连击、无效局面检测 |
| `Renderer` | 将 GameState 渲染为 DOM 元素，绘制小鬼角色 |
| `AnimationEngine` | 管理所有动画队列，提供 Promise-based 动画接口 |
| `InputHandler` | 处理点击/触摸事件，转发给 GameLogic |

### 游戏主循环

```mermaid
sequenceDiagram
    participant P as 玩家
    participant IH as InputHandler
    participant GL as GameLogic
    participant AE as AnimationEngine
    participant R as Renderer

    P->>IH: 点击小鬼 A
    IH->>GL: selectGhost(A)
    GL->>R: 高亮显示 A
    P->>IH: 点击相邻小鬼 B
    IH->>GL: trySwap(A, B)
    GL->>AE: 播放交换动画
    AE-->>GL: 动画完成
    GL->>GL: detectMatches()
    alt 有匹配组
        GL->>AE: 播放消除动画
        AE-->>GL: 动画完成
        GL->>GL: calculateScore()
        GL->>GL: refill()
        GL->>AE: 播放下落/淡入动画
        AE-->>GL: 动画完成
        GL->>GL: detectMatches() (连击检测)
    else 无匹配组
        GL->>AE: 播放回退动画
        AE-->>GL: 动画完成
    end
    GL->>R: 更新界面
```

---

## 组件与接口

### GameState

```javascript
class GameState {
  board: Ghost[][]        // 8×8 二维数组
  score: number           // 当前分数
  moves: number           // 剩余步数
  comboCounter: number    // 连击计数器（初始为 1）
  selectedCell: {row, col} | null  // 当前选中的单元格
  isAnimating: boolean    // 是否正在播放动画
  isGameOver: boolean     // 游戏是否结束
}
```

### GameLogic 接口

```javascript
class GameLogic {
  initBoard(): void                          // 初始化游戏板（无初始匹配）
  selectGhost(row, col): void                // 选中小鬼
  trySwap(r1, c1, r2, c2): Promise<void>    // 尝试交换
  detectMatches(): MatchGroup[]              // 检测所有匹配组
  eliminateMatches(groups): Promise<void>   // 消除匹配组
  refill(): Promise<void>                   // 填充空缺
  runComboLoop(): Promise<void>             // 连击主循环
  checkDeadlock(): boolean                  // 检测死局
  reshuffleBoard(): void                    // 重新洗牌
  resetGame(): void                         // 重置游戏
}
```

### Renderer 接口

```javascript
class Renderer {
  renderBoard(state: GameState): void       // 渲染整个游戏板
  renderGhost(ghost: Ghost, cell): void     // 渲染单个小鬼
  renderScore(score, moves): void           // 更新分数/步数显示
  showComboText(combo: number): void        // 显示连击提示
  showGameOver(score: number): void         // 显示游戏结束界面
  highlightCell(row, col): void             // 高亮选中单元格
  clearHighlight(): void                    // 清除高亮
}
```

### AnimationEngine 接口

```javascript
class AnimationEngine {
  animateSwap(cell1, cell2): Promise<void>       // 交换动画 ≤300ms
  animateEliminate(cells): Promise<void>         // 消除动画 ≤400ms
  animateFall(movements): Promise<void>          // 下落动画 ≤300ms
  animateSpawn(cells): Promise<void>             // 淡入动画 ≤200ms
  animateCombo(level): Promise<void>             // 连击特效
  animateInvalidSwap(cell1, cell2): Promise<void> // 无效交换回退动画
}
```

### InputHandler 接口

```javascript
class InputHandler {
  attach(boardElement): void    // 绑定事件监听
  detach(): void                // 解绑事件监听（动画期间禁用）
  onCellClick(row, col): void   // 单元格点击回调
}
```

---

## 数据模型

### Ghost（小鬼）

```javascript
const GhostType = {
  PURPLE_SURPRISED: 0,  // 紫色惊讶鬼
  GREEN_HAPPY:      1,  // 绿色开心鬼
  ORANGE_ANGRY:     2,  // 橙色生气鬼
  BLUE_CRYING:      3,  // 蓝色哭泣鬼
  PINK_SHY:         4,  // 粉色害羞鬼
  YELLOW_NAUGHTY:   5,  // 黄色调皮鬼
}

// Ghost 在 board 中以整数类型值表示（0-5）
// 额外状态（选中、消除中）通过 GameState 中的独立字段管理
```

### MatchGroup（匹配组）

```javascript
{
  cells: [{row, col}],   // 匹配组中所有单元格坐标
  type: number,          // 小鬼类型
  direction: 'H' | 'V'  // 水平或垂直
}
```

### 得分公式

```
单次消除得分 = N × 10 × Combo_Multiplier
其中 N = 本次消除的小鬼数量，Combo_Multiplier = 当前连击计数器值
```

### 小鬼视觉规格

每种小鬼使用 CSS + SVG inline 绘制，包含：
- 主体颜色（圆形或椭圆形身体）
- 表情（眼睛 + 嘴巴，用 SVG path 或 CSS 伪元素实现）
- 选中状态：box-shadow 发光效果

| 类型 | 颜色 | 表情特征 |
|------|------|----------|
| 紫色惊讶鬼 | `#9B59B6` | 圆眼、O形嘴 |
| 绿色开心鬼 | `#2ECC71` | 弯眼、上扬嘴角 |
| 橙色生气鬼 | `#E67E22` | 皱眉、下撇嘴 |
| 蓝色哭泣鬼 | `#3498DB` | 泪滴、弯嘴 |
| 粉色害羞鬼 | `#FF69B4` | 半闭眼、腮红 |
| 黄色调皮鬼 | `#F1C40F` | 眨眼、吐舌 |

---

## 正确性属性

*属性（Property）是在系统所有有效执行中都应成立的特征或行为——本质上是对系统应做什么的形式化陈述。属性是人类可读规范与机器可验证正确性保证之间的桥梁。*

### 属性 1：初始化无匹配

*对于任意*随机种子生成的初始游戏板，初始化完成后不应存在任何水平或垂直方向的三连或更多连线。

**验证：需求 1.3**

### 属性 2：初始状态正确

*对于任意*新初始化的游戏，分数应为 0，步数应为 30，连击计数器应为 1。

**验证：需求 1.4, 1.5, 6.1**

### 属性 3：有效交换消耗步数

*对于任意*游戏状态和任意产生匹配组的交换操作，执行后剩余步数应恰好减少 1。

**验证：需求 3.3**

### 属性 4：无效交换不消耗步数

*对于任意*游戏状态和任意不产生匹配组的交换操作，执行后剩余步数应保持不变，且两个小鬼应回到原位。

**验证：需求 3.4**

### 属性 5：得分计算正确性

*对于任意*消除操作，消除 N 个小鬼（N ≥ 3）时，得分增量应等于 `N × 10 × Combo_Multiplier`。

**验证：需求 4.4**

### 属性 6：连击计数器单调递增后重置

*对于任意*连击序列，每次自动触发的连续消除应使连击计数器加 1；当消除流程结束（无新匹配组）时，连击计数器应重置为 1。

**验证：需求 6.2, 6.4**

### 属性 7：填充后游戏板完整性

*对于任意*消除和填充操作后，游戏板上的每个单元格都应包含一个有效的小鬼类型（0-5），不存在空单元格。

**验证：需求 5.1, 5.2**

### 属性 8：洗牌保留分数和步数

*对于任意*触发洗牌的游戏状态，洗牌完成后玩家的分数和步数应与洗牌前完全相同。

**验证：需求 9.4**

### 属性 9：洗牌后局面有效

*对于任意*洗牌操作，洗牌后的游戏板应满足：不存在已匹配的连线，且至少存在一个合法交换。

**验证：需求 9.3**

### 属性 10：动画期间禁止输入

*对于任意*动画播放期间，玩家的交换操作请求应被忽略，游戏状态不应发生变化。

**验证：需求 7.6**

---

## 错误处理

| 场景 | 处理方式 |
|------|----------|
| 交换非相邻单元格 | 取消选中，重新选中新点击的单元格（需求 3.5） |
| 对角线交换尝试 | 静默忽略，不改变状态（需求 3.6） |
| 无效交换（无匹配） | 播放回退动画，不扣步数（需求 3.4） |
| 死局（无合法交换） | 显示提示，自动洗牌，保留分数和步数（需求 9.2） |
| 步数归零 | 触发游戏结束流程（需求 8.1） |
| 动画期间点击 | 忽略所有输入（需求 7.6） |
| 初始化生成死局 | 重新生成，直到存在合法交换（需求 1.3） |

---

## 测试策略

### 双重测试方法

游戏逻辑采用**单元测试 + 基于属性的测试**双重覆盖策略：

- **单元测试**：验证具体示例、边界条件和错误场景
- **属性测试**：验证对所有输入都成立的普遍属性

### 单元测试重点

- 特定棋盘布局下的匹配检测（水平、垂直、交叉匹配）
- 得分计算的具体数值验证
- 游戏结束条件触发
- 洗牌后局面有效性验证
- 动画状态锁定机制

### 基于属性的测试

使用 **fast-check**（JavaScript 属性测试库）实现，每个属性测试最少运行 **100 次迭代**。

每个属性测试必须包含注释标签：
`// Feature: ghost-match-game, Property {N}: {属性描述}`

| 属性 | 测试方法 | 对应设计属性 |
|------|----------|-------------|
| 初始化无匹配 | 生成随机种子，初始化棋盘，断言无匹配组 | 属性 1 |
| 初始状态正确 | 任意初始化，断言 score=0, moves=30, combo=1 | 属性 2 |
| 有效交换消耗步数 | 生成随机棋盘，找到有效交换，执行后断言步数-1 | 属性 3 |
| 无效交换不消耗步数 | 生成随机棋盘，找到无效交换，执行后断言步数不变 | 属性 4 |
| 得分计算正确性 | 生成随机消除场景，断言得分增量符合公式 | 属性 5 |
| 连击计数器行为 | 生成多轮连击场景，断言计数器递增和重置 | 属性 6 |
| 填充后棋盘完整性 | 任意消除后，断言所有单元格非空且类型有效 | 属性 7 |
| 洗牌保留状态 | 任意游戏状态触发洗牌，断言分数和步数不变 | 属性 8 |
| 洗牌后局面有效 | 任意洗牌，断言无初始匹配且存在合法交换 | 属性 9 |
| 动画期间禁止输入 | 模拟动画状态，断言输入被忽略 | 属性 10 |

### 测试工具

- **单元测试框架**：Vitest（与原生 JS 项目兼容，支持 `--run` 单次执行）
- **属性测试库**：fast-check（`npm install --save-dev fast-check`）
- **测试运行命令**：`npx vitest --run`
