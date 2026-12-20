import { openAntigravityCli } from '../../../denetim-merkezi/src/pilot/antigravity-cli.mjs';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const cli = openAntigravityCli(fileURLToPath(new URL('../../../denetim-merkezi/.dot-pilot/', import.meta.url)));
const model = process.argv[2] === 'codex' ? 'gemini-4-hydrogen-high' : 'claude-opus-5-5-high';
const status = await cli.probe();
const q = status.quota;
const remaining = model.startsWith('claude') ? [q?.partnerWeeklyRemainingPct, q?.partnerFiveHourRemainingPct]
  : [q?.weeklyRemainingPct, q?.fiveHourRemainingPct];
if (!status.models?.includes(model) || !remaining.every(n => Number.isFinite(n) && n >= 5)) {
  console.log(JSON.stringify({status:'NO_CONFIRMED_QUOTA', selectedModel:model}));
} else {
  const properties = {answer:{type:'integer'},rubric:{type:'array',items:{type:'integer'}},note:{type:'string'}};
  const result = await cli.runStructured({
    prompt: readFileSync(0,'utf8'), preferredModel:model, timeoutMs:120000,
    schema:{type:'object',properties,required:Object.keys(properties),additionalProperties:false}
  });
  console.log(JSON.stringify(result));
}
