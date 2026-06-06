export interface ImpactData {
  co2_saved_kg?: number;
  comparison_text?: string;
  source_note?: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string; // raw response from AI
  text?: string;   // parsed conversational text
  impact?: ImpactData;
  timestamp: number;
}
