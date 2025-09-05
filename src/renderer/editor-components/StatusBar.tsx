import React from 'react';

interface StatusBarProps {
  content: string;
}

export const StatusBar: React.FC<StatusBarProps> = ({ content }) => {
  const charCount = content.length;
  const lineCount = content.split('\n').length;

  return (
    <div className="bg-white border-t border-gray-200 px-4 py-2 text-xs text-gray-600 flex justify-between items-center">
      <span>字符数: {charCount}</span>
      <span>行数: {lineCount}</span>
    </div>
  );
};
