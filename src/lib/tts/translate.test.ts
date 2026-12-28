import { beforeEach, describe, expect, it, vi } from "vitest";

const request = vi.hoisted(() => vi.fn());
vi.mock("google-auth-library", () => ({
  GoogleAuth: class {
    getClient = async () => ({ request });
  },
}));
vi.mock("@/lib/gcp/credentials", () => ({ getGcpClientOptions: () => ({}) }));

import { translateChunksToLanguage } from "./translate";

const ENGLISH = "This is an English paragraph about science.";
const HINDI = "यह एक हिंदी वाक्य है और यह कहानी बहुत अच्छी है।";

describe("translateChunksToLanguage", () => {
  beforeEach(() => {
    process.env.GCP_PROJECT_ID = "test";
    request.mockReset();
    request.mockResolvedValue({
      data: { translations: [{ translatedText: "translated" }] },
    });
  });

  it("does not call Google when text is already in the target language", async () => {
    expect(await translateChunksToLanguage([ENGLISH], "en-IN")).toEqual([ENGLISH]);
    expect(await translateChunksToLanguage([HINDI], "hi-IN")).toEqual([HINDI]);
    expect(request).not.toHaveBeenCalled();
  });

  it("translates only the chunks in another language", async () => {
    expect(await translateChunksToLanguage([ENGLISH, HINDI], "hi-IN")).toEqual([
      "translated",
      HINDI,
    ]);
    expect(request).toHaveBeenCalledTimes(1);
  });
});
