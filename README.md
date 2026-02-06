# Neural Network Animation

交互式神经网络可视化演示项目，通过动画展示神经网络的工作原理。

## 功能特性

- **实时可视化**: 动态展示神经网络结构和数据流动
- **交互式控制**: 调节网络架构参数
- **动画演示**: 前向传播和激活过程可视化
- **学习参数调节**: 调整学习率和动画速度

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 项目结构

```
src/
├── components/
│   ├── Network/      # 神经网络主组件
│   ├── Neuron/        # 神经元节点
│   ├── Connection/    # 连接线和权重
│   └── Controls/     # 控制面板
├── styles/           # 样式文件
├── App.tsx
└── main.tsx
```

## 技术栈

- React 18 + TypeScript
- Vite
- Framer Motion (动画)
- CSS Modules

## 许可证

MIT
