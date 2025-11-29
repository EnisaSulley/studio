'use server';

/**
 * @fileOverview This file defines the AI-powered reporting assistance flow for HerShieldHub.
 *
 * The flow takes user input describing an incident and generates a draft report suitable for submission
 * to police, HR, or other reporting channels. It prioritizes clarity, conciseness, and trauma-aware language.
 *
 * @exported
 * - `generateReport`:  The main function to generate a report from user input.
 * - `ReportingAssistanceInput`: The TypeScript interface for the input to the `generateReport` function.
 * - `ReportingAssistanceOutput`: The TypeScript interface for the output of the `generateReport` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReportingAssistanceInputSchema = z.object({
  incidentDescription: z
    .string()
    .describe('Detailed description of the incident to be reported.'),
  reportType: z
    .string()
    .describe(
      'The type of report to generate (e.g., police report, HR complaint, school report).'
    ),
  desiredTone: z
    .string()
    .optional()
    .describe(
      'Optional: Desired tone of the report (e.g., formal, informal, neutral).'
    ),
});
export type ReportingAssistanceInput = z.infer<typeof ReportingAssistanceInputSchema>;

const ReportingAssistanceOutputSchema = z.object({
  reportDraft: z
    .string()
    .describe('A draft of the report, ready for the user to review and submit.'),
});
export type ReportingAssistanceOutput = z.infer<typeof ReportingAssistanceOutputSchema>;

/**
 * Generates a report draft based on the provided incident description and report type.
 * @param input - The input data for report generation.
 * @returns A promise that resolves to the generated report draft.
 */
export async function generateReport(input: ReportingAssistanceInput): Promise<ReportingAssistanceOutput> {
  return reportingAssistanceFlow(input);
}

const reportingAssistancePrompt = ai.definePrompt({
  name: 'reportingAssistancePrompt',
  input: {schema: ReportingAssistanceInputSchema},
  output: {schema: ReportingAssistanceOutputSchema},
  prompt: `You are an AI assistant specializing in generating reports for survivors of gender-based violence. You will assist the user in writing a clear and concise report based on their description of an incident.

  The report should be suitable for submission to the specified reporting channel (e.g., police, HR, school).
  Pay close attention to detail and use language appropriate for the report type and desired tone.

  Incident Description: {{{incidentDescription}}}
  Report Type: {{{reportType}}}
  Desired Tone: {{{desiredTone}}}

  Based on the above information, please generate a draft report.
  `,
});

const reportingAssistanceFlow = ai.defineFlow(
  {
    name: 'reportingAssistanceFlow',
    inputSchema: ReportingAssistanceInputSchema,
    outputSchema: ReportingAssistanceOutputSchema,
  },
  async input => {
    const {output} = await reportingAssistancePrompt(input);
    return output!;
  }
);
