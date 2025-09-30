'use server';

/**
 * @fileOverview A flow for suggesting blog topics based on project keywords, niche, custom instructions, and example topics.
 *
 * - suggestBlogTopics - A function that suggests blog topics.
 * - SuggestBlogTopicsInput - The input type for the suggestBlogTopics function.
 * - SuggestBlogTopicsOutput - The return type for the suggestBlogTopics function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestBlogTopicsInputSchema = z.object({
  keywords: z.string().describe('Comma-separated list of keywords for the project.'),
  projectName: z.string().describe('The name of the project.'),
  customInstructions: z.string().optional().describe('Custom instructions from the user.'),
  exampleTopics: z.string().optional().describe('A list of example blog topics to guide the AI.'),
});
export type SuggestBlogTopicsInput = z.infer<typeof SuggestBlogTopicsInputSchema>;

const SuggestBlogTopicsOutputSchema = z.object({
  topics: z.array(z.string()).describe('List of suggested blog topics.'),
});
export type SuggestBlogTopicsOutput = z.infer<typeof SuggestBlogTopicsOutputSchema>;

export async function suggestBlogTopics(input: SuggestBlogTopicsInput): Promise<SuggestBlogTopicsOutput> {
  return suggestBlogTopicsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestBlogTopicsPrompt',
  input: {schema: SuggestBlogTopicsInputSchema},
  output: {schema: SuggestBlogTopicsOutputSchema},
  prompt: `You are a content marketing expert. Your task is to suggest 5-10 relevant and current blog topics.

Analyze the following information to generate your suggestions:
1.  **Project Name:** {{{projectName}}}
2.  **Keywords:** {{{keywords}}}

{{#if exampleTopics}}
3.  **Example Topics for Style Reference:**
{{{exampleTopics}}}
{{/if}}

{{#if customInstructions}}
4.  **Specific User Instructions:**
{{{customInstructions}}}
{{/if}}

Based on all the provided information, generate a list of engaging blog topics suitable for attracting the target audience. Ensure your suggestions align with the style and themes of the example topics if they were provided.`,
});

const suggestBlogTopicsFlow = ai.defineFlow(
  {
    name: 'suggestBlogTopicsFlow',
    inputSchema: SuggestBlogTopicsInputSchema,
    outputSchema: SuggestBlogTopicsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
