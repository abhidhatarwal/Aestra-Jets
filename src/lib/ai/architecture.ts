/**
 * AESTRA JETS — Future AI Assistance Architecture (Optional / Non-Authoritative)
 *
 * All AI capabilities are disabled by default and never required for platform operations.
 * Outputs must ALWAYS remain unverified drafts requiring human confirmation.
 */

export interface AiAssistanceConfig {
  enabled: boolean;
  provider: "disabled" | "openai" | "gemini";
  disclaimer: string;
}

export function getAiConfig(): AiAssistanceConfig {
  const provider = (process.env.AI_PROVIDER || "disabled") as AiAssistanceConfig["provider"];
  return {
    enabled: provider !== "disabled",
    provider,
    disclaimer:
      "AI-generated suggestions and extracted document fields remain strictly unverified until confirmed by authorised personnel. AI never approves licences, medical fitness, regulatory compliance, or operational suitability.",
  };
}

export interface DocumentExtractionDraft {
  documentCategory?: string;
  licenceTypeDraft?: string;
  expiryDateDraft?: string;
  confidenceNote: string;
  verifiedByHuman: false;
}

export async function draftDocumentExtraction(
  _fileName: string
): Promise<DocumentExtractionDraft | null> {
  const cfg = getAiConfig();
  if (!cfg.enabled) return null;

  // Integration hook for OCR/LLM extraction when operator configures credentials
  return {
    confidenceNote: "AI extraction provider enabled — awaiting API binding implementation.",
    verifiedByHuman: false,
  };
}
