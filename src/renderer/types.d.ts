// 扩展 Window 对象的类型声明
declare global {
  interface Window {
    electronAPI: {
      openFileDialog: () => Promise<{ success: boolean; filePath?: string; content?: string; error?: string }>;
      openCsvFileDialog: () => Promise<{ success: boolean; filePath?: string; error?: string }>;
      saveFile: (content: string) => Promise<{ success: boolean; filePath?: string; error?: string }>;
      saveFileAs: (content: string) => Promise<{ success: boolean; filePath?: string; error?: string }>;
      closeFile: () => Promise<{ success: boolean }>;
      openSpecificFile: (filePath: string) => Promise<{ success: boolean; filePath?: string; content?: string; error?: string }>;
      onOpenFileFromArgs: (callback: (filePath: string) => void) => void;
      duckdb: {
        loadCsv: (filePath: string, tableName: string) => Promise<{ success: boolean; error?: string }>;
        loadCsvToTable: (filePath: string, tableName: string) => Promise<{ success: boolean; error?: string }>;
        executeQuery: (query: string) => Promise<{ success: boolean; data?: any[]; columns?: string[]; error?: string }>;
        executePagedQuery: (tableName: string, offset: number, limit: number) => Promise<{ success: boolean; data?: any[]; columns?: string[]; error?: string }>;
        getCsvInfo: (filePath: string) => Promise<{ success: boolean; info?: { estimatedRows: number; isSmallFile: boolean }; error?: string }>;
      };
    };
  }
}

export {};
