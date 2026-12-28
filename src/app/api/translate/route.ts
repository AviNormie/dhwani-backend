import { NextRequest } from "next/server";
import { isSupportedLanguage, translateChunksToLanguage } from "@/lib/tts/translate";
import { badRequest, internalError } from "@/utils/errors";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Text only, no audio: the app speaks the result with the phone's own voice. */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  const languageCode = body?.languageCode;

  if (!text) {
    return badRequest("Provide text", "INVALID_INPUT");
  }
  if (typeof languageCode !== "string" || !isSupportedLanguage(languageCode)) {
    return badRequest("Unsupported languageCode", "INVALID_INPUT");
  }

  try {
    const [translated] = await translateChunksToLanguage([text], languageCode);
    return Response.json({ text: translated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Translation failed";
    console.error("[translate] Request failed", message);
    return internalError(message, "TRANSLATE_FAILED");
  }
}
