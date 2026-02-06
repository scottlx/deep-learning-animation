# 项目进度日志

## 会话记录

### Session 1: 2026-02-05
**任务**: 项目规划和初始化

#### 完成的工作
1. ✅ 加载 planning-with-files 技能
2. ✅ 创建 task_plan.md 项目规划
3. ✅ 创建 findings.md 研究发现
4. ✅ 创建 progress.md 进度日志
5. ✅ 手动创建项目结构
6. ✅ 创建核心组件 (Network, Neuron, Connection, Controls)
7. ✅ 配置 Vite + TypeScript

#### 做出的决策
- 技术栈选择: React + Vite + Framer Motion
- 可视化技术: SVG + React 组件
- 动画方案: 声明式动画 (Framer Motion)
- 项目结构: 组件化设计，便于扩展

#### 当前阶段
**Phase 3: 激活函数可视化 (Module 02)** - ✅ 已完成

#### Phase 2 完成内容
1. ✅ **TensorDisplay** - 多维数组展示：
   - 1D (Vector), 2D (Matrix), 3D (Cube), 4D (Batch) 可视化
   - 自定义形状生成
   - 响应式布局和动画效果

2. ✅ **TensorShape** - 形状变换动画：
   - 24元素重塑演示 (1D → 2D → 3D → 4D)
   - 播放/暂停/重置控制
   - 实时形状信息显示

3. ✅ **TensorBroadcast** - 广播机制可视化：
   - Matrix + Vector, Matrix + Scalar, Row + Column 演示
   - 高亮显示广播的维度
   - 广播规则说明

4. ✅ **TensorIndexing** - 张量索引演示：
   - 切片、负索引、步长选择、花式索引
   - 悬停查看元素位置
   - 索引规则速查表

5. ✅ **TensorOperations** - 张量运算演示：
   - 逐元素加法/乘法
   - 矩阵乘法、点积
   - 转置、归约操作

6. ✅ **MemoryLayout** - 内存布局可视化：
   - 行主序(C) vs 列主序(Fortran)
   - strides计算演示
   - 线性索引公式展示

#### Phase 3 完成内容
1. ✅ **ActivationCurves** - 激活函数曲线动画：
   - ReLU/Sigmoid/Tanh 函数曲线
   - 播放/暂停动画演示
   - 公式和导数显示
   - 交互式滑块控制

2. ✅ **GradientFlow** - 梯度流动画：
   - 4层神经网络架构可视化
   - 前向传播动画
   - 反向传播动画
   - 权重更新动画
   - 梯度值实时显示

3. ✅ **NumericalStability** - 数值稳定性演示：
   - 梯度消失场景
   - 梯度爆炸场景
   - 健康梯度场景
   - 层间梯度分布条形图
   - 训练损失曲线
   - 解决方案说明

4. ✅ **InPlaceOperation** - 原位操作演示：
   - add_/mul_ 操作可视化
   - 内存共享冲突演示
   - 安全 vs 危险操作对比
   - 最佳实践指导

#### 新增导航功能
- 添加 "Activation Module" 视图切换
- Tensor/Activation 模块独立子导航
- 统一的可视化框架

#### 技术实现
- Canvas 2D 绑制函数曲线和梯度图
- React 状态管理动画流程
- 实时内存地址可视化
- 交互式动画控制 (播放/暂停/重置)

2. ✅ **TensorShape** - 形状变换动画：
   - 24元素重塑演示 (1D → 2D → 3D → 4D)
   - 播放/暂停/重置控制
   - 实时形状信息显示

3. ✅ **TensorBroadcast** - 广播机制可视化：
   - Matrix + Vector, Matrix + Scalar, Row + Column 演示
   - 高亮显示广播的维度
   - 广播规则说明

4. ✅ **TensorIndexing** - 张量索引演示：
   - 切片、负索引、步长选择、花式索引
   - 悬停查看元素位置
   - 索引规则速查表

5. ✅ **TensorOperations** - 张量运算演示：
   - 逐元素加法/乘法
   - 矩阵乘法、点积
   - 转置、归约操作

