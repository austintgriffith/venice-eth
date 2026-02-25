/**
 * Venice.ai API client for Ethereum development
 * 
 * Uses the OpenAI-compatible API with Venice-specific features.
 * Set VENICE_API_KEY in your environment or .env file.
 */

import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load .env if present
try {
  const envPath = resolve(__dirname, ".env");
  const envContent = readFileSync(envPath, "utf-8");
  for (const line of envContent.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq > 0) {
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  }
} catch {}

const BASE_URL = "https://api.venice.ai/api/v1";

/**
 * Query a Venice model
 * @param {string} prompt - User message
 * @param {object} options
 * @param {string} options.model - Model ID (default: zai-org-glm-5)
 * @param {string|null} options.system - System prompt
 * @param {number} options.maxTokens - Max response tokens (default: 2048)
 * @param {number} options.temperature - 0-1 (default: 0.7)
 * @param {boolean} options.webSearch - Enable web search (default: false)
 * @param {boolean} options.thinking - Enable reasoning (default: false)
 * @returns {Promise<{content: string, model: string, usage: object}>}
 */
export async function venice(prompt, options = {}) {
  const {
    model = "zai-org-glm-5",
    system = null,
    maxTokens = 2048,
    temperature = 0.7,
    webSearch = false,
    thinking = false,
  } = options;

  const apiKey = process.env.VENICE_API_KEY;
  if (!apiKey) {
    throw new Error("VENICE_API_KEY not set. Get one at https://venice.ai/settings/api");
  }

  const messages = [];
  if (system) messages.push({ role: "system", content: system });
  messages.push({ role: "user", content: prompt });

  const body = {
    model,
    messages,
    max_tokens: maxTokens,
    temperature,
    venice_parameters: {
      include_venice_system_prompt: false,
      disable_thinking: !thinking,
      enable_web_search: webSearch ? "auto" : "off",
    },
  };

  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`Venice API error ${res.status}: ${err?.error?.message || res.statusText}`);
  }

  const data = await res.json();
  const choice = data.choices[0];

  return {
    content: choice.message.content,
    reasoning: choice.message.reasoning_content || null,
    model: data.model,
    usage: {
      promptTokens: data.usage?.prompt_tokens || 0,
      completionTokens: data.usage?.completion_tokens || 0,
      totalTokens: data.usage?.total_tokens || 0,
    },
  };
}

/** List available models */
export async function listModels() {
  const apiKey = process.env.VENICE_API_KEY;
  if (!apiKey) throw new Error("VENICE_API_KEY not set");

  const res = await fetch(`${BASE_URL}/models`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });

  const data = await res.json();
  return data.data.map((m) => m.id).sort();
}

export default venice;
