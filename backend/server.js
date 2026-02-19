const express = require('express');
const Redis = require('ioredis');
const { Pool } = require('pg');

const app = express();
app.use(express.json());

// Redis client
const redis = new Redis({
    host: process.env.REDIS_HOST || 'redis-service',
    port: process.env.REDIS_PORT || 6379
});

// PostgreSQL client
const pool = new Pool({
    host: process.env.POSTGRES_HOST || 'postgres-service',
    user: process.env.POSTGRES_USER || 'postgres',
    password: process.env.POSTGRES_PASSWORD || 'password123',
    database: process.env.POSTGRES_DB || 'voting',
    port: 5432
});

// Initialize database
async function initDB() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS votes (
            id SERIAL PRIMARY KEY,
            option VARCHAR(50) NOT NULL,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
}

// Routes
app.get('/votes', async (req, res) => {
    try {
        // Try cache first
        const cached = await redis.get('votes');
        if (cached) {
            return res.json(JSON.parse(cached));
        }
        
        const result = await pool.query(
            'SELECT option, COUNT(*) as count FROM votes GROUP BY option'
        );
        
        const votes = result.rows.reduce((acc, row) => {
            acc[row.option] = parseInt(row.count);
            return acc;
        }, {});
        
        // Cache for 10 seconds
        await redis.setex('votes', 10, JSON.stringify(votes));
        
        res.json(votes);
    } catch (error) {
        console.error('Error fetching votes:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

app.post('/vote/:option', async (req, res) => {
    try {
        await pool.query('INSERT INTO votes(option) VALUES($1)', [req.params.option]);
        // Invalidate cache
        await redis.del('votes');
        res.json({ success: true });
    } catch (error) {
        console.error('Error inserting vote:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

app.get('/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Initialize and start
initDB().then(() => {
    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
        console.log(`Backend running on port ${PORT}`);
    });
});
