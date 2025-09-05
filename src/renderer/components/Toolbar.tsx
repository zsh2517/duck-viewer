import React from 'react';

interface ToolbarProps {
  currentFilePath: string | null;
  isModified: boolean;
  onOpenFile: () => void;
  onSaveFile: () => void;
  onSaveAsFile: () => void;
  onCloseFile: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  currentFilePath,
  isModified,
  onOpenFile,
  onSaveFile,
  onSaveAsFile,
  onCloseFile,
}) => {
  return (
    <div className="bg-white border-b border-gray-200 p-3 flex gap-3 items-center shadow-sm">
      <button onClick={onOpenFile} className="btn btn-primary">
        打开文件1
      </button>
      <button 
        onClick={onSaveFile} 
        className="btn btn-primary"
        disabled={!currentFilePath || !isModified}
      >
        保存
      </button>
      <button onClick={onSaveAsFile} className="btn btn-secondary">
        另存为
      </button>
      <button 
        onClick={onCloseFile} 
        className="btn btn-danger"
        disabled={!currentFilePath}
      >
        关闭文件
      </button>
      <div className="flex-1 ml-4 text-gray-600 text-sm">
        {currentFilePath 
          ? `当前文件: ${currentFilePath}${isModified ? ' (已修改)' : ''}` 
          : '未打开任何文件'
        }
      </div>
    </div>
  );
};
