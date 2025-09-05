import duckdb from '@duckdb/node-api';

const instance = await duckdb.DuckDBInstance.create(':memory:');

export const getConnection = async () => {
    return instance.connect();
};

export const loadCSV = async (filePath: string, tableName: string) => {
    const conn = await getConnection();
    await conn.run(`CREATE VIEW ${tableName} AS SELECT * FROM read_csv_auto('${filePath}')`);
    return conn;
}

export const autoLoadCSVIntoView = async (filePath: string, tableName: string) => {
    // CREATE VIEW test1
// AS
// SELECT * FROM read_csv('~/Downloads/testdata.csv', header=True, sep=',', nullstr='', escape='"');
    const conn = await getConnection();
    const sql = `CREATE VIEW ${tableName} AS SELECT * FROM read_csv('${filePath}', header=True, sep=',', nullstr='', escape='"')`;
    console.log('Executing SQL:', sql);
    await conn.run(sql);
    return conn;
}

export const executeQuery = async (query: string) => {
    console.log('Executing query:', query);
    const conn = await getConnection();
    const result = await conn.runAndReadAll(query);
    return result;
};

await autoLoadCSVIntoView('~/Downloads/testdata.csv', 'test1');

// setTimeout(async () => {
//     await autoLoadCSVIntoView('~/Downloads/testdata.csv', 'test1');
//     let reader = await executeQuery('SELECT * FROM test1 LIMIT 10');
//     let rows = reader.getRows();
//     console.log(rows);
//     reader = await executeQuery('SELECT * FROM test1 LIMIT 10');
//     rows = reader.getRows();
//     console.log(rows);
//     reader = await executeQuery('SELECT * FROM test1 LIMIT 10');
//     rows = reader.getRows();
//     console.log(rows);
//     reader = await executeQuery('SELECT * FROM test1 LIMIT 10');
//     rows = reader.getRows();
//     console.log(rows);
// }, 1000);