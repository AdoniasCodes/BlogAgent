'use server';

/**
 * @fileOverview Generates blog content using an LLM based on project-specific preferences and keywords.
 *
 * - generateBlogContent - A function that generates blog content and classifies its funnel stage.
 * - GenerateBlogContentInput - The input type for the generateBlogContent function.
 * - GenerateBlogContentOutput - The return type for the generateBlogContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBlogContentInputSchema = z.object({
  topic: z.string().describe('The topic for the blog post.'),
  preferences: z.string().describe('A list of content preferences (style, tone, structure, etc.).'),
  keywords: z.string().describe('A comma-separated list of SEO keywords.'),
});
export type GenerateBlogContentInput = z.infer<typeof GenerateBlogContentInputSchema>;

const GenerateBlogContentOutputSchema = z.object({
  funnel_stage: z.enum(['TOFU', 'MOFU', 'BOFU']).describe('The funnel stage of the generated content.'),
  content_md: z.string().describe('The generated blog content in Markdown format.'),
});
export type GenerateBlogContentOutput = z.infer<typeof GenerateBlogContentOutputSchema>;

export async function generateBlogContent(input: GenerateBlogContentInput): Promise<GenerateBlogContentOutput> {
  return generateBlogContentFlow(input);
}

const generateBlogContentPrompt = ai.definePrompt({
  name: 'generateBlogContentPrompt',
  input: {schema: GenerateBlogContentInputSchema},
  output: {schema: GenerateBlogContentOutputSchema},
  prompt: `SYSTEM INSTRUCTION: You are a professional, specialized content marketer. Your task is to write a high-quality blog post in Markdown format. Critically, you MUST also classify the resulting content\'s strategic purpose as either TOFU (Top of Funnel - Awareness), MOFU (Middle of Funnel - Consideration), or BOFU (Bottom of Funnel - Decision).

USER QUERY: Generate a detailed, engaging blog post (minimum 800 words) on the topic: **{{{topic}}}**.

ADHERENCE RULES:
1. **Keywords to Integrate:** {{{keywords}}}
2. **Content Preferences:** {{{preferences}}}

OUTPUT FORMAT (MANDATORY): Begin your response with a JSON object containing the classification, followed immediately by the blog content in pure Markdown.`,
});

const generateBlogContentFlow = ai.defineFlow(
  {
    name: 'generateBlogContentFlow',
    inputSchema: GenerateBlogContentInputSchema,
    outputSchema: GenerateBlogContentOutputSchema,
  },
  async input => {
    const {output} = await generateBlogContentPrompt(input);
    return output!;
  }
);
