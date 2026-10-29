import { expect, test } from "@playwright/test";

import { DEFAULT_SOUND_SETTINGS, normalizeSoundSettings, SOUND_VOLUME_STEPS } from "@/lib/sounds";

test.describe("normalizeSoundSettings", () => {
  test("falls back to the defaults for a missing or malformed value", () => {
    expect(normalizeSoundSettings(null)).toEqual(DEFAULT_SOUND_SETTINGS);
    expect(normalizeSoundSettings("loud")).toEqual(DEFAULT_SOUND_SETTINGS);
    expect(normalizeSoundSettings({ volume: "x" })).toEqual({ muted: false, volume: DEFAULT_SOUND_SETTINGS.volume });
  });

  test("keeps mute and clamps the volume between 0 and 1", () => {
    expect(normalizeSoundSettings({ muted: true, volume: 3 })).toEqual({ muted: true, volume: 1 });
    expect(normalizeSoundSettings({ muted: false, volume: -1 })).toEqual({ muted: false, volume: 0 });
  });

  test("the default volume is one of the menu's steps", () => {
    expect(SOUND_VOLUME_STEPS.map((step) => step.value)).toContain(DEFAULT_SOUND_SETTINGS.volume);
  });
});
