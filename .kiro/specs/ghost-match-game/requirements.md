# 需求文档

## 简介

"小鬼消消乐"是一款基于 HTML5、CSS 和 JavaScript 的休闲消除游戏。游戏在 8×8 的网格中呈现多种可爱的小鬼角色，玩家通过交换相邻小鬼形成三连或更多连线来消除角色、获得分数。游戏包含连击奖励系统和流畅的动画效果，目标是在有限步数或时间内尽可能获得高分。

---

## 词汇表

- **游戏板（Game_Board）**：8×8 的网格区域，包含所有小鬼单元格
- **小鬼（Ghost）**：游戏中的基本单元，拥有独特的颜色和表情
- **单元格（Cell）**：游戏板上的一个格子，可容纳一个小鬼
- **匹配组（Match_Group）**：三个或三个以上同类型小鬼在水平或垂直方向上连续排列形成的组合
- **消除（Elimination）**：将匹配组中的小鬼从游戏板上移除的操作
- **填充（Refill）**：消除后从顶部生成新小鬼填充空缺单元格的过程
- **连击（Combo）**：一次交换操作触发多轮连续消除的状态
- **连击倍率（Combo_Multiplier）**：连击时应用于得分的乘数
- **分数（Score）**：玩家当前累计的游戏得分
- **步数（Moves）**：玩家剩余的可操作次数
- **渲染器（Renderer）**：负责将游戏状态绘制到屏幕上的模块
- **动画引擎（Animation_Engine）**：负责处理所有动画效果的模块
- **游戏逻辑（Game_Logic）**：负责处理游戏规则、匹配检测和状态管理的模块

---

## 需求

### 需求 1：游戏初始化

**用户故事：** 作为玩家，我希望游戏启动时自动生成一个有效的游戏板，以便我可以立即开始游戏。

#### 验收标准

1. THE Game_Board SHALL 在页面加载完成后自动初始化为 8×8 的网格，共 64 个单元格
2. THE Game_Logic SHALL 在初始化时随机为每个单元格分配一种小鬼类型，共 6 种不同类型
3. WHEN 游戏板初始化完成时，THE Game_Logic SHALL 确保初始状态下不存在任何已匹配的三连或更多连线
4. THE Game_Board SHALL 在初始化时将玩家步数设置为 30 步
5. THE Game_Board SHALL 在初始化时将玩家分数设置为 0

---

### 需求 2：小鬼角色展示

**用户故事：** 作为玩家，我希望看到多种可爱的小鬼角色，以便游戏界面生动有趣。

#### 验收标准

1. THE Renderer SHALL 为 6 种小鬼类型分别渲染独特的颜色和表情（如：紫色惊讶鬼、绿色开心鬼、橙色生气鬼、蓝色哭泣鬼、粉色害羞鬼、黄色调皮鬼）
2. THE Renderer SHALL 使用 CSS 和 HTML5 Canvas 或 SVG 绘制小鬼角色，无需外部图片资源
3. WHEN 小鬼处于被选中状态时，THE Renderer SHALL 为该小鬼添加高亮边框或发光效果以区分其他小鬼
4. THE Renderer SHALL 确保每个小鬼在单元格内居中显示，且尺寸不超过单元格的 80%

---

### 需求 3：小鬼交换操作

**用户故事：** 作为玩家，我希望通过点击或拖拽交换相邻小鬼，以便形成匹配组进行消除。

#### 验收标准

1. WHEN 玩家点击一个小鬼时，THE Game_Logic SHALL 将该小鬼标记为已选中状态
2. WHEN 玩家已选中一个小鬼并点击其相邻小鬼（上、下、左、右）时，THE Game_Logic SHALL 尝试交换两个小鬼的位置
3. WHEN 交换操作产生至少一个匹配组时，THE Game_Logic SHALL 执行消除流程并扣除 1 步
4. IF 交换操作未产生任何匹配组，THEN THE Game_Logic SHALL 将两个小鬼交换回原位，且不扣除步数
5. WHEN 玩家点击非相邻单元格时，THE Game_Logic SHALL 取消当前选中状态并重新选中新点击的小鬼
6. THE Game_Logic SHALL 仅允许交换水平或垂直方向上直接相邻的小鬼，不允许对角线交换

---

### 需求 4：匹配检测与消除

**用户故事：** 作为玩家，我希望三个或更多同类型小鬼连成一线时自动消除，以便获得分数。

#### 验收标准

