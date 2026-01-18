import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function migrate() {
    const client = await pool.connect();
    try {
        // Ensure migrations table exists
        await client.query(`
            CREATE TABLE IF NOT EXISTS _migrations (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL UNIQUE,
                executed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
        `);

        // Get executed migrations
        const result = await client.query('SELECT name FROM _migrations');
        const executedMigrations = new Set(result.rows.map(row => row.name));

        // Read migration files
        const migrationsDir = path.join(__dirname, '../persistence/migrations');
        const files = fs.readdirSync(migrationsDir)
            .filter(file => file.endsWith('.sql'))
            .sort();

        // Run new migrations
        for (const file of files) {
            if (!executedMigrations.has(file)) {
                console.log(`Running migration: ${file}`);
                const filePath = path.join(migrationsDir, file);
                const sql = fs.readFileSync(filePath, 'utf-8');

                try {
                    await client.query('BEGIN');
                    await client.query(sql);
                    await client.query('INSERT INTO _migrations (name) VALUES ($1)', [file]);
                    await client.query('COMMIT');
                    console.log(`Migration ${file} executed successfully.`);
                } catch (error) {
                    await client.query('ROLLBACK');
                    console.error(`Error running migration ${file}:`, error);
                    process.exit(1);
                }
            }
        }
        console.log('All migrations checked.');
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    } finally {
        client.release();
        await pool.end();
    }
}

migrate();
