import { getAnswer } from './_lib/ai.js';
import { getConversation, query } from './_lib/db.js';
import { createHandler } from './_lib/handler.js';

async function getMessages(conversationId) {
    const { rows } = await query(
        'SELECT role, content FROM messages WHERE conversation_id = $1 ORDER BY created_at, id',
        [conversationId]
    );

    return rows;
}

function saveMessage(conversationId, role, content) {
    return query(
        'INSERT INTO messages (conversation_id, role, content) VALUES ($1, $2, $3)',
        [conversationId, role, content]
    );
}

export default createHandler({
    GET: async (request, response, user) => {
        const conversation = await getConversation(request.query.conversationId, user.id);

        if (!conversation) {
            return response.status(404).json({ error: 'Conversation not found' });
        }

        response.status(200).json(await getMessages(conversation.id));
    },

    POST: async (request, response, user) => {
        const content = typeof request.body?.content === 'string' ? request.body.content.trim() : '';
        const conversation = await getConversation(request.body?.conversationId, user.id);

        if (!content) {
            return response.status(400).json({ error: 'The message is empty' });
        }

        if (!conversation) {
            return response.status(404).json({ error: 'Conversation not found' });
        }

        await saveMessage(conversation.id, 'user', content);

        const history = await getMessages(conversation.id);
        const title = history.length === 1 ? content.slice(0, 60) : conversation.title;
        await query(
            'UPDATE conversations SET title = $1, updated_at = NOW() WHERE id = $2',
            [title, conversation.id]
        );

        const answer = await getAnswer(conversation.model, history);
        await saveMessage(conversation.id, 'assistant', answer);

        response.status(201).json({ role: 'assistant', content: answer });
    },
});
