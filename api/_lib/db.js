import pg from 'pg';

let pool;

export function query(text, params) {
    pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL });
    return pool.query(text, params);
}

export async function getUser() {
    const { rows } = await query(
        `INSERT INTO users (display_name, email) VALUES ($1, $2)
         ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email
         RETURNING id, display_name, email`,
        ['Demo User', 'demo@example.com']
    );

    return rows[0];
}

export async function getConversation(id, userId) {
    if (!/^\d+$/.test(id)) return undefined;

    const { rows } = await query(
        'SELECT id, title, model FROM conversations WHERE id = $1 AND user_id = $2',
        [id, userId]
    );

    return rows[0];
}
