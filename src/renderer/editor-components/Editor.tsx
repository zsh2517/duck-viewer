import React from 'react';

interface EditorProps {
  content: string;
  isDisabled: boolean;
  onChange: (content: string) => void;
}

export const Editor: React.FC<EditorProps> = ({ content, isDisabled, onChange }) => {
  return (
    <div className="flex-1 p-4 flex flex-col">
      <textarea
        className="editor"
        value={content}
        onChange={(e) => onChange(e.target.value)}
        placeholder="请打开一个文件或开始输入..."
        disabled={isDisabled}
      />
    </div>
  );
};
