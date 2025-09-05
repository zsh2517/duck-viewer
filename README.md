# Duck Text Editor

一个基于 Electron、React、TypeScript 和 Tailwind CSS 的现代化文本编辑器。

## 功能特性

- ✅ **打开文件**: 支持选择和打开文本文件
- ✅ **保存文件**: 保存当前编辑的内容到文件
- ✅ **另存为**: 将内容保存到新文件
- ✅ **关闭文件**: 清空编辑器并关闭当前文件
- ✅ **启动参数**: 支持通过命令行参数直接打开文件
- ✅ **快捷键支持**: Ctrl+O/S/W 快捷键
- ✅ **实时状态显示**: 显示字符数、行数和文件状态
- ✅ **修改提示**: 文件修改状态显示
- ✅ **通知系统**: 操作成功/失败的视觉反馈
- ✅ **现代化 UI**: 使用 React + Tailwind CSS 构建

## 技术栈

- **Electron**: 跨平台桌面应用框架
- **React**: 现代化的用户界面库
- **TypeScript**: 类型安全的 JavaScript 超集
- **Tailwind CSS**: 实用工具优先的 CSS 框架
- **Vite**: 快速的现代构建工具
- **ESM**: 现代化的 ES 模块系统
- **IPC**: 安全的主进程与渲染进程通信
- **Yarn**: 快速、可靠的依赖管理工具

## 项目结构

```
duck-text-editor/
├── src/                           # TypeScript 源代码
│   ├── index.ts                  # 主进程入口文件（ESM）
│   ├── preload.ts                # 预加载脚本（CommonJS）
│   └── renderer/                 # 渲染进程代码（React）
│       ├── index.html           # HTML 入口文件
│       ├── main.tsx             # React 应用入口
│       ├── App.tsx              # 主应用组件
│       ├── styles.css           # Tailwind CSS 样式
│       ├── types.d.ts          # 类型声明文件
│       └── components/          # React 组件
│           ├── Toolbar.tsx      # 工具栏组件
│           ├── Editor.tsx       # 编辑器组件
│           ├── StatusBar.tsx    # 状态栏组件
│           └── Notification.tsx # 通知组件
├── dist/                         # 编译后的文件
│   ├── index.js                 # 主进程
│   ├── preload.js               # 预加载脚本
│   └── renderer/                # 渲染进程构建输出
├── vite.config.ts               # Vite 配置
├── tailwind.config.cjs          # Tailwind CSS 配置
├── postcss.config.cjs           # PostCSS 配置
├── tsconfig.json                # 主进程 TypeScript 配置
├── tsconfig.preload.json        # Preload TypeScript 配置
├── tsconfig.renderer.json       # 渲染进程 TypeScript 配置
└── package.json                 # 项目配置和依赖
```

## 开发命令

```bash
# 安装依赖
yarn install

# 开发模式（需要 Node.js 20.19+ 或 22.12+）
yarn start:dev

# 构建项目
yarn build

# 启动应用（生产模式）
yarn start

# 使用启动参数打开文件
yarn start ./test.txt

# 单独构建命令
yarn build:main      # 构建主进程
yarn build:preload   # 构建预加载脚本
yarn build:renderer  # 构建渲染进程（React + Vite）

# 开发工具
yarn dev:renderer    # 启动 Vite 开发服务器
yarn type-check      # 类型检查所有项目
yarn clean           # 清理构建文件
```

## 开发环境要求

- **Node.js**: 20.19+ 或 22.12+（Vite 要求）
- **Yarn**: 1.22+
- **操作系统**: macOS, Windows, Linux

## 构建流程

1. **主进程**: TypeScript → ES2022 模块
2. **预加载脚本**: TypeScript → CommonJS（兼容性）
3. **渲染进程**: React + TypeScript → Vite 构建 → 现代 JS/CSS

## 使用说明

### 基本操作
1. **打开文件**: 点击"打开文件"按钮或按 Ctrl+O
2. **编辑文本**: 在文本区域中直接输入和编辑
3. **保存文件**: 点击"保存"按钮或按 Ctrl+S
4. **另存为**: 点击"另存为"按钮
5. **关闭文件**: 点击"关闭文件"按钮或按 Ctrl+W

### 启动参数
```bash
# 直接打开指定文件
yarn start ./path/to/your/file.txt
```

### 快捷键
- `Ctrl+O`: 打开文件对话框
- `Ctrl+S`: 保存当前文件（如果未打开文件则另存为）
- `Ctrl+W`: 关闭当前文件

## 界面特性

- 🎨 **现代化设计**: 使用 Tailwind CSS 的美观界面
- 📱 **响应式布局**: 适配不同窗口大小
- 🎯 **组件化架构**: React 组件模块化设计
- ⚡ **快速构建**: Vite 提供极速的开发体验
- 🎉 **动画效果**: 流畅的通知和交互动画
- 🔧 **可定制**: 易于扩展和主题定制

## 技术亮点

### 现代化前端
- React 19 + TypeScript 严格模式
- Tailwind CSS 实用工具类样式
- Vite 现代构建工具
- 组件化架构设计

### 安全架构
- 禁用 Node.js 集成（`nodeIntegration: false`）
- 启用上下文隔离（`contextIsolation: true`）
- 通过预加载脚本安全暴露 API
- 遵循 Electron 安全最佳实践

### 开发体验
- 热重载开发服务器
- 多配置 TypeScript 项目
- 自动类型检查
- 并行构建流程