6. ✅ **MemoryLayout** - 内存布局可视化：
   - 行主序(C) vs 列主序(Fortran)
   - strides计算演示
   - 线性索引公式展示

7. ✅ **App集成**：
   - 顶部视图切换 (Network / Tensor Module)
   - Tensor子页面导航
   - 统一样式和动画

#### 快捷键总结
| 按键 | 功能 |
|------|------|
| Space | 播放/暂停训练 |
| R | 重置网络权重 |
| S | 单步执行训练 |
| ? | 打开教程面板 |

#### 遇到的问题
- session-catchup.py 脚本路径问题 (已记录，暂不阻塞)
- Connection.tsx 重复函数声明错误 (已修复)
- TensorBroadcast.tsx JSX语法错误 (已修复)
- NodeJS.Timeout 类型问题 (已修复)
- **TensorOperations Replay Animation 按钮失效** (2026-02-06)
  - **原因**: `setAnimate(true)` 在状态已为 true 时不触发重新渲染
  - **修复尝试1**: 先设置 `false`，50ms 后再设置 `true`
  - **修复尝试2** (2026-02-06): 完全重写动画逻辑，使用 `animationStep` 和 `highlightCells` 状态跟踪
    - 逐元素高亮：operandA → operandB → result
    - 结果元素渐变显示 (opacity: 0.3 → 1)
    - 矩阵乘法特殊处理：显示完整的行×列计算过程
    - 添加 CSS `pulse` 动画效果
  - **修复尝试3** (2026-02-06): 使用 `useRef` + 嵌套 `setTimeout` 替代 `setInterval`
    - 解决性能问题：避免大量状态更新导致的卡顿
    - 正确流程：first → second → result → 下一位置
    - 矩阵乘法：A[i,k] → B[k,j] → C[i,j] → 下一对 (i,j)
    - 添加 dimmed 效果：未参与计算的 operand 变暗
   - **修复尝试4** (2026-02-06): 重写矩阵乘法动画逻辑
    - 问题：之前代码有多层嵌套导致循环失控
    - 解决：清晰的三层循环结构 (i 行, j 列, k 内层)
    - 流程：A[i,k] 高亮 → B[k,j] 高亮 → C[i,j] 高亮 → 下一对 (i,j)
   - **修复尝试5** (2026-02-06): 为每种运算类型设计独立的动画流程
    - Dot Product: A[0,0]×B[0,0] → A[0,1]×B[0,1] → A[0,2]×B[0,2] → Sum=32
    - Transpose: A[row,col] → Aᵀ[col,row] 位置映射动画
    - Reduction: 逐元素累加显示 1+2+3=6 → 4+5+6=15
    - 添加 formula 显示当前计算的公式
  - **修复尝试6** (2026-02-06): 修复 Reduction 结果高亮位置
     - 问题: 结果矩阵坐标映射错误，只高亮 col: 0
     - 修复: 改为 c: [{ row: 0, col: row }] 正确映射结果位置
  - **Phase 3 Bug: Exploding Gradient 模拟点击无反应** (2026-02-06)
   - **现象**: 点击 "Exploding Gradients" 按钮后，梯度可视化没有明显变化
   - **原因分析**:
     1. `generateGradients` 函数中 `exploding` 场景的梯度被 `Math.min(current, 10)` 硬限制
     2. 可视化条形图高度计算 `Math.min((grad / 3) * maxHeight, maxHeight)` 将所有梯度归一化到 0-1 范围
     3. 即使梯度增长到 10，由于归一化限制，所有条形都显示为满高度
     4. 视觉上无法区分 "exploding" 和 "healthy" 状态
   - **修复方案**:
     1. 移除 `Math.min(current, 10)` 限制，让梯度自然增长
     2. 使用 `Math.log(1 + grad)` 动态计算条形高度，展示指数增长效果
     3. 动态最大值归一化替代固定值 3
     4. 损失曲线添加 `Math.pow(i / 50, 2)` 模拟损失爆炸上升趋势
   - **修复状态**: ✅ 已修复 (2026-02-06)
   - **二次修复: Simulate 按钮无累积效果** (2026-02-06)
     - **现象**: 点击 Simulate 后梯度值没有持续增长
     - **原因**: `generateGradients` 每次从 `baseGradient` 重新计算，未累积
     - **修复**: 使用 `useRef` (`currentGradientRef`) 保存当前梯度值
     - 每次迭代基于上次值继续增长
     - 切换场景/重置时正确重置 Ref

