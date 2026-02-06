# 研究发现

## 神经网络可视化最佳实践

### 1. 可视化技术选择
- **D3.js**: 功能强大但学习曲线陡峭，适合复杂数据可视化
- **Three.js**: 3D可视化，但神经网络通常是层次结构，2D足够
- **SVG + React**: 推荐方案，易于实现交互和动画
- **Canvas**: 高性能，但交互实现较复杂

### 2. 动画设计原则
- **渐进式展示**: 从简单到复杂逐步展示
- **实时反馈**: 参数调整应立即反映在视觉上
- **颜色编码**: 正权重/负权重用不同颜色标识
- **动画速度**: 可调节，适应不同学习节奏

### 3. 关键动画效果
1. **信号流动**: 数据从输入层流向输出层
2. **激活显示**: 神经元激活时的视觉变化
3. **权重变化**: 边粗细/颜色变化表示权重更新
4. **误差传播**: 反向传播时的误差流动

### 4. 交互设计考虑
- 悬停查看详细数值
- 点击节点查看激活值
- 滑动条调节学习率等参数
- 播放/暂停/重置控制

## 参考资源
- TensorFlow Playground (交互式神经网络可视化)
- 3Blue1Brown 神经网络系列
- ConvNetJS

## 技术决策
| 决策项 | 选择 | 理由 |
|-------|------|------|
| 渲染技术 | SVG | 交互友好，易于动画 |
| 动画库 | Framer Motion | React生态，声明式API |
| 状态管理 | React Context | 项目规模适中 |
| 构建工具 | Vite | 快速开发体验 |

## 已知挑战
1. 大规模网络性能问题
2. 动画同步协调
3. 响应式布局适配

---

## 错误记录

### Error: Identifier 'Connection' has already been declared

**日期**: 2026-02-06  
**文件**: `src/components/Connection/Connection.tsx:127`  
**错误信息**: `Identifier 'Connection' has already been declared. (127:24)`

**原因**: 在编辑 Connection.tsx 时，不小心保留了旧的函数声明，导致同一个文件中存在两个同名的 `Connection` 函数。

**修复方法**: 删除重复的旧函数声明（保留新的支持动画类型的版本）。

**修复前**:
```typescript
// 新版本函数 (第17-125行)
export default function Connection({...}: ConnectionProps) {
  // 支持 forward, backward, weight-update 动画
}

// 旧版本函数 (第127-192行) - 重复声明
export default function Connection({...}: ConnectionProps) {
  // 只支持简单的 animated 参数
}
```

**修复后**: 删除了第127-192行的旧函数，只保留一个 Connection 函数实现。

---

# 新研究发现：TinyTorch Foundation Tier (2026-02-06)

## 来源
**TinyTorch MLSysBook Foundation Tier**
URL: https://mlsysbook.ai/tinytorch/tiers/foundation.html

---

## 核心发现

### 1. TinyTorch 课程结构

TinyTorch 是一个深度学习框架教程，按课程模块组织：

| Tier | 模块范围 | 主题 |
|------|----------|------|
| **Foundation Tier** | 01-08 | 核心基础：Tensor、激活、层、损失、DataLoader、Autograd、优化器、训练循环 |
| **Architecture Tier** | 09-13 | 架构进阶：卷积、分词、嵌入、注意力、Transformer |
| **Optimization Tier** | 14-19 | 性能优化：分析、量化、压缩、加速、记忆化、基准测试 |
| **Capstone** | 20 | 竞赛项目 |

### 2. Foundation Tier 模块详解

```
Phase 1: 前向传播组件 (01-04)
├── 01. Tensor - 多维数组，内存布局、广播、算子融合
├── 02. Activations - ReLU/Sigmoid/Tanh，数值稳定性
├── 03. Layers - Linear层，参数初始化、前向计算
└── 04. Losses - CrossEntropy/MSEloss，归约策略

Phase 2: 学习基础设施 (05-07)
├── 05. DataLoader - 批处理、打乱、并行加载
├── 06. Autograd - 计算图、拓扑排序、链式法则
└── 07. Optimizers - SGD/Adam，动量、学习率调度

Phase 3: 完整训练 (08)
└── 08. Training - 训练循环、梯度裁剪、检查点
```

### 3. 模块依赖关系

