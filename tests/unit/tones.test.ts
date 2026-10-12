import { expect, test } from "@playwright/test";
import {
  SEMANTIC_TONES,
  TONE_DOT_CLASSES,
  TONE_TO_BADGE_VARIANT,
  type SemanticTone,
} from "@/lib/tones";

test.describe("SEMANTIC_TONES", () => {
  test("defines the standard canonical tones", () => {
    expect(SEMANTIC_TONES).toEqual(["info", "success", "danger", "warning"]);
  });

  test("provides dot styles for every semantic tone", () => {
    SEMANTIC_TONES.forEach((tone: SemanticTone) => {
      expect(TONE_DOT_CLASSES[tone]).toBeTruthy();
      expect(typeof TONE_DOT_CLASSES[tone]).toBe("string");
    });
  });

  test("provides badge variants for every semantic tone", () => {
    SEMANTIC_TONES.forEach((tone: SemanticTone) => {
      expect(TONE_TO_BADGE_VARIANT[tone]).toBeTruthy();
    });
    expect(TONE_TO_BADGE_VARIANT.danger).toBe("destructive");
    expect(TONE_TO_BADGE_VARIANT.info).toBe("info");
    expect(TONE_TO_BADGE_VARIANT.success).toBe("success");
    expect(TONE_TO_BADGE_VARIANT.warning).toBe("warning");
  });
});
