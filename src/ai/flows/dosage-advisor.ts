// src/ai/flows/dosage-advisor.ts
'use server';
/**
 * @fileOverview AI-powered dosage advisor flow.
 *
 * This file defines a Genkit flow that suggests optimal dosage timings for medications
 * based on pharmacological data. It includes a disclaimer that the suggestions
 * are for informational purposes only and a doctor should always be consulted.
 *
 * @exports {
 *   DosageAdvisorInput: The input type for the dosage advisor flow.
 *   DosageAdvisorOutput: The output type for the dosage advisor flow.
 *   adviseDosage: The main function to call the dosage advisor flow.
 * }
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DosageAdvisorInputSchema = z.object({
  medicationName: z.string().describe('The name of the medication.'),
  dosage: z.string().describe('The dosage of the medication (e.g., 100mg).'),
  frequency: z.string().describe('The frequency of the medication (e.g., once a day, twice a day).'),
  userLifestyle: z.string().optional().describe('Description of users typical daily activities and sleep schedule.'),
});

export type DosageAdvisorInput = z.infer<typeof DosageAdvisorInputSchema>;

const DosageAdvisorOutputSchema = z.object({
  suggestedTimings: z.string().describe('Suggested times to take the medication throughout the day.'),
  disclaimer: z
    .string()
    .describe(
      'A disclaimer stating that the suggestions are for informational purposes only and a doctor should always be consulted.'
    ),
});

export type DosageAdvisorOutput = z.infer<typeof DosageAdvisorOutputSchema>;

export async function adviseDosage(input: DosageAdvisorInput): Promise<DosageAdvisorOutput> {
  return dosageAdvisorFlow(input);
}

const dosageAdvisorPrompt = ai.definePrompt({
  name: 'dosageAdvisorPrompt',
  input: {schema: DosageAdvisorInputSchema},
  output: {schema: DosageAdvisorOutputSchema},
  prompt: `You are an AI-powered dosage advisor that suggests optimal timing of dosages based on known pharmacological data.

  Medication Name: {{{medicationName}}}
  Dosage: {{{dosage}}}
  Frequency: {{{frequency}}}
  User Lifestyle: {{{userLifestyle}}}

  Consider the medication's dosage, frequency, and the user's lifestyle to suggest the best times to take the medication. Format your repsonse in a concise manner.

  Disclaimer: The suggestions are for informational purposes only and a doctor should always be consulted.
  `,
});

const dosageAdvisorFlow = ai.defineFlow(
  {
    name: 'dosageAdvisorFlow',
    inputSchema: DosageAdvisorInputSchema,
    outputSchema: DosageAdvisorOutputSchema,
  },
  async input => {
    const {output} = await dosageAdvisorPrompt(input);
    return output!;
  }
);
