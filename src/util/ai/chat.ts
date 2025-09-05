import OpenAI from 'openai';

const client = new OpenAI({
    baseURL: process.env.OPENAI_API_BASE_URL || 'https://api.openai.com/v1',
    apiKey: process.env.OPENAI_API_KEY,
});

export const chat = async (model: string, system?: string, user?: string) => {
    const history = [];
    if (system) {
        history.push({ role: 'system', content: system });
    }
    if (user) {
        history.push({ role: 'user', content: user });
    }
    const response = await client.chat.completions.create({
        model,
        messages: history as Array<{ role: 'system' | 'user'; content: string }>,
    });
    return response.choices[0].message.content || '';
}
