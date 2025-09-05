import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs/promises';
import { autoLoadCSVIntoView, executeQuery, loadCSVIntoTable, getCSVInfo, executePagedQuery } from './duckdb/index.js';

// 获取当前模块的目录路径（ESM 模式下的 __dirname 替代方案）
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 开发模式检测
const isDev = process.env.NODE_ENV === 'development';

// 全局变量存储当前打开的文件路径
let currentFilePath: string | null = null;

const createWindow = (): BrowserWindow => {
    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        }
    });

    // 加载页面
    if (isDev) {
        // 开发模式下加载 Vite 开发服务器
        win.loadURL('http://localhost:3000');
    } else {
        // 生产模式下加载构建后的文件
        const htmlPath = path.join(__dirname, 'renderer', 'index.html');
        win.loadFile(htmlPath);
    }

    // 开发模式下自动打开开发者工具
    if (isDev) {
        win.webContents.openDevTools();
    }

    return win;
};

app.whenReady().then(() => {
    const mainWindow = createWindow();

    // 处理启动参数
    const args = process.argv.slice(2);
    if (args.length > 0) {
        const filePath = path.resolve(args[0]);
        // 向渲染进程发送要打开的文件路径
        mainWindow.webContents.once('did-finish-load', () => {
            mainWindow.webContents.send('open-file-from-args', filePath);
        });
    }

    // macOS 特有的行为：当所有窗口关闭时，应用不会退出
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

// IPC 处理程序
ipcMain.handle('open-file-dialog', async () => {
    const result = await dialog.showOpenDialog({
        properties: ['openFile'],
        filters: [
            { name: 'Text Files', extensions: ['txt', 'md', 'js', 'ts', 'json', 'html', 'css'] },
            { name: 'All Files', extensions: ['*'] }
        ]
    });

    if (!result.canceled && result.filePaths.length > 0) {
        const filePath = result.filePaths[0];
        currentFilePath = filePath;
        try {
            const content = await fs.readFile(filePath, 'utf-8');
            return { success: true, filePath, content };
        } catch (error) {
            return { success: false, error: (error as Error).message };
        }
    }
    return { success: false, error: 'No file selected' };
});

ipcMain.handle('open-csv-file-dialog', async () => {
    const result = await dialog.showOpenDialog({
        properties: ['openFile'],
        filters: [
            { name: 'CSV Files', extensions: ['csv'] },
            { name: 'All Files', extensions: ['*'] }
        ]
    });

    if (!result.canceled && result.filePaths.length > 0) {
        const filePath = result.filePaths[0];
        return { success: true, filePath };
    }
    return { success: false, error: 'No file selected' };
});

ipcMain.handle('save-file', async (_, content: string) => {
    if (currentFilePath) {
        try {
            await fs.writeFile(currentFilePath, content, 'utf-8');
            return { success: true, filePath: currentFilePath };
        } catch (error) {
            return { success: false, error: (error as Error).message };
        }
    } else {
        return { success: false, error: 'No file is currently open' };
    }
});

ipcMain.handle('save-file-as', async (_, content: string) => {
    const result = await dialog.showSaveDialog({
        filters: [
            { name: 'Text Files', extensions: ['txt'] },
            { name: 'All Files', extensions: ['*'] }
        ]
    });

    if (!result.canceled && result.filePath) {
        try {
            await fs.writeFile(result.filePath, content, 'utf-8');
            currentFilePath = result.filePath;
            return { success: true, filePath: result.filePath };
        } catch (error) {
            return { success: false, error: (error as Error).message };
        }
    }
    return { success: false, error: 'Save canceled' };
});

ipcMain.handle('close-file', async () => {
    currentFilePath = null;
    return { success: true };
});

ipcMain.handle('open-specific-file', async (_, filePath: string) => {
    try {
        const resolvedPath = path.resolve(filePath);
        const content = await fs.readFile(resolvedPath, 'utf-8');
        currentFilePath = resolvedPath;
        return { success: true, filePath: resolvedPath, content };
    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
});

// DuckDB 相关的 IPC 处理程序
ipcMain.handle('duckdb-load-csv', async (_, filePath: string, tableName: string) => {
    try {
        await autoLoadCSVIntoView(filePath, tableName);
        return { success: true };
    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
});

ipcMain.handle('duckdb-execute-query', async (_, query: string) => {
    try {
        const result = await executeQuery(query);
        const rows = result.getRows();
        // 从第一行数据中获取列名
        const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
        const r = { success: true, data: rows, columns };
        console.log('Query Result:', r);
        return r;
    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
});

// 新增：获取 CSV 文件信息
ipcMain.handle('duckdb-get-csv-info', async (_, filePath: string) => {
    try {
        const info = await getCSVInfo(filePath);
        return { success: true, info };
    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
});

// 新增：加载 CSV 到表（全部载入）
ipcMain.handle('duckdb-load-csv-to-table', async (_, filePath: string, tableName: string) => {
    try {
        await loadCSVIntoTable(filePath, tableName);
        return { success: true };
    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
});

// 新增：分页查询
ipcMain.handle('duckdb-execute-paged-query', async (_, tableName: string, offset: number, limit: number) => {
    try {
        const result = await executePagedQuery(tableName, offset, limit);
        const rows = result.getRows();
        const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
        return { success: true, data: rows, columns };
    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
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
