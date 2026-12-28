import { afterEach, expect, it, vi } from "vitest";
import { extractPdfTextWithOcrFallback } from "@/lib/pdf/extract-pdf-with-ocr-fallback";
import { synthesizeChunk } from "@/lib/tts/google-tts";
import { translateToLanguage } from "@/lib/tts/translate";
import { listRecentAudioFromGcs } from "@/lib/gcs/storage";
import { getGcpClientOptions } from "./credentials";

vi.mock("@/lib/pdf/extract-text", () => ({ extractPdfTextRaw: async () => "" }));

afterEach(() => vi.unstubAllEnvs());

function stubCredentials() {
  vi.stubEnv("GCP_CLIENT_EMAIL", "a@b.c");
  vi.stubEnv("GCP_PRIVATE_KEY", "key");
  vi.stubEnv("GCP_PROJECT_ID", "project");
  vi.stubEnv("GCS_BUCKET_NAME", "bucket");
}

it("blocks every Google Cloud feature by default, even with credentials set", async () => {
  stubCredentials();
  await expect(synthesizeChunk("hello")).rejects.toThrow("turned off");
  await expect(translateToLanguage("hello", "hi-IN")).rejects.toThrow("turned off");
  await expect(listRecentAudioFromGcs()).rejects.toThrow("turned off");
  await expect(extractPdfTextWithOcrFallback(Buffer.from(""))).rejects.toThrow("scanned PDFs");
});

it("can be turned back on with GOOGLE_CLOUD_ENABLED=true", () => {
  stubCredentials();
  vi.stubEnv("GOOGLE_CLOUD_ENABLED", "true");
  expect(getGcpClientOptions().projectId).toBe("project");
});
