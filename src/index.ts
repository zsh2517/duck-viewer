import { app, BrowserWindow } from 'electron';
import { fileURLToPath } from 'url';
import path from 'path';

// 获取当前模块的目录路径（ESM 模式下的 __dirname 替代方案）
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 开发模式检测
const isDev = process.env.NODE_ENV === 'development';

const createWindow = (): void => {
    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            // 开发模式下启用开发者工具
            devTools: isDev
        }
    });

    // 加载 HTML 文件
    const htmlPath = path.join(__dirname, '..', 'index.html');
    win.loadFile(htmlPath);

    // 开发模式下自动打开开发者工具
    if (isDev) {
        win.webContents.openDevTools();
    }
};

app.whenReady().then(() => {
    createWindow();

    // macOS 特有的行为：当所有窗口关闭时，应用不会退出
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

// 当所有窗口关闭时退出应用（除了在 macOS 上）
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// 开发模式下的热重载支持
if (isDev) {
    // 可以在这里添加热重载逻辑
    console.log('开发模式已启用');
}
