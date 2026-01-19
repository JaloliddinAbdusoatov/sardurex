'use server';

/**
 * @fileOverview This file defines an AI assistant flow that answers user questions based on the content of books and articles.
 *
 * - aiAssistantForContent - A function that takes a question and content as input and returns an answer.
 * - AiAssistantForContentInput - The input type for the aiAssistantForContent function.
 * - AiAssistantForContentOutput - The return type for the aiAssistantForContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiAssistantForContentInputSchema = z.object({
  question: z.string().describe('The question to be answered by the AI assistant.'),
  content: z.string().describe('The content of the books and articles to be used as context.'),
});
export type AiAssistantForContentInput = z.infer<
  typeof AiAssistantForContentInputSchema
>;

const AiAssistantForContentOutputSchema = z.object({
  answer: z.string().describe('The answer to the question based on the provided content.'),
});
export type AiAssistantForContentOutput = z.infer<
  typeof AiAssistantForContentOutputSchema
>;

export async function aiAssistantForContent(
  input: AiAssistantForContentInput
): Promise<AiAssistantForContentOutput> {
  return aiAssistantForContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiAssistantForContentPrompt',
  input: {schema: AiAssistantForContentInputSchema},
  output: {schema: AiAssistantForContentOutputSchema},
  prompt: `You are a helpful AI assistant that answers questions based on the provided content.\n\nContent: {{{content}}}\n\nQuestion: {{{question}}}\n\nAnswer:`, // keep
});

const aiAssistantForContentFlow = ai.defineFlow(
  {
    name: 'aiAssistantForContentFlow',
    inputSchema: AiAssistantForContentInputSchema,
    outputSchema: AiAssistantForContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
