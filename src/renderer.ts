// DOM 元素
const openBtn = document.getElementById('openBtn') as HTMLButtonElement;
const saveBtn = document.getElementById('saveBtn') as HTMLButtonElement;
const saveAsBtn = document.getElementById('saveAsBtn') as HTMLButtonElement;
const closeBtn = document.getElementById('closeBtn') as HTMLButtonElement;
const editor = document.getElementById('editor') as HTMLTextAreaElement;
const fileInfo = document.getElementById('fileInfo') as HTMLDivElement;
const charCount = document.getElementById('charCount') as HTMLSpanElement;
const lineCount = document.getElementById('lineCount') as HTMLSpanElement;

// 应用状态
let currentFilePath: string | null = null;
let isModified = false;

// 显示通知
function showNotification(message: string, type: 'success' | 'error' = 'success'): void {
    // 移除现有通知
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    // 显示通知
    setTimeout(() => notification.classList.add('show'), 100);

    // 3秒后隐藏通知
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// 更新状态栏
function updateStatusBar(): void {
    const text = editor.value;
    const chars = text.length;
    const lines = text.split('\n').length;
    
    charCount.textContent = `字符数: ${chars}`;
    lineCount.textContent = `行数: ${lines}`;
}

// 更新界面状态
function updateUI(): void {
    if (currentFilePath) {
        fileInfo.textContent = `当前文件: ${currentFilePath}${isModified ? ' (已修改)' : ''}`;
        saveBtn.disabled = !isModified;
        closeBtn.disabled = false;
        editor.disabled = false;
    } else {
        fileInfo.textContent = '未打开任何文件';
        saveBtn.disabled = true;
        closeBtn.disabled = true;
        editor.disabled = true;
    }
}

// 设置文件内容
function setFileContent(filePath: string, content: string): void {
    currentFilePath = filePath;
    editor.value = content;
    isModified = false;
    updateUI();
    updateStatusBar();
    editor.focus();
}

// 清空编辑器
function clearEditor(): void {
    currentFilePath = null;
    editor.value = '';
    isModified = false;
    updateUI();
    updateStatusBar();
}

// 打开文件
openBtn.addEventListener('click', async () => {
    try {
        const result = await window.electronAPI.openFileDialog();
        if (result.success && result.filePath && result.content !== undefined) {
            setFileContent(result.filePath, result.content);
            showNotification(`文件已打开: ${result.filePath}`);
        } else {
            showNotification(result.error || '打开文件失败', 'error');
        }
    } catch (error) {
        showNotification('打开文件时发生错误', 'error');
        console.error(error);
    }
});

// 保存文件
saveBtn.addEventListener('click', async () => {
    if (!currentFilePath || !isModified) return;

    try {
        const result = await window.electronAPI.saveFile(editor.value);
        if (result.success && result.filePath) {
            isModified = false;
            updateUI();
            showNotification(`文件已保存: ${result.filePath}`);
        } else {
            showNotification(result.error || '保存文件失败', 'error');
        }
    } catch (error) {
        showNotification('保存文件时发生错误', 'error');
        console.error(error);
    }
});

// 另存为
saveAsBtn.addEventListener('click', async () => {
    try {
        const result = await window.electronAPI.saveFileAs(editor.value);
        if (result.success && result.filePath) {
            currentFilePath = result.filePath;
            isModified = false;
            updateUI();
            showNotification(`文件已保存: ${result.filePath}`);
        } else if (result.error !== 'Save canceled') {
            showNotification(result.error || '保存文件失败', 'error');
        }
    } catch (error) {
        showNotification('保存文件时发生错误', 'error');
        console.error(error);
    }
});

// 关闭文件
closeBtn.addEventListener('click', async () => {
    if (isModified) {
        const confirmed = confirm('文件已修改，确定要关闭吗？未保存的更改将丢失。');
        if (!confirmed) return;
    }

    try {
        await window.electronAPI.closeFile();
        clearEditor();
        showNotification('文件已关闭');
    } catch (error) {
        showNotification('关闭文件时发生错误', 'error');
        console.error(error);
    }
});

// 监听编辑器内容变化
editor.addEventListener('input', () => {
    if (currentFilePath && !isModified) {
        isModified = true;
        updateUI();
    }
    updateStatusBar();
});

// 键盘快捷键
document.addEventListener('keydown', (e: KeyboardEvent) => {
    // Ctrl+O 打开文件
    if (e.ctrlKey && e.key === 'o') {
        e.preventDefault();
        openBtn.click();
    }
    // Ctrl+S 保存文件
    else if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        if (currentFilePath && isModified) {
            saveBtn.click();
        } else {
            saveAsBtn.click();
        }
    }
    // Ctrl+W 关闭文件
    else if (e.ctrlKey && e.key === 'w') {
        e.preventDefault();
        if (currentFilePath) {
            closeBtn.click();
        }
    }
});

// 监听从启动参数打开文件的事件
window.electronAPI.onOpenFileFromArgs(async (filePath: string) => {
    try {
        const result = await window.electronAPI.openSpecificFile(filePath);
        if (result.success && result.filePath && result.content !== undefined) {
            setFileContent(result.filePath, result.content);
            showNotification(`从启动参数打开文件: ${result.filePath}`);
        } else {
            showNotification(`无法打开文件: ${result.error}`, 'error');
        }
    } catch (error) {
        showNotification('打开文件时发生错误', 'error');
        console.error(error);
    }
});

// 初始化
updateUI();
updateStatusBar();
