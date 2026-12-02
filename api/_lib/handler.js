import { getUser } from './db.js';

export function createHandler(methods) {
    return async (request, response) => {
        const action = methods[request.method];

        if (!action) {
            response.setHeader('Allow', Object.keys(methods).join(', '));
            return response.status(405).json({ error: 'Method not allowed' });
        }

        try {
            await action(request, response, await getUser());
        } catch (error) {
            console.error('Request failed:', error);
            response.status(500).json({ error: 'Request failed' });
        }
    };
}
