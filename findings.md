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
