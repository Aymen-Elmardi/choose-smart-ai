import type { RecommendationResult } from "../_shared/recommendationEngine.ts";
import { toSegment } from "../submit-assessment/results.ts";

/**
 * What the results page shows before the visitor gives an email: the name of
 * their top match and nothing else. Why it fits, the alternatives, providers
 * to avoid and how we can help are only ever sent by email (see
 * submit-assessment).
 */
export const buildPreview = (result: RecommendationResult, segmentValue: unknown) => ({
  segment: toSegment(segmentValue),
  providerName: result.bestMatch.name,
});
