const { contextBridge, ipcRenderer } = require('electron');

// 暴露安全的 API 给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
    // 打开文件对话框
    openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),
    
    // 保存文件
    saveFile: (content: string) => ipcRenderer.invoke('save-file', content),
    
    // 另存为
    saveFileAs: (content: string) => ipcRenderer.invoke('save-file-as', content),
    
    // 关闭文件
    closeFile: () => ipcRenderer.invoke('close-file'),
    
    // 打开指定文件
    openSpecificFile: (filePath: string) => ipcRenderer.invoke('open-specific-file', filePath),
    
    // 监听从启动参数打开文件的事件
    onOpenFileFromArgs: (callback: (filePath: string) => void) => {
        ipcRenderer.on('open-file-from-args', (_: any, filePath: string) => callback(filePath));
    }
});
