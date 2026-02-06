# 神经网络动画展示Web项目规划

## 项目概述
构建一个交互式Web项目，通过动画可视化展示神经网络的工作原理，帮助用户直观理解神经网络的结构和学习过程。

## 参考课程：TinyTorch MLSysBook

基于 TinyTorch 深度学习教程的模块组织方式，项目分为三个课程阶段：

---

## Foundation Course (核心基础) - Modules 01-08

### Phase 1: 基础架构搭建
- [x] 初始化React项目
- [x] 配置开发环境
- [x] 创建项目目录结构
- [x] 设置版本控制

### Phase 2: Tensor可视化 (Module 01)
- [x] 多维数组展示 (1D/2D/3D/4D tensor)
- [x] 形状(shape)变换动画
- [x] 广播(broadcasting)过程可视化
- [x] 张量索引和切片动画
- [x] 张量运算演示 (逐元素运算、矩阵乘法)
- [x] 内存布局展示

### Phase 3: 激活函数可视化 (Module 02)
- [x] ReLU/Sigmoid/Tanh函数曲线动画
- [x] 梯度流动画
- [x] 数值稳定性演示 (梯度消失/爆炸)
- [x] 原位操作展示

### Phase 4: 网络层可视化 (Module 03)
- [x] 神经元节点组件
- [x] 连接线/权重可视化
- [x] 网络层结构展示
- [x] 输入/输出可视化
- [x] 权重初始化策略演示
- [x] 参数统计展示

### Phase 5: 损失函数可视化 (Module 04)
- [x] CrossEntropyLoss曲线
- [x] MSELoss动画
- [x] 归约策略对比 (mean/sum)
- [x] Log-Sum-Exp技巧演示

### Phase 6: 数据加载可视化 (Module 05)
- [ ] DataLoader批处理过程
- [ ] 打乱(shuffle)动画
- [ ] 数据增强展示
- [ ] 迭代器可视化

### Phase 7: 自动求导可视化 (Module 06)
- [x] 数据流动画
- [x] 前向传播动画
- [x] 反向传播动画
- [x] 权重更新动画
- [ ] 计算图构建过程
- [ ] 链式法则演示
- [ ] 梯度累积可视化

### Phase 8: 优化器可视化 (Module 07)
- [ ] SGD更新规则动画
- [ ] 动量(momentum)效果展示
- [ ] Adam自适应学习率
- [ ] 学习率调度可视化
- [ ] 优化器超参数调节

### Phase 9: 训练循环可视化 (Module 08)
- [ ] 完整训练流程展示
- [ ] 验证/测试阶段演示
- [ ] 梯度裁剪动画
- [ ] 模型检查点保存
- [ ] 学习曲线绘制
- [ ] 过拟合/欠拟合演示

### Phase 10: 交互功能
- [x] 参数调节面板
- [x] 实时可视化控制
- [x] 训练过程控制
- [x] 预设场景选择
- [x] 悬停交互提示
- [x] 键盘快捷键支持

### Phase 11: 教学功能
- [x] 原理说明面板
- [x] 步骤演示
- [x] 交互式教程

---

## Architecture Course (架构进阶) - Modules 09-13

基于 TinyTorch Architecture Tier 的课程模块：

### Phase 12: 卷积网络可视化 (Module 09)
- [ ] 2D卷积核动画展示
- [ ] 特征图(feature map)变换过程
- [ ] 池化操作可视化
- [ ] 填充(padding)和步长(stride)效果
- [ ] 多通道卷积动画

### Phase 13: 文本处理可视化 (Module 10)
- [ ] Tokenization分词过程
- [ ] 词汇表映射可视化
- [ ] 子词分词(BPE)动画
- [ ] 序列padding/masking展示

### Phase 14: 嵌入层可视化 (Module 11)
- [ ] 词向量空间投影
- [ ] 嵌入维度变换
- [ ] 语义相似性可视化
- [ ] 位置编码动画

### Phase 15: 注意力机制可视化 (Module 12)
- [ ] Self-Attention计算流程
- [ ] Q/K/V矩阵变换动画
- [ ] 注意力权重热力图
- [ ] 多头注意力并行展示
- [ ] Scaled dot-product attention

### Phase 16: Transformer架构可视化 (Module 13)
- [ ] Encoder-Decoder结构
- [ ] 多层堆叠动画
- [ ] 残差连接和层归一化
- [ ] Feed-Forward网络
- [ ] 完整Transformer数据流

---

## Internationalization (国际化支持)

### Phase I18n: 中英文国际化支持
- [ ] 国际化架构搭建
  - [ ] 配置 react-i18next 或类似国际化库
  - [ ] 创建国际化配置文件结构
  - [ ] 设置语言切换功能 (English/中文)
- [ ] 界面文本国际化
  - [ ] 所有UI组件文本提取为翻译键
  - [ ] 创建英文翻译文件 (en.json)
  - [ ] 创建中文翻译文件 (zh.json)
- [ ] 数学公式和术语国际化
  - [ ] 神经网络专业术语对照表
  - [ ] 数学公式描述文本
  - [ ] 算法步骤说明
- [ ] 动态内容国际化
  - [ ] 动画标签和提示信息
  - [ ] 交互式教程文本
  - [ ] 错误信息和验证提示
