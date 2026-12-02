import dotenv from 'dotenv';
import express from 'express';
import user from './api/user.js';
import conversations from './api/conversations.js';
import messages from './api/messages.js';

dotenv.config({ path: '.env.local' });

const PORT = process.env.API_PORT || 3000;

const app = express();
app.use(express.json());
app.all('/api/user', user);
app.all('/api/conversations', conversations);
app.all('/api/messages', messages);

app.listen(PORT, () => {
    console.log(`API is running on port ${PORT}`);
});
