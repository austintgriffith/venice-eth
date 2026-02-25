# venice-eth

Query privacy-first AI models through [Venice.ai](https://venice.ai) for Ethereum development. One API, 30+ models, zero data retention.

## Why Venice?

- **Private inference** — open-source models run on Venice's own GPUs, your data never leaves
- **OpenAI-compatible** — just change the base URL, existing code works
- **30+ models** — GLM 5, DeepSeek V3.2, Qwen Coder 480B, GPT-5.3, Claude, and more
- **Cheap** — DeepSeek V3.2 at $0.40/$1.00 per 1M tokens (15x cheaper than Sonnet)
- **Uncensored** — no guardrails on private-tier models

## Quick Start

```bash
# 1. Clone
git clone https://github.com/clawdbotatg/venice-eth.git
cd venice-eth

# 2. Get your API key at https://venice.ai/settings/api
cp .env.example .env
# Edit .env with your key

# 3. Query a model
./venice.sh "Write a Solidity deposit function"

# 4. Try different models
./venice.sh "Explain ERC-721" deepseek-v3.2
./venice.sh "Write a flashloan contract" qwen3-coder-480b-a35b-instruct
./venice.sh "Audit this contract for reentrancy" zai-org-glm-5
```

## Models (Private Tier — actually private)

These run on Venice's GPUs. Your prompts never leave their infrastructure.

| Model | ID | $/1M in | $/1M out | Context | Best for |
|---|---|---|---|---|---|
| GLM 5 | `zai-org-glm-5` | $1.00 | $3.20 | 198K | Reasoning, planning |
| Qwen 3 Coder 480B | `qwen3-coder-480b-a35b-instruct` | $0.75 | $3.00 | 256K | Code generation |
| GLM 4.7 | `zai-org-glm-4.7` | $0.55 | $2.65 | 198K | All-around |
| DeepSeek V3.2 | `deepseek-v3.2` | $0.40 | $1.00 | 160K | Best value |
| Venice Uncensored | `venice-uncensored` | $0.20 | $0.90 | 32K | No guardrails |
| Qwen 3 4B | `qwen3-4b` | $0.05 | $0.15 | 32K | Bulk/cheap tasks |

## Node.js Usage

```bash
npm install
```

```javascript
import { venice } from './venice.js';

const response = await venice("Write a minimal ERC-20 token", {
  model: "zai-org-glm-5",
  system: "You are an Ethereum Solidity expert. Be concise."
});

console.log(response.content);
console.log(response.usage);
```

## API

### `venice(prompt, options?)`

| Option | Default | Description |
|---|---|---|
| `model` | `zai-org-glm-5` | Model ID from Venice |
| `system` | `null` | System prompt |
| `maxTokens` | `2048` | Max response tokens |
| `temperature` | `0.7` | Creativity (0-1) |
| `webSearch` | `false` | Enable web search |
| `thinking` | `false` | Enable chain-of-thought |

Returns: `{ content, model, usage: { promptTokens, completionTokens, totalTokens } }`

## License

MIT
