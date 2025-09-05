import duckdb from '@duckdb/node-api';

const instance = await duckdb.DuckDBInstance.create(':memory:');

export const getConnection = async () => {
    return instance.connect();
};

export const loadCSV = async (filePath: string, tableName: string) => {
    return autoLoadCSVIntoView(filePath, tableName);
}

// 创建 VIEW 模式（适合大文件）
export const autoLoadCSVIntoView = async (filePath: string, tableName: string) => {
    const conn = await getConnection();
    const sql = `CREATE VIEW ${tableName} AS SELECT ROW_NUMBER() OVER () AS duck_index, * FROM read_csv('${filePath}')`;
    console.log('Executing SQL (VIEW):', sql);
    await conn.run(sql);
    return conn;
}

// 创建 TABLE 模式（全部载入内存，适合小文件）
export const loadCSVIntoTable = async (filePath: string, tableName: string) => {
    const conn = await getConnection();
    const sql = `CREATE TABLE ${tableName} AS SELECT ROW_NUMBER() OVER () AS duck_index, * FROM read_csv('${filePath}')`;
    console.log('Executing SQL (TABLE):', sql);
    await conn.run(sql);
    // get first 3 rows for debug
    const result = await conn.runAndReadAll(`SELECT * FROM ${tableName} LIMIT 3`);
    console.log('First 3 rows:', result.getRows());
    return conn;
}

// 获取文件大小和行数估算
export const getCSVInfo = async (filePath: string) => {
    try {
        const conn = await getConnection();
        // 先获取前1000行来估算文件信息
        const sampleResult = await conn.runAndReadAll(`SELECT COUNT(*) as sample_count FROM (SELECT * FROM read_csv('${filePath}') LIMIT 1000)`);
        const sampleRows = sampleResult.getRows();
        const sampleCount = (sampleRows[0] as any)?.sample_count || 0;
        
        // 如果样本不足1000行，说明文件较小
        if (sampleCount < 1000) {
            const totalResult = await conn.runAndReadAll(`SELECT COUNT(*) as total_count FROM read_csv('${filePath}')`);
            const totalRows = totalResult.getRows();
            return {
                estimatedRows: (totalRows[0] as any)?.total_count || 0,
                isSmallFile: true
            };
        }
        
        // 对于大文件，我们不做完整计数以避免性能问题
        return {
            estimatedRows: -1, // -1 表示未知（大文件）
            isSmallFile: false
        };
    } catch (error) {
        console.error('Error getting CSV info:', error);
        return {
            estimatedRows: -1,
            isSmallFile: false
        };
    }
}

// 分页查询（支持缓存优化）
export const executePagedQuery = async (tableName: string, offset: number, limit: number) => {
    console.log(`Executing paged query: ${tableName}, offset: ${offset}, limit: ${limit}`);
    const conn = await getConnection();
    const sql = `SELECT * FROM ${tableName} ORDER BY duck_index LIMIT ${limit} OFFSET ${offset}`;
    const result = await conn.runAndReadAll(sql);
    return result;
};

export const executeQuery = async (query: string) => {
    console.log('Executing query:', query);
    const conn = await getConnection();
    const result = await conn.runAndReadAll(query);
    return result;
};