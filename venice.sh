#!/bin/bash
# Query Venice.ai models from the command line
# Usage: ./venice.sh "your prompt" [model-id]

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Load .env
if [ -f "$SCRIPT_DIR/.env" ]; then
  export $(grep -v '^#' "$SCRIPT_DIR/.env" | xargs)
fi

if [ -z "$VENICE_API_KEY" ]; then
  echo "❌ Set VENICE_API_KEY in .env (see .env.example)"
  exit 1
fi

PROMPT="${1:?Usage: ./venice.sh \"your prompt\" [model-id]}"
MODEL="${2:-zai-org-glm-5}"

curl -s --max-time 120 https://api.venice.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $VENICE_API_KEY" \
  -H "Content-Type: application/json" \
  -d "$(jq -n \
    --arg model "$MODEL" \
    --arg prompt "$PROMPT" \
    '{
      model: $model,
      messages: [{role: "user", content: $prompt}],
      venice_parameters: {
        include_venice_system_prompt: false,
        disable_thinking: true
      }
    }')" | python3 -c "
import json, sys
r = json.load(sys.stdin)
if 'error' in r:
    print('❌', r['error'].get('message', json.dumps(r['error'])))
    sys.exit(1)
msg = r['choices'][0]['message']['content']
u = r.get('usage', {})
print(msg)
print()
print(f'📊 {r[\"model\"]} | {u.get(\"prompt_tokens\",0)} in / {u.get(\"completion_tokens\",0)} out')
"