```
M01 Tensor ────────────────┐
                           │
M02 Activations ───────────┴──► M03 Layers ──► M04 Losses
                                      │
                                      ├─► M05 DataLoader ──► M06 Autograd ──► M07 Optimizers ──► M08 Training
```

### 4. 历史里程碑

完成 Foundation Tier 可构建：
- **1958 Perceptron**: 首个可训练的神经网络
- **1969 XOR问题**: 隐藏层实现非线性学习
- **1986 MLP**: 多层网络达到95%+ MNIST准确率

### 5. 学习方法

每个模块遵循 **Build → Use → Reflect**：
1. Build: 从零实现组件
2. Use: 应用到实际问题
3. Reflect: 系统思考（内存、计算复杂度、设计权衡）

---

## 对项目规划的启示

TinyTorch 的课程模块可作为动画内容的组织框架：

### Foundation Tier 动画内容 (已完成)
- Tensor 操作、广播
- 激活函数曲线
- 层的前向传播
- 损失函数可视化
- DataLoader 批处理
- Autograd 计算图
- 优化器更新
- 完整训练循环

### Architecture Tier 动画内容 (可扩展)
- 09. 卷积核滑动、特征图变换
- 10. Tokenization 分词
- 11. 词嵌入空间
- 12. Attention Q/K/V
- 13. Transformer 架构

### Optimization Tier 动画内容 (可扩展)
- 14. Profiling 性能分析
- 15. Quantization 量化
- 16. Compression 压缩
- 17. Acceleration 加速
- 18. Memoization 记忆化
- 19. Benchmarking 基准测试

---

## Canvas 布局问题总结 (2026-02-06)

### 问题描述
在创建 Loss Module 的可视化组件时，遇到了 Canvas 元素内容显示不全的问题：

1. **MSELoss 页面显示不全** - Canvas 和控制面板内容被截断
2. **ReductionComparison Final Loss 框溢出** - 绿色结果框显示在画布右侧外部
3. **Final Loss 框覆盖柱状图** - 结果框与样本图表重叠

### 根本原因

| 问题类型 | 原因分析 |
|---------|---------|
| 容器高度不足 | 组件容器没有设置最小高度，导致内容被截断 |
| Canvas 尺寸太小 | Canvas 高度设置不足，无法完整显示图表内容 |
| 绝对定位溢出 | Final Loss 框位置基于动态计算，超出画布边界 |
| 元素重叠 | 结果框位置与主图表区域重叠 |

### 解决方案

#### 1. 容器布局修复
```css
/* App.css */
.tensor-view {
  overflow-y: auto;
}

.main {
  overflow-y: auto;
}

/* 组件容器 */
min-height: 'calc(100vh - 220px)'
```

#### 2. Canvas 尺寸调整
| 组件 | 原高度 | 修复后高度 |
|-----|-------|----------|
| MSELoss | 400px | 450px |
| ReductionComparison | 380px | 420px |

#### 3. 元素定位修复
```typescript
// 修复前：基于动态计算的右侧位置，可能超出边界
const resultX = padding + samples.length * cellWidth + 20;

// 修复后：固定在画布内部右侧
const resultX = width - 160;

// 修复前：与柱状图同一行，可能重叠
const resultY = padding + cellHeight * 1.5;

// 修复后：固定在画布底部
const resultY = height - 100;
```

### 最佳实践

#### Canvas 组件设计原则
1. **设置最小高度**: 组件容器应设置 `minHeight` 防止内容截断
2. **增加 Canvas 冗余空间**: 高度比实际需要多预留 10-20%
3. **固定位置策略**: 结果框等元素使用固定位置而非动态计算
4. **分区布局**: 将标题区、图表区、结果区分开布局

#### 布局检查清单
- [ ] 容器是否有足够的 `min-height`？
- [ ] Canvas 尺寸是否足够显示所有元素？
- [ ] 动态计算的位置是否在画布范围内？
- [ ] 不同区域是否会相互重叠？
- [ ] 是否需要添加滚动支持 (`overflow-y: auto`)？

### 避免重复错误的规则

1. **布局优先**: 创建任何新组件时，先确定容器布局，再实现内容
2. **固定 + 动态混合**: 标题用固定位置，图表元素可用相对定位
3. **预留边距**: 所有元素距离画布边缘至少保留 padding (50px+)
4. **响应式测试**: 在小尺寸画布上测试元素位置

---

*新增时间: 2026-02-06*
*问题来源: Loss Module 组件开发*

