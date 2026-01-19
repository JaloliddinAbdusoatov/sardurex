'use server';

/**
 * @fileOverview This file defines an AI-powered Q&A flow that allows premium subscribers to ask questions about the content in books and articles.
 *
 * - aiPoweredQA - A function that takes a question and content as input and returns an answer.
 * - AiPoweredQAInput - The input type for the aiPoweredQA function.
 * - AiPoweredQAOutput - The return type for the aiPoweredQA function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiPoweredQAInputSchema = z.object({
  question: z.string().describe('The question to be answered by the AI assistant.'),
  content: z.string().describe('The content of the books and articles to be used as context.'),
});
export type AiPoweredQAInput = z.infer<typeof AiPoweredQAInputSchema>;

const AiPoweredQAOutputSchema = z.object({
  answer: z.string().describe('The answer to the question based on the provided content.'),
});
export type AiPoweredQAOutput = z.infer<typeof AiPoweredQAOutputSchema>;

export async function aiPoweredQA(input: AiPoweredQAInput): Promise<AiPoweredQAOutput> {
  return aiPoweredQAFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiPoweredQAPrompt',
  input: {schema: AiPoweredQAInputSchema},
  output: {schema: AiPoweredQAOutputSchema},
  prompt: `You are a helpful AI assistant that answers questions based on the provided content.  Provide detailed answers that are helpful and insightful.\n\nContent: {{{content}}}\n\nQuestion: {{{question}}}\n\nAnswer:`,
});

const aiPoweredQAFlow = ai.defineFlow(
  {
    name: 'aiPoweredQAFlow',
    inputSchema: AiPoweredQAInputSchema,
    outputSchema: AiPoweredQAOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
