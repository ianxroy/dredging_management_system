'use server';

/**
 * @fileOverview AI-powered remark suggestion tool for facilitators.
 *
 * - suggestRemark - A function that suggests remark categories and sub-categories based on daily progress notes.
 * - SuggestRemarkInput - The input type for the suggestRemark function.
 * - SuggestRemarkOutput - The return type for the suggestRemark function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRemarkInputSchema = z.object({
  dailyProgressNotes: z
    .string()
    .describe('The daily progress notes entered by the facilitator.'),
});
export type SuggestRemarkInput = z.infer<typeof SuggestRemarkInputSchema>;

const SuggestRemarkOutputSchema = z.object({
  category: z
    .enum(['Planning / Prep', 'Operational'])
    .describe('The suggested main category for the remark.'),
  subCategory: z.string().describe('The suggested sub-category for the remark.'),
});
export type SuggestRemarkOutput = z.infer<typeof SuggestRemarkOutputSchema>;

export async function suggestRemark(input: SuggestRemarkInput): Promise<SuggestRemarkOutput> {
  return suggestRemarkFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRemarkPrompt',
  input: {schema: SuggestRemarkInputSchema},
  output: {schema: SuggestRemarkOutputSchema},
  prompt: `You are an AI assistant that suggests the most appropriate remark category and sub-category for a dredging project based on the facilitator's daily progress notes.

  The main categories are:
  - Planning / Prep
  - Operational

  The sub-categories for Planning / Prep are:
  - On-going Implementation ECC/CNC (Environmental Compliance Certificate/Certificate of Non-Coverage)
  - For Application
  - Pending Approval
  - For Funding
  - Funding Released
  - Pending DEDP (Detailed Engineering Design Plan)

  The sub-categories for Operational are:
  - Pending Mobilization
  - Pending Operation
  - Ongoing Operation
  - Rejected
  - Cancelled
  - Idle
  - Completed

  Analyze the following daily progress notes and suggest the most appropriate category and sub-category.

  Daily Progress Notes: {{{dailyProgressNotes}}}

  Ensure that the category and subCategory fields in the output JSON accurately reflect the suggested category and sub-category based on the provided notes.`,
});

const suggestRemarkFlow = ai.defineFlow(
  {
    name: 'suggestRemarkFlow',
    inputSchema: SuggestRemarkInputSchema,
    outputSchema: SuggestRemarkOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
