function getDemoAnswer(question) {
    return `You asked: **${question}**

This is a demo response. Later, this message will come from the Groq API through your serverless backend.

### What we will implement

- Store conversations in PostgreSQL
- Retrieve previous messages
- Send context to the AI model
- Save the AI response

\`\`\`javascript
// Future API call
fetch('/api/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    question: question,
  }),
});
\`\`\`

Your AI chat application is taking shape! 🚀`;
}

export async function getAnswer(model, messages) {
    if (!process.env.GROQ_API_KEY) {
        return getDemoAnswer(messages.at(-1).content);
    }

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({ model, messages }),
    });
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error?.message ?? 'No answer received.');
    }

    return data.choices[0].message.content;
}
