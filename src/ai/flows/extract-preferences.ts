'use server';

/**
 * @fileOverview Extracts and categorizes content preferences from a block of text.
 *
 * - extractPreferences - A function that breaks down a paragraph into structured preferences.
 * - ExtractPreferencesOutput - The return type for the extractPreferences function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractedPreferenceSchema = z.object({
    type: z.string().describe("The category of the preference (e.g., Tone, Style, Brand, Structure, Audience)."),
    value: z.string().describe("The specific preference detail or instruction.")
});

const ExtractPreferencesOutputSchema = z.object({
  preferences: z.array(ExtractedPreferenceSchema).describe('An array of extracted preference objects.'),
});
export type ExtractPreferencesOutput = z.infer<typeof ExtractPreferencesOutputSchema>;

export async function extractPreferences(paragraph: string): Promise<ExtractPreferencesOutput> {
  return extractPreferencesFlow(paragraph);
}

const extractPreferencesPrompt = ai.definePrompt({
  name: 'extractPreferencesPrompt',
  input: {schema: z.string()},
  output: {schema: ExtractPreferencesOutputSchema},
  model: 'googleai/gemini-1.5-pro-preview',
  prompt: `You are an expert in content marketing strategy. Your task is to analyze the following text and extract a structured list of content preferences.

For each distinct preference you identify, classify it into one of the following categories:
- **Tone**: The desired voice and attitude (e.g., professional, witty, empathetic).
- **Style**: The writing approach (e.g., data-driven, narrative, journalistic).
- **Structure**: The format and organization of the content (e.g., listicles, case studies, tutorials).
- **Brand**: Specific branding guidelines, product names, or company mentions.
- **Audience**: Details about the target reader.
- **Other**: Any preference that doesn't fit the above categories.

Analyze the following user-provided paragraph:
"{{{input}}}"

Extract all discernible preferences and format them as an array of objects.`,
});

const extractPreferencesFlow = ai.defineFlow(
  {
    name: 'extractPreferencesFlow',
    inputSchema: z.string(),
    outputSchema: ExtractPreferencesOutputSchema,
  },
  async (paragraph) => {
    const {output} = await extractPreferencesPrompt(paragraph);
    return output!;
  }
);
