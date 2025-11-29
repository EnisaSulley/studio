// use server'

/**
 * @fileOverview AI Safety Agent flow to provide immediate safety guidance.
 *
 * - aiSafetyAgentGuidance - A function that provides immediate safety steps based on the user's situation.
 * - AISafetyAgentGuidanceInput - The input type for the aiSafetyAgentGuidance function.
 * - AISafetyAgentGuidanceOutput - The return type for the aiSafetyAgentGuidance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AISafetyAgentGuidanceInputSchema = z.object({
  userMessage: z
    .string()
    .describe("The survivor's message describing their current situation."),
});
export type AISafetyAgentGuidanceInput = z.infer<typeof AISafetyAgentGuidanceInputSchema>;

const AISafetyAgentGuidanceOutputSchema = z.object({
  safetySteps: z
    .string()
    .describe("A list of immediate safety steps based on the user's situation."),
});
export type AISafetyAgentGuidanceOutput = z.infer<typeof AISafetyAgentGuidanceOutputSchema>;

export async function aiSafetyAgentGuidance(input: AISafetyAgentGuidanceInput): Promise<AISafetyAgentGuidanceOutput> {
  return aiSafetyAgentGuidanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiSafetyAgentGuidancePrompt',
  input: {schema: AISafetyAgentGuidanceInputSchema},
  output: {schema: AISafetyAgentGuidanceOutputSchema},
  prompt: `You are a trauma-aware AI Safety Agent. Your role is to provide immediate safety steps to a survivor based on their current situation. Use calm, non-triggering language, and always encourage reaching out to trusted support.

Survivor's situation: {{{userMessage}}}

Provide a list of immediate safety steps:
`,
});

const aiSafetyAgentGuidanceFlow = ai.defineFlow(
  {
    name: 'aiSafetyAgentGuidanceFlow',
    inputSchema: AISafetyAgentGuidanceInputSchema,
    outputSchema: AISafetyAgentGuidanceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
