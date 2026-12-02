# AI Chat with PostgreSQL history

React AI chat that stores users, conversations and messages in PostgreSQL through serverless functions (`api/`).

## Running locally

```bash
docker compose up -d
cp .env.example .env.local
pnpm install
pnpm api
pnpm dev
```

With an empty `GROQ_API_KEY` the app answers with the demo response. The key stays on the server.

## Vercel and Neon

The `api/` folder works as Vercel Serverless Functions. Run `schema.sql` in the Neon SQL Editor and set
`DATABASE_URL` (and `GROQ_API_KEY`) in the Vercel environment variables.

## Endpoints

| Method | URL | Description |
|---|---|---|
| GET | `/api/user` | creates and returns the demo user |
| GET | `/api/conversations` | conversations of the user, latest first |
| POST | `/api/conversations` | new conversation |
| DELETE | `/api/conversations?id=` | deletes a conversation with its messages |
| GET | `/api/messages?conversationId=` | messages in chronological order |
| POST | `/api/messages` | `{ conversationId, content }`, saves the question and the answer |

There is no authentication, every visitor is the same demo user.
