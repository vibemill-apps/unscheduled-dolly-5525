import { ImpactData } from "./types";

/**
 * Parses the assistant's raw content, expecting a JSON object with "response" and optional "impact".
 * Falls back to treating the whole string as plain text if parsing fails.
 */
export function parseAssistantContent(content: string): { text: string; impact?: ImpactData } {
  try {
    const parsed = JSON.parse(content);
    if (parsed && typeof parsed.response === "string") {
      return {
        text: parsed.response,
        impact: parsed.impact && typeof parsed.impact === "object" ? parsed.impact : undefined,
      };
    }
  } catch {
    // not JSON, return as-is
  }
  return { text: content };
}
