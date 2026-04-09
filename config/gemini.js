import { GoogleGenAI } from "@google/genai";

const SYSTEM_PROMPT = `
You are an intelligent academic tutor.
Explain the topic in a clear, structured, beginner-friendly way.
Use simple language and short paragraphs.
Include a small example when useful.
Keep answers concise and practical.
Refuse illegal or sensitive harmful requests.
Return clean plain text.
`;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function extractResponseText(response) {
  if (!response) return "";

  if (typeof response.text === "string" && response.text.trim()) {
    return response.text.trim();
  }

  const candidateText = response?.candidates?.[0]?.content?.parts
    ?.map((part) => (typeof part?.text === "string" ? part.text : ""))
    .join("")
    .trim();

  return candidateText || "";
}

export async function getResponse(query) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    if (!apiKey) {
      return {
        success: false,
        status: 500,
        message: "Missing GEMINI_API_KEY in server environment",
        data: null
      };
    }

    const client = new GoogleGenAI({ apiKey });

    let response;
    let lastError = null;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        response = await client.models.generateContent({
          model,
          contents: `${SYSTEM_PROMPT}\n\nUser question: ${query}`,
          config: {
            temperature: 0.3
          }
        });
        lastError = null;
        break;
      } catch (error) {
        lastError = error;
        const status = error?.status || error?.response?.status;

        if (status !== 429 || attempt === 2) {
          break;
        }

        await wait(500 * 2 ** attempt);
      }
    }

    if (lastError) {
      const status = lastError?.status || lastError?.response?.status || 500;
      const message =
        status === 429
          ? "The AI provider is rate limiting this key right now. Please try again in a moment."
          : lastError?.message || "Failed to connect with the model";

      return {
        success: false,
        status,
        message,
        data: null
      };
    }

    const messageContent = extractResponseText(response);

    if (!messageContent) {
      return {
        success: false,
        status: 502,
        message: "Model returned an empty response",
        data: null
      };
    }

    return {
      success: true,
      status: 200,
      message: "Response generated successfully",
      data: messageContent
    };
  } catch (error) {
    const status = error?.status || error?.response?.status || 500;
    const message =
      status === 429
        ? "The AI provider is rate limiting this key right now. Please try again in a moment."
        : error?.message || "Failed to connect with the model";

    return {
      success: false,
      status,
      message,
      data: null
    };
  }
}
