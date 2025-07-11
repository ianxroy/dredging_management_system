'use server';

/**
 * @fileOverview AI-powered description generator for carousel slides.
 *
 * - generateDescription - A function that creates a compelling description based on a slide's title and media type.
 * - GenerateDescriptionInput - The input type for the generateDescription function.
 * - GenerateDescriptionOutput - The return type for the generateDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDescriptionInputSchema = z.object({
  title: z
    .string()
    .describe('The title of the carousel slide.'),
  mediaType: z
    .enum(['image', 'video'])
    .describe('The type of media on the slide (image or video).'),
});
export type GenerateDescriptionInput = z.infer<typeof GenerateDescriptionInputSchema>;

const GenerateDescriptionOutputSchema = z.object({
  description: z.string().describe('The generated, compelling description for the slide.'),
});
export type GenerateDescriptionOutput = z.infer<typeof GenerateDescriptionOutputSchema>;

export async function generateDescription(input: GenerateDescriptionInput): Promise<GenerateDescriptionOutput> {
  return generateDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDescriptionPrompt',
  input: {schema: GenerateDescriptionInputSchema},
  output: {schema: GenerateDescriptionOutputSchema},
  prompt: `You are an expert copywriter for a government public works department. Your task is to write a short, compelling description for a homepage carousel slide.

  The slide has the following title: "{{title}}"
  The media type is: {{mediaType}}

  Based on the title, generate a description that is professional, informative, and engaging for the public. The description should highlight the importance or impact of the project or activity mentioned in the title. Keep it concise (around 1-2 sentences).

  Generate only the description text.`,
});

const generateDescriptionFlow = ai.defineFlow(
  {
    name: 'generateDescriptionFlow',
    inputSchema: GenerateDescriptionInputSchema,
    outputSchema: GenerateDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
