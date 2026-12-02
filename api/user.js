import { createHandler } from './_lib/handler.js';

export default createHandler({
    GET: (request, response, user) => response.status(200).json(user),
});
