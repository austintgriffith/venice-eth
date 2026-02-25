import { venice, listModels } from "./venice.js";

async function main() {
  console.log("🔍 Available models:");
  const models = await listModels();
  console.log(models.join(", "));
  console.log();

  console.log("🧪 Testing GLM 5...");
  const result = await venice("Write a minimal Solidity ERC-20 token. Just the contract, no explanation.", {
    model: "zai-org-glm-5",
    system: "You are a Solidity expert. Output only code.",
    temperature: 0.3,
  });

  console.log(result.content);
  console.log();
  console.log(`📊 ${result.model} | ${result.usage.promptTokens} in / ${result.usage.completionTokens} out`);
}

main().catch(console.error);
