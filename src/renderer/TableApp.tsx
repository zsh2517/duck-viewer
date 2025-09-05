import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { DataEditor, GridCell, GridCellKind, GridColumn, Item } from '@glideapps/glide-data-grid';

interface NotificationState {
  message: string;
  type: 'success' | 'error';
  show: boolean;
}

export const App: React.FC = () => {
    const [data, setData] = useState<any[]>([]);
    const [columns, setColumns] = useState<GridColumn[]>([]);
    const [currentFilePath, setCurrentFilePath] = useState<string | null>(null);
    const [tableName, setTableName] = useState<string>('csv_data');
    const [isLoading, setIsLoading] = useState(false);
    const [notification, setNotification] = useState<NotificationState>({
        message: '',
        type: 'success',
        show: false,
    });
    const [windowSize, setWindowSize] = useState({
        width: window.innerWidth,
        height: window.innerHeight,
    });

    // 监听窗口大小变化
    useEffect(() => {
        const handleResize = () => {
            setWindowSize({
                width: window.innerWidth,
                height: window.innerHeight,
            });
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // 显示通知
    const showNotification = useCallback((message: string, type: 'success' | 'error' = 'success') => {
        setNotification({ message, type, show: true });
        setTimeout(() => {
            setNotification(prev => ({ ...prev, show: false }));
        }, 3000);
    }, []);

    // 隐藏通知
    const hideNotification = useCallback(() => {
        setNotification(prev => ({ ...prev, show: false }));
    }, []);

    // 打开 CSV 文件
    const handleOpenCsvFile = useCallback(async () => {
        try {
            setIsLoading(true);
            const result = await window.electronAPI.openCsvFileDialog();
            
            if (result.success && result.filePath) {
                setCurrentFilePath(result.filePath);
                
                // 生成唯一的表名
                const fileName = result.filePath.split('/').pop()?.replace(/\.[^/.]+$/, '') || 'data';
                const uniqueTableName = `${fileName}_${Date.now()}`;
                setTableName(uniqueTableName);
                
                // 加载 CSV 到 DuckDB
                const loadResult = await window.electronAPI.duckdb.loadCsv(result.filePath, uniqueTableName);
                
                if (loadResult.success) {
                    // 查询数据
                    await loadData(uniqueTableName);
                    showNotification(`CSV 文件已成功加载: ${fileName}`);
                } else {
                    showNotification(`加载 CSV 文件失败: ${loadResult.error}`, 'error');
                }
            } else {
                showNotification(result.error || '未选择文件', 'error');
            }
        } catch (error) {
            showNotification('打开文件时发生错误', 'error');
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // 加载数据
    const loadData = useCallback(async (tableNameToLoad: string) => {
        try {
            setIsLoading(true);
            const queryResult = await window.electronAPI.duckdb.executeQuery(`SELECT * FROM ${tableNameToLoad} LIMIT 10000`);
            
            if (queryResult.success && queryResult.data && queryResult.columns) {
                setData(queryResult.data);
                
                // 创建列定义
                const gridColumns: GridColumn[] = [
                    {
                        title: "行号",
                        id: "rowidx",
                        width: 80,
                    },
                    ...queryResult.columns.map(colName => ({
                        title: colName,
                        id: colName,
                        width: 150,
                    }))
                ];
                setColumns(gridColumns);
            } else {
                showNotification(`查询数据失败: ${queryResult.error}`, 'error');
            }
        } catch (error) {
            showNotification('查询数据时发生错误', 'error');
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, [showNotification]);

    // 刷新数据
    const handleRefreshData = useCallback(async () => {
        if (tableName) {
            await loadData(tableName);
            showNotification('数据已刷新');
        }
    }, [tableName, loadData, showNotification]);

    // 获取单元格内容 - 使用 useMemo 优化性能
    const getCellContent = useCallback((cell: Item): GridCell => {
        const [col, row] = cell;
        
        if (col === 0) {
            return {
                kind: GridCellKind.RowID,
                allowOverlay: false,
                data: String(row + 1),
            };
        }
        
        if (row >= data.length || col >= columns.length) {
            return {
                kind: GridCellKind.Text,
                allowOverlay: false,
                displayData: '',
                data: '',
            };
        }
        
        const dataRow = data[row];
        const columnId = columns[col]?.id;
        if (!columnId || !dataRow) {
            return {
                kind: GridCellKind.Text,
                allowOverlay: false,
                displayData: '',
                data: '',
            };
        }
        
        const cellValue = dataRow[columnId];
        const displayValue = cellValue !== null && cellValue !== undefined ? String(cellValue) : '';
        
        return {
            kind: GridCellKind.Text,
            allowOverlay: false,
            displayData: displayValue,
            data: displayValue,
        };
    }, [data, columns]);

    // 优化主题配置
    const gridTheme = useMemo(() => ({
        accentColor: "#3b82f6",
        accentLight: "#dbeafe",
        textDark: "#1f2937",
        textMedium: "#6b7280",
        textLight: "#9ca3af",
        textBubble: "#ffffff",
        bgIconHeader: "#f9fafb",
        fgIconHeader: "#6b7280",
        textHeader: "#374151",
        textHeaderSelected: "#1f2937",
        bgCell: "#ffffff",
        bgCellMedium: "#f9fafb",
        bgHeader: "#f9fafb",
        bgHeaderHasFocus: "#f3f4f6",
        bgHeaderHovered: "#f3f4f6",
        bgBubble: "#ffffff",
        bgBubbleSelected: "#dbeafe",
        bgSearchResult: "#fef3c7",
        borderColor: "#e5e7eb",
        drilldownBorder: "#d1d5db",
        linkColor: "#3b82f6",
        headerFontStyle: "600 14px",
        baseFontStyle: "14px",
        fontFamily: "Inter, system-ui, sans-serif",
    }), []);

    // 计算文件名用于显示
    const fileName = useMemo(() => {
        if (!currentFilePath) return null;
        return currentFilePath.split('/').pop() || currentFilePath;
    }, [currentFilePath]);

    return (
        <div className='h-screen w-screen flex flex-col bg-gray-50'>
            {/* 工具栏 */}
            <div className="flex items-center justify-between p-4 bg-white border-b border-gray-200 shadow-sm flex-shrink-0">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={handleOpenCsvFile}
                        disabled={isLoading}
                        className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                        {isLoading ? '加载中...' : '打开 CSV 文件'}
                    </button>
                    
                    {currentFilePath && (
                        <button
                            onClick={handleRefreshData}
                            disabled={isLoading}
                            className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                        >
                            刷新数据
                        </button>
                    )}
                </div>
                
                <div className="text-sm text-gray-600">
                    {currentFilePath ? (
                        <span>
                            文件: {fileName} | 行数: {data.length}
                        </span>
                    ) : (
                        <span>未选择文件</span>
                    )}
                </div>
            </div>

            {/* 数据表格容器 - 限制大小，让 DataEditor 实现内部滚动 */}
            <div className="flex-1 bg-white overflow-hidden">
                {columns.length > 0 ? (
                    <div className="w-full h-full">
                        <DataEditor
                            getCellContent={getCellContent}
                            columns={columns}
                            rows={data.length}
                            width={windowSize.width}
                            height={windowSize.height - 80} // 减去工具栏高度
                            smoothScrollX={true}
                            smoothScrollY={true}
                            headerHeight={40}
                            rowHeight={36}
                            minColumnWidth={80}
                            theme={gridTheme}
                            keybindings={{
                                selectAll: true,
                                selectRow: true,
                                selectColumn: true,
                                downFill: true,
                                rightFill: true,
                                pageDown: true,
                                pageUp: true,
                                first: true,
                                last: true,
                                clear: true,
                                copy: true,
                                paste: true,
                                search: true,
                            }}
                            rightElement={
                                <div className="bg-gray-50 border-l border-gray-200 p-2 text-xs text-gray-500">
                                    数据预览（前 10,000 行）
                                </div>
                            }
                        />
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                        {isLoading ? (
                            <div className="flex items-center space-x-2">
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                                <span>加载中...</span>
                            </div>
                        ) : (
                            <div className="text-center">
                                <div className="text-lg mb-2">📊</div>
                                <span>请选择一个 CSV 文件来开始</span>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* 通知 */}
            {notification.show && (
                <div className={`fixed top-4 right-4 p-4 rounded-md shadow-lg z-50 transition-all duration-300 ${
                    notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                }`}>
                    <div className="flex items-center justify-between">
                        <span>{notification.message}</span>
                        <button
                            onClick={hideNotification}
                            className="ml-4 text-white hover:text-gray-200 focus:outline-none"
                        >
                            ×
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
