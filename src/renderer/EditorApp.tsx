import React, { useState, useEffect, useCallback } from 'react';
import { Toolbar } from './editor-components/Toolbar';
import { Editor } from './editor-components/Editor';
import { StatusBar } from './editor-components/StatusBar';
import { Notification } from './editor-components/Notification';

interface NotificationState {
  message: string;
  type: 'success' | 'error';
  show: boolean;
}

export const App: React.FC = () => {
  const [content, setContent] = useState('');
  const [currentFilePath, setCurrentFilePath] = useState<string | null>(null);
  const [isModified, setIsModified] = useState(false);
  const [notification, setNotification] = useState<NotificationState>({
    message: '',
    type: 'success',
    show: false,
  });

  // 显示通知
  const showNotification = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type, show: true });
  }, []);

  // 隐藏通知
  const hideNotification = useCallback(() => {
    setNotification(prev => ({ ...prev, show: false }));
  }, []);

  // 设置文件内容
  const setFileContent = useCallback((filePath: string, fileContent: string) => {
    setCurrentFilePath(filePath);
    setContent(fileContent);
    setIsModified(false);
  }, []);

  // 清空编辑器
  const clearEditor = useCallback(() => {
    setCurrentFilePath(null);
    setContent('');
    setIsModified(false);
  }, []);

  // 处理内容变化
  const handleContentChange = useCallback((newContent: string) => {
    setContent(newContent);
    if (currentFilePath && !isModified) {
      setIsModified(true);
    }
  }, [currentFilePath, isModified]);

  // 打开文件
  const handleOpenFile = useCallback(async () => {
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
  }, [setFileContent, showNotification]);

  // 保存文件
  const handleSaveFile = useCallback(async () => {
    if (!currentFilePath || !isModified) return;

    try {
      const result = await window.electronAPI.saveFile(content);
      if (result.success && result.filePath) {
        setIsModified(false);
        showNotification(`文件已保存: ${result.filePath}`);
      } else {
        showNotification(result.error || '保存文件失败', 'error');
      }
    } catch (error) {
      showNotification('保存文件时发生错误', 'error');
      console.error(error);
    }
  }, [currentFilePath, isModified, content, showNotification]);

  // 另存为
  const handleSaveAsFile = useCallback(async () => {
    try {
      const result = await window.electronAPI.saveFileAs(content);
      if (result.success && result.filePath) {
        setCurrentFilePath(result.filePath);
        setIsModified(false);
        showNotification(`文件已保存: ${result.filePath}`);
      } else if (result.error !== 'Save canceled') {
        showNotification(result.error || '保存文件失败', 'error');
      }
    } catch (error) {
      showNotification('保存文件时发生错误', 'error');
      console.error(error);
    }
  }, [content, showNotification]);

  // 关闭文件
  const handleCloseFile = useCallback(async () => {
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
  }, [isModified, clearEditor, showNotification]);

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'o') {
        e.preventDefault();
        handleOpenFile();
      } else if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        if (currentFilePath && isModified) {
          handleSaveFile();
        } else {
          handleSaveAsFile();
        }
      } else if (e.ctrlKey && e.key === 'w') {
        e.preventDefault();
        if (currentFilePath) {
          handleCloseFile();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [currentFilePath, isModified, handleOpenFile, handleSaveFile, handleSaveAsFile, handleCloseFile]);

  // 监听从启动参数打开文件的事件
  useEffect(() => {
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
  }, [setFileContent, showNotification]);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Toolbar
        currentFilePath={currentFilePath}
        isModified={isModified}
        onOpenFile={handleOpenFile}
        onSaveFile={handleSaveFile}
        onSaveAsFile={handleSaveAsFile}
        onCloseFile={handleCloseFile}
      />
      
      <Editor
        content={content}
        isDisabled={!currentFilePath}
        onChange={handleContentChange}
      />
      
      <StatusBar content={content} />
      
      <Notification
        message={notification.message}
        type={notification.type}
        show={notification.show}
        onClose={hideNotification}
      />
    </div>
  );
};
