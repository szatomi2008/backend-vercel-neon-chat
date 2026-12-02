import { getConversation, query } from './_lib/db.js';
import { createHandler } from './_lib/handler.js';

export default createHandler({
    GET: async (request, response, user) => {
        const { rows } = await query(
            'SELECT id, title, model FROM conversations WHERE user_id = $1 ORDER BY updated_at DESC',
            [user.id]
        );

        response.status(200).json(rows);
    },

    POST: async (request, response, user) => {
        const { rows } = await query(
            'INSERT INTO conversations (user_id, title, model) VALUES ($1, $2, $3) RETURNING id, title, model',
            [user.id, 'New conversation', 'llama-3.1-8b-instant']
        );

        response.status(201).json(rows[0]);
    },

    DELETE: async (request, response, user) => {
        const conversation = await getConversation(request.query.id, user.id);

        if (!conversation) {
            return response.status(404).json({ error: 'Conversation not found' });
        }

        await query('DELETE FROM conversations WHERE id = $1', [conversation.id]);
        response.status(204).end();
    },
});
