'use server';

/**
 * @fileOverview Implements the AIRiskAssessment flow for the HerShieldHub platform.
 * This flow provides risk assessment to help users identify escalating patterns of violence without judgment.
 *
 * @exports aiRiskAssessment - The function to trigger the AI risk assessment flow.
 * @exports AIRiskAssessmentInput - The input type for the aiRiskAssessment function.
 * @exports AIRiskAssessmentOutput - The output type for the aiRiskAssessment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIRiskAssessmentInputSchema = z.object({
  userMessage: z
    .string()
    .describe(
      'The user message describing the incidents and concerns about escalating violence.'
    ),
});
export type AIRiskAssessmentInput = z.infer<typeof AIRiskAssessmentInputSchema>;

const AIRiskAssessmentOutputSchema = z.object({
  riskAssessment: z
    .string()
    .describe(
      'An assessment of the risk level based on the user message, identifying potential patterns and providing guidance without judgment.'
    ),
});
export type AIRiskAssessmentOutput = z.infer<typeof AIRiskAssessmentOutputSchema>;

export async function aiRiskAssessment(
  input: AIRiskAssessmentInput
): Promise<AIRiskAssessmentOutput> {
  return aiRiskAssessmentFlow(input);
}

const riskAssessmentPrompt = ai.definePrompt({
  name: 'riskAssessmentPrompt',
  input: {schema: AIRiskAssessmentInputSchema},
  output: {schema: AIRiskAssessmentOutputSchema},
  prompt: `You are a trauma-aware AI assistant designed to help users assess their risk level regarding gender-based violence.  Analyze the following message from the user and provide a risk assessment.  Identify potential patterns of escalating violence without judgment.  Use calm, non-triggering language, and always encourage reaching out to trusted support.

User Message: {{{userMessage}}}`,
});

const aiRiskAssessmentFlow = ai.defineFlow(
  {
    name: 'aiRiskAssessmentFlow',
    inputSchema: AIRiskAssessmentInputSchema,
    outputSchema: AIRiskAssessmentOutputSchema,
  },
  async input => {
    const {output} = await riskAssessmentPrompt(input);
    return output!;
  }
);
