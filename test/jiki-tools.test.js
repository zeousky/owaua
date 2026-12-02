import test from 'node:test';
import assert from 'node:assert/strict';
import { createTools } from '../src/tools.js';
import { respondWithJikiTools } from '../src/jiki-tools.js';

function harness(replies, overrides = {}) {
  const text = 'Use the tools I ask for.';
  const turns = [];
  const jiki = { complete: async ({ messages }) => {
    turns.push(messages);
    return { text: replies.shift(), finishReason: 'stop', model: 'qwen-test', usage: [] };
  } };
  const run = options => respondWithJikiTools({
    jiki, ai: { tools: createTools(), timeoutMs: 1000, ...overrides }, text,
    options: {}, context: {}, integrations: [], prepared: { input: text, userText: text, knowledgeTools: [] },
    safety: {}, signal: new AbortController().signal, ...options,
  });
  return { run, turns };
}

test('Jiki dispatches web search and gives Qwen checked evidence and citations', async () => {
  const url = 'https://example.org/source';
  const h = harness(['{"tool":"web_search","query":"latest example"}', 'The example was found.'], {
    async requestResponse(body) {
      assert.deepEqual(body.tools, [{ type: 'web_search', allowed_domains: ['example.org'] }]);
      assert.equal(body.input[0].content, 'latest example');
      return { output: [{ type: 'web_search_call', status: 'completed' },
        { type: 'message', content: [{ type: 'output_text', text: 'verified result', annotations: [{ url }] }] }] };
    },
  });
  const result = await h.run({ options: { webDomains: ['example.org'] } });
  assert.match(h.turns[0][0].content, /current_time/);
  assert.match(h.turns[0][0].content, /edit_video/);
  assert.match(h.turns[1].at(-1).content, /verified result/);
  assert.match(result.text, /https:\/\/example.org\/source/);
});

test('Jiki keeps the selected integration credential out of model messages', async () => {
  const h = harness([
    '{"tool":"search_integration","args":{"label":"unselected","query":"query"}}',
    '{"tool":"search_integration","args":{"label":"docs","query":"query"}}',
    'The documentation says so.',
  ], {
    async requestResponse(body) {
      assert.deepEqual(body.tools.map(tool => tool.server_label), ['docs']);
      return { output: [{ type: 'mcp_call' }, { type: 'message', content: [{ type: 'output_text', text: 'documentation' }] }] };
    },
  });
  const authorization = 'secret-integration-token';
  await h.run({ integrations: [{ type: 'mcp', server_label: 'docs', authorization }], safety: { secrets: [authorization] } });
  assert.match(h.turns[1].at(-1).content, /Invalid tool query/);
  assert.ok(!JSON.stringify(h.turns).includes(authorization));
});

test('Jiki executes an export once and sends its bytes as an attachment', async () => {
  const action = '{"tool":"export_file","args":{"filename":"example.txt","content":"Hello"}}';
  const h = harness([action, action, 'Attached.']);
  const result = await h.run();
  assert.match(h.turns[2].at(-1).content, /already ran/);
  assert.equal(result.artifacts.length, 1);
  assert.equal(result.artifacts[0].attachment.toString(), 'Hello');
});

test('Jiki only advertises current-request capabilities even when given a conversation session', async () => {
  const h = harness(['Hello.']);
  const memory = {
    recall() { assert.fail('Jiki cannot read conversation memory'); },
    remember() { assert.fail('Jiki cannot write conversation memory'); },
  };
  await h.run({ context: { memory } });
  assert.match(h.turns[0][0].content, /current_time/);
  assert.doesNotMatch(h.turns[0][0].content, /recall_memory|remember_memory/);
});