- [ ] 语言偏好持久化
  - [ ] 保存用户语言选择
  - [ ] 根据浏览器语言自动设置
  - [ ] 提供语言切换UI组件

---

## Optimization Course (性能优化) - Modules 14-19

基于 TinyTorch Optimization Tier 的课程模块：

### Phase 17: 模型分析可视化 (Module 14)
- [ ] 计算图分析
- [ ] FLOPs计算可视化
- [ ] 内存占用追踪
- [ ] 瓶颈识别高亮

### Phase 18: 量化可视化 (Module 15)
- [ ] FP32 → INT8转换过程
- [ ] 量化误差对比动画
- [ ] 混合精度训练展示
- [ ] 数值精度影响可视化

### Phase 19: 模型压缩可视化 (Module 16)
- [ ] 剪枝(pruning)过程
- [ ] 蒸馏(distillation)知识转移
- [ ] 稀疏性增长动画
- [ ] 权重重要性排序

### Phase 20: 加速技术可视化 (Module 17)
- [ ] 算子融合(op fusion)
- [ ] 向量化优化展示
- [ ] 并行计算动画
- [ ] 编译优化流程

### Phase 21: 记忆化可视化 (Module 18)
- [ ] 计算缓存命中/未命中
- [ ] 梯度检查点动画
- [ ] 重计算策略展示
- [ ] 内存-计算权衡

### Phase 22: 基准测试可视化 (Module 19)
- [ ] 训练速度对比图表
- [ ] 吞吐量/延迟曲线
- [ ] 端到端性能追踪
- [ ] 资源利用率监控

---

## 统一交互框架

### Phase 23: 跨模块功能
- [ ] 课程导航系统
- [ ] 全局参数同步
- [ ] 场景保存/加载
- [ ] 动画播放控制

### Phase 24: 高级可视化增强
- [ ] 3D网络结构展示
- [ ] 实时梯度流热力图
- [ ] 学习曲线动态绘制
- [ ] 模型架构比较器

## 技术栈
- 前端框架：React + Vite
- 动画库：React Spring 或 Framer Motion
- 样式：CSS Modules 或 Styled Components
- 图表：Recharts / D3.js
- 打包工具：Vite

## Phase 完成标准

每个 Phase 完成时必须：
1. ✅ 代码实现完成
2. ✅ 测试通过
3. ✅ **更新 README.md**：
   - 添加该模块的详细说明
   - 截图/动画演示链接
   - 功能列表和用法
   - 核心API文档

## Phase 编号更正

| 原编号 | 课程模块 | 新编号 |
|--------|----------|--------|
| Phase 6 | Foundation - 数据加载 (Module 05) | Phase 6 |
| Phase 7 | Foundation - 自动求导 (Module 06) | Phase 7 |
| Phase 8 | Foundation - 优化器 (Module 07) | Phase 8 |
| Phase 9 | Foundation - 训练循环 (Module 08) | Phase 9 |
| Phase 10 | Foundation - 交互功能 | Phase 10 |
| Phase 11 | Foundation - 教学功能 | Phase 11 |
| Phase 12 | Architecture - 卷积网络 (Module 09) | Phase 12 |
| Phase 13 | Architecture - 文本处理 (Module 10) | Phase 13 |
| Phase 14 | Architecture - 嵌入层 (Module 11) | Phase 14 |
| Phase 15 | Architecture - 注意力机制 (Module 12) | Phase 15 |
| Phase 16 | Architecture - Transformer (Module 13) | Phase 16 |
| Phase 17 | Optimization - 模型分析 (Module 14) | Phase 17 |
| Phase 18 | Optimization - 量化 (Module 15) | Phase 18 |
| Phase 19 | Optimization - 压缩 (Module 16) | Phase 19 |
| Phase 20 | Optimization - 加速 (Module 17) | Phase 20 |
| Phase 21 | Optimization - 记忆化 (Module 18) | Phase 21 |
| Phase 22 | Optimization - 基准测试 (Module 19) | Phase 22 |
| Phase I18n | Internationalization - 国际化支持 | Phase I18n |
| Phase 23 | 统一交互框架 - 跨模块功能 | Phase 23 |
| Phase 24 | 高级可视化增强 | Phase 24 |

## 预期文件结构
```
neural-network-animation/
├── src/
│   ├── components/
│   │   ├── Foundation/     # 核心基础模块
│   │   ├── Architecture/   # 架构进阶模块
│   │   ├── Optimization/  # 性能优化模块
│   │   ├── Network/
│   │   ├── Neuron/
│   │   ├── Connection/
│   │   └── Controls/
│   ├── hooks/
│   ├── utils/
│   ├── styles/
│   └── App.tsx
├── public/
├── package.json
└── README.md
```

## 关键设计决策
1. 使用Canvas还是SVG：SVG更适合节点和连线的交互式动画
2. 状态管理：React Context 或 Zustand
3. 动画策略：基于时间的动画系统
4. 模块化设计：每个课程模块独立可运行

## 启动检查清单
- [ ] Node.js 版本 >= 18
- [ ] 包管理器可用 (npm/yarn/pnpm)
- [ ] 浏览器开发工具可用

---

*创建时间：2026-02-05*
*最后更新：2026-02-06*
*参考：TinyTorch MLSysBook*
