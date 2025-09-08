"use server";

import {
  adviseDosage,
  type DosageAdvisorInput,
} from "@/ai/flows/dosage-advisor";

export async function getDosageAdvice(data: DosageAdvisorInput) {
  try {
    const result = await adviseDosage({
      medicationName: data.medicationName,
      dosage: data.dosage,
      frequency: data.frequency,
      userLifestyle:
        data.userLifestyle ||
        "A typical day with work and sleep at night.",
    });
    return { success: true, data: result };
  } catch (error) {
    console.error("Error getting dosage advice:", error);
    return {
      success: false,
      error: "Failed to get AI advice. Please try again.",
    };
  }
}