1. WHEN 交换完成后，THE Game_Logic SHALL 检测游戏板上所有水平和垂直方向的匹配组
2. THE Game_Logic SHALL 将三个或三个以上同类型小鬼在同一行或同一列连续排列识别为一个匹配组
3. WHEN 检测到匹配组时，THE Game_Logic SHALL 同时消除所有匹配组中的小鬼
4. WHEN 消除 N 个小鬼时（N ≥ 3），THE Game_Logic SHALL 按照公式 `N × 10 × Combo_Multiplier` 计算并累加分数
5. WHEN 同一次操作中存在多个匹配组时，THE Game_Logic SHALL 将所有匹配组的得分累加后一次性更新分数显示

---

### 需求 5：填充机制

**用户故事：** 作为玩家，我希望消除后空缺位置自动填充新小鬼，以便游戏持续进行。

#### 验收标准

1. WHEN 小鬼被消除后，THE Game_Logic SHALL 使同列上方的小鬼向下移动填充空缺位置
2. WHEN 列顶部存在空缺时，THE Game_Logic SHALL 从列顶部生成新的随机类型小鬼填充
3. WHEN 填充完成后，THE Game_Logic SHALL 再次检测游戏板上是否存在新的匹配组
4. WHEN 填充后检测到新的匹配组时，THE Game_Logic SHALL 自动触发连击消除流程，不消耗额外步数

---

### 需求 6：连击奖励系统

**用户故事：** 作为玩家，我希望连续消除时获得额外奖励，以便激励我寻找更优的消除策略。

#### 验收标准

1. THE Game_Logic SHALL 将连击计数器初始值设为 1
2. WHEN 填充后自动触发新一轮消除时，THE Game_Logic SHALL 将连击计数器加 1
3. WHEN 连击计数器为 N 时，THE Game_Logic SHALL 将 Combo_Multiplier 设置为 N
4. WHEN 一次完整的消除流程结束（无新匹配组产生）时，THE Game_Logic SHALL 将连击计数器重置为 1
5. WHEN 连击计数器大于等于 2 时，THE Renderer SHALL 在屏幕上显示连击提示文字（如"2连击！"、"3连击！"）

---

### 需求 7：动画效果

**用户故事：** 作为玩家，我希望游戏中的操作有流畅的动画反馈，以便获得良好的游戏体验。

#### 验收标准

1. WHEN 两个小鬼交换时，THE Animation_Engine SHALL 播放持续时间不超过 300ms 的位移动画
2. WHEN 小鬼被消除时，THE Animation_Engine SHALL 播放持续时间不超过 400ms 的消除动画（如缩放消失或淡出效果）
3. WHEN 小鬼向下填充时，THE Animation_Engine SHALL 播放持续时间不超过 300ms 的下落动画
4. WHEN 新小鬼从顶部生成时，THE Animation_Engine SHALL 播放持续时间不超过 200ms 的淡入动画
5. WHEN 连击计数器大于等于 2 时，THE Animation_Engine SHALL 播放屏幕震动或粒子特效动画
6. WHILE 动画正在播放时，THE Game_Logic SHALL 禁止玩家进行任何交换操作，防止状态冲突

---

### 需求 8：游戏结束与重新开始

**用户故事：** 作为玩家，我希望步数耗尽时游戏结束并显示最终得分，以便了解本局游戏成绩。

#### 验收标准

1. WHEN 玩家剩余步数变为 0 时，THE Game_Logic SHALL 触发游戏结束流程
2. WHEN 游戏结束时，THE Renderer SHALL 显示游戏结束界面，包含本局最终得分
3. WHEN 游戏结束界面显示时，THE Renderer SHALL 提供"再玩一次"按钮
4. WHEN 玩家点击"再玩一次"按钮时，THE Game_Logic SHALL 重置所有游戏状态并重新初始化游戏板
5. THE Game_Board SHALL 在游戏进行中实时显示当前分数和剩余步数

---

### 需求 9：无效局面处理

**用户故事：** 作为玩家，我希望游戏在无法继续时给出提示或自动重置，以便游戏不会陷入死局。

#### 验收标准

1. WHEN 每次消除流程结束后，THE Game_Logic SHALL 检测当前游戏板是否存在任何可产生匹配组的合法交换
2. IF 游戏板上不存在任何合法交换且玩家步数大于 0，THEN THE Game_Logic SHALL 显示"无法继续"提示并自动重新洗牌游戏板
3. WHEN 游戏板重新洗牌时，THE Game_Logic SHALL 确保洗牌后不存在已匹配的连线，且至少存在一个合法交换
4. WHEN 游戏板重新洗牌时，THE Game_Logic SHALL 保留玩家当前的分数和步数不变
