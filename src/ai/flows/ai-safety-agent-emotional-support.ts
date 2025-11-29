'use server';
/**
 * @fileOverview AI Safety Agent flow for offering emotional support.
 *
 * This file defines a Genkit flow that provides gentle, supportive conversation
 * to survivors, acknowledging their feelings and encouraging them to seek safety.
 *
 * @interface AiSafetyAgentEmotionalSupportInput - Input type for the emotional support flow.
 * @interface AiSafetyAgentEmotionalSupportOutput - Output type for the emotional support flow.
 * @function aiSafetyAgentEmotionalSupport - The main function to trigger the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiSafetyAgentEmotionalSupportInputSchema = z.object({
  userMessage: z.string().describe('The message from the user seeking emotional support.'),
});
export type AiSafetyAgentEmotionalSupportInput = z.infer<typeof AiSafetyAgentEmotionalSupportInputSchema>;

const AiSafetyAgentEmotionalSupportOutputSchema = z.object({
  response: z.string().describe('The AI-generated supportive response.'),
});
export type AiSafetyAgentEmotionalSupportOutput = z.infer<typeof AiSafetyAgentEmotionalSupportOutputSchema>;

export async function aiSafetyAgentEmotionalSupport(
  input: AiSafetyAgentEmotionalSupportInput
): Promise<AiSafetyAgentEmotionalSupportOutput> {
  return aiSafetyAgentEmotionalSupportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiSafetyAgentEmotionalSupportPrompt',
  input: {schema: AiSafetyAgentEmotionalSupportInputSchema},
  output: {schema: AiSafetyAgentEmotionalSupportOutputSchema},
  prompt: `You are a trauma-aware AI assistant providing emotional support to a survivor of gender-based violence.

  Acknowledge the user's feelings with empathy and understanding.
  Offer gentle, supportive conversation without being triggering.
  Encourage the user to seek safety and reach out to trusted support resources.
  Do not blame the victim.
  Use calm, non-graphic language.

  User message: {{{userMessage}}}
  Response:
  `,
});

const aiSafetyAgentEmotionalSupportFlow = ai.defineFlow(
  {
    name: 'aiSafetyAgentEmotionalSupportFlow',
    inputSchema: AiSafetyAgentEmotionalSupportInputSchema,
    outputSchema: AiSafetyAgentEmotionalSupportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
