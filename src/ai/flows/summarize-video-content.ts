'use server';

/**
 * @fileOverview Summarizes video content to provide users with a quick understanding of the video's main points.
 *
 * - summarizeVideoContent - A function that takes a video URL and returns a summarized version of the video content.
 * - SummarizeVideoContentInput - The input type for the summarizeVideoContent function.
 * - SummarizeVideoContentOutput - The return type for the summarizeVideoContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeVideoContentInputSchema = z.object({
  videoUrl: z.string().describe('The URL of the video to be summarized.'),
});
export type SummarizeVideoContentInput = z.infer<typeof SummarizeVideoContentInputSchema>;

const SummarizeVideoContentOutputSchema = z.object({
  summary: z.string().describe('A summarized version of the video content.'),
});
export type SummarizeVideoContentOutput = z.infer<typeof SummarizeVideoContentOutputSchema>;

export async function summarizeVideoContent(input: SummarizeVideoContentInput): Promise<SummarizeVideoContentOutput> {
  return summarizeVideoContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeVideoContentPrompt',
  input: {schema: SummarizeVideoContentInputSchema},
  output: {schema: SummarizeVideoContentOutputSchema},
  prompt: `You are an expert video summarizer. Please provide a concise summary of the video content from the following URL: {{{videoUrl}}}. The summary should capture the main points and key topics discussed in the video, enabling users to quickly understand the video's content and relevance.`, // Ensure backticks are used for template literal
});

const summarizeVideoContentFlow = ai.defineFlow({
    name: 'summarizeVideoContentFlow',
    inputSchema: SummarizeVideoContentInputSchema,
    outputSchema: SummarizeVideoContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