### Session 2: 2026-02-06 - Phase 4 完成
**任务**: 完成网络层可视化 (Module 03) 剩余任务

#### 完成的工作
1. ✅ 创建 `WeightInitialization.tsx` - 权重初始化策略演示组件
   - 支持 5 种初始化方法: Zeros, Random, Uniform, Xavier, He
   - Canvas 绘制权重矩阵热力图
   - 初始化方法对比表格
   - Pros/Cons 分析

2. ✅ 创建 `ParameterStats.tsx` - 参数统计展示组件
   - 网络架构配置 (动态增删层)
   - 总参数统计、内存占用
   - 权重/偏差/梯度分布统计
   - 各层参数占比条形图
   - 参数分布直方图
   - 模型规模参考表

3. ✅ 整合 Layer Module 到独立视图
   - 新增 Layer Module 主视图标签
   - 子导航: Weight Init / Parameter Stats
   - 完整页面展示，不挤压布局

4. ✅ 更新 CSS 样式
   - 权重初始化组件完整样式
   - 参数统计组件完整样式
   - 修复 Canvas 显示问题

#### 当前阶段
**Phase 4: 网络层可视化 (Module 03)** - ✅ 已完成

#### 遇到的问题
- WeightInitialization.tsx 重复声明变量 (LayerConfig, outputSize, selectedWeight) - 已移除未使用的代码
- ParameterStats.tsx useEffect 未使用、percent 类型错误 - 已修复
- memoryKB 类型错误 (string vs number) - 已修复
- Canvas 画布背景为黑色不显示 - 已修复背景色

### Session 3: 2026-02-06 - Phase 5 完成
**任务**: 完成损失函数可视化 (Module 04)

#### 完成的工作
1. ✅ 创建 `CrossEntropyLoss.tsx` - CrossEntropyLoss 曲线可视化组件
   - 支持 Binary Classification 和 Multi-class Classification 场景
   - Canvas 绑制损失曲线
   - Logits 和 Softmax 概率实时计算
   - 动画展示预测概率到损失值的变化过程

2. ✅ 创建 `MSELoss.tsx` - MSELoss 动画组件
   - 数据点散点图与预测线可视化
   - 残差（误差）垂直线动画
   - 动态 MSE 计算与显示
   - 最佳拟合线自动计算

3. ✅ 创建 `ReductionComparison.tsx` - 归约策略对比组件
   - Mean vs Sum 归约方式对比
   - 批处理样本损失聚合可视化
   - 动画展示损失归约过程
   - 两种策略优缺点说明

4. ✅ 创建 `LogSumExp.tsx` - Log-Sum-Exp 数值稳定性演示
   - 大数值溢出问题演示
   - 稳定 vs 不稳定计算对比
   - 动画展示 LSE 计算步骤
   - 数值误差实时计算

5. ✅ 整合 Loss Module 到主应用
   - 新增 Loss Module 主视图标签
   - 子导航: Cross-Entropy / MSE / Reduction / Log-Sum-Exp
   - 完整页面展示，不挤压布局

#### 当前阶段
**Phase 5: 损失函数可视化 (Module 04)** - ✅ 已完成

#### 已知问题
- ~~MSELoss 页面显示不全~~ (2026-02-06) - ✅ 已修复
  - Canvas 和控制面板显示不完整
  - 已增大容器最小高度至 calc(100vh - 220px)
  - Canvas 高度从 400px 增加到 450px
- ~~ReductionComparison (mean/sum) 页面显示不全~~ (2026-02-06) - ✅ 已修复
  - Canvas 图表区域太小，显示不完整
  - 优缺点说明区域也显示不完整
  - Mean Reduction Strategy 图表也显示不全
  - 已增大容器最小高度至 calc(100vh - 220px)
  - Canvas 高度从 380px 增加到 420px
  - 添加 `.main` 和 `.tensor-view` 的 overflow-y: auto 支持
