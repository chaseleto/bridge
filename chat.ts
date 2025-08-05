import { createTextStreamResponse } from 'ai';
import { ChatOpenAI } from '@langchain/openai';

function convertLangChainStreamToWebStream(langChainStream: any): ReadableStream<string> {
  return new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of langChainStream) {
          const text = chunk.content || '';
          controller.enqueue(text);
        }
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    }
  });
}

export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  const { message } = await req.json();

  const llm = new ChatOpenAI({
    streaming: true,
    temperature: 0.7,
    openAIApiKey: process.env.OPENAI_API_KEY,
  });

  const stream = await llm.stream([
    { role: 'user', content: message || 'test' }
  ]);

  const webStream = convertLangChainStreamToWebStream(stream);
  return createTextStreamResponse({ textStream: webStream });
}
