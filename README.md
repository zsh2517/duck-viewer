# Duck Text Editor

一个基于 Electron 和 TypeScript 的现代化文本编辑器。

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

## 技术栈

- **Electron**: 跨平台桌面应用框架
- **TypeScript**: 类型安全的 JavaScript 超集
- **ESM**: 现代化的 ES 模块系统（主进程和渲染进程）
- **CommonJS**: Preload 脚本使用 CommonJS 以确保兼容性
- **IPC**: 安全的主进程与渲染进程通信
- **Yarn**: 快速、可靠的依赖管理工具

## 项目结构

```
duck-text-editor/
├── src/                  # TypeScript 源代码
│   ├── index.ts         # 主进程入口文件（ESM）
│   ├── preload.ts       # 预加载脚本（CommonJS）
│   ├── renderer.ts      # 渲染进程逻辑（ESM）
│   └── types.d.ts       # 类型声明文件
├── dist/                # 编译后的 JavaScript 文件
├── index.html           # 渲染进程的 HTML 文件
├── test.txt            # 测试文件
├── package.json         # 项目配置和依赖
├── tsconfig.json        # 主要 TypeScript 配置
├── tsconfig.preload.json # Preload 脚本 TypeScript 配置
├── nodemon.json         # Nodemon 配置
└── .gitignore          # Git 忽略文件
```

## 开发命令

```bash
# 安装依赖
yarn install

# 开发模式（自动重启 + 热重载）
yarn start:dev

# 构建项目
yarn build

# 启动应用（生产模式）
yarn start

# 使用启动参数打开文件
yarn start ./test.txt

# 类型检查（不生成文件）
yarn type-check

# 清理构建文件
yarn clean
```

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

## 安全特性

- 禁用 Node.js 集成（`nodeIntegration: false`）
- 启用上下文隔离（`contextIsolation: true`）
- 使用预加载脚本安全地暴露 API
- 遵循 Electron 安全最佳实践

## 界面特性

- 现代化的用户界面设计
- 实时状态栏显示字符数和行数
- 文件修改状态指示器
- 成功/错误操作的通知系统
- 响应式布局设计
