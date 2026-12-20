/**
 * Minimal LLM client for bot comment generation (Groq, OpenAI-compatible).
 * Configured by env: GROQ_API_KEY (required), GROQ_MODEL (optional).
 * Returns { ok: false } instead of throwing when unconfigured or on failure,
 * so the bot engine can simply abstain.
 */

export interface LlmResult { ok: boolean; text: string; model: string; error?: string }

export async function generateText(prompt: string, system: string, opts: { maxTokens?: number; temperature?: number } = {}): Promise<LlmResult> {
  const key = process.env.GROQ_API_KEY ?? "";
  const model = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
  if (!key) return { ok: false, text: "", model, error: "GROQ_API_KEY not configured" };
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        model,
        temperature: opts.temperature ?? 0.9,
        // Reasoning models (gpt-oss) spend tokens thinking; leave room for the answer.
        max_tokens: opts.maxTokens ?? 300,
        ...(model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low" } : {}),
        messages: [
          { role: "system", content: system },
          { role: "user", content: prompt },
        ],
      }),
    });
    if (!res.ok) return { ok: false, text: "", model, error: `LLM ${res.status}` };
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const text = data.choices?.[0]?.message?.content ?? "";
    return { ok: !!text, text, model };
  } catch (e) {
    return { ok: false, text: "", model, error: String(e).slice(0, 120) };
  }
}
