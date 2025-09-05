// 类型声明
declare global {
    interface Window {
        electronAPI: {
            openFileDialog: () => Promise<{ success: boolean; filePath?: string; content?: string; error?: string }>;
            saveFile: (content: string) => Promise<{ success: boolean; filePath?: string; error?: string }>;
            saveFileAs: (content: string) => Promise<{ success: boolean; filePath?: string; error?: string }>;
            closeFile: () => Promise<{ success: boolean }>;
            openSpecificFile: (filePath: string) => Promise<{ success: boolean; filePath?: string; content?: string; error?: string }>;
            onOpenFileFromArgs: (callback: (filePath: string) => void) => void;
        };
    }
}

export {};
