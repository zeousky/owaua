import { personaCommand } from './persona-command.js';
import { languageCommand } from './language-command.js';
import { fullCommand } from './full-command.js';
import { memoryCommand } from './memory-command.js';
import { jobsCommand, usageCommand } from './media-command.js';
import { knowledgeCommand } from './knowledge-command.js';
import { speakCommand, transcribeCommand, voiceCommand } from './voice-command.js';
import { JIKI_MAX_PROMPT_LENGTH } from './jiki.js';

const attachmentOptions = [
  { type: 11, name: 'image', description: 'Optional image to understand' },
  { type: 11, name: 'file', description: 'Optional PDF, text, or code document to analyze' },
  { type: 11, name: 'video', description: 'Optional MP4 to edit or extend' },
  { type: 11, name: 'audio', description: 'Optional audio or voice message to transcribe and answer' },
  { type: 5, name: 'spoken', description: 'Also generate a spoken MP3 of the answer' },
  { type: 5, name: 'library', description: 'Use your saved document library in this channel' },
];
const searchOptions = [
  { type: 3, name: 'web_domains', description: 'Limit web search to these domains (comma-separated, up to 5)', max_length: 1000 },
  { type: 3, name: 'x_handles', description: 'Limit X search to these handles (comma-separated, up to 20)', max_length: 400 },
  { type: 3, name: 'from_date', description: 'Search X posts from this date (YYYY-MM-DD)', max_length: 10 },
  { type: 3, name: 'to_date', description: 'Search X posts before this date (YYYY-MM-DD, exclusive)', max_length: 10 },
  { type: 5, name: 'visual_search', description: 'Allow web image search and search image/video understanding' },
];

// One registry for Discord registration and dot-prefix parsing.
export const commands = [
  { name: 'ask', description: 'Ask Owaua anything', options: [
    { type: 3, name: 'prompt', description: 'Your question', required: true, max_length: 6000 },
    ...attachmentOptions,
    { type: 3, name: 'output', description: 'Answer format (default: text)', choices: [{ name: 'Text', value: 'text' }, { name: 'JSON file', value: 'json' }] },
    { type: 3, name: 'schema', description: 'Optional JSON Schema for JSON output (object, up to 4000 characters)', max_length: 4000 },
    { type: 3, name: 'integrations', description: 'Opt into read-only MCP integrations, e.g. xai_docs,deepwiki', max_length: 200 },
    { type: 3, name: 'reasoning', description: 'Reasoning effort; higher can take longer and cost more', choices:
      ['low', 'medium', 'high', 'xhigh'].map(value => ({ name: value, value })) },
    ...searchOptions,
  ] },
  { name: 'jiki', description: 'Ask Jiki on Modal with optional search and tools', options: [
    { type: 3, name: 'prompt', description: 'Your question for Jiki', required: true, max_length: JIKI_MAX_PROMPT_LENGTH },
    ...attachmentOptions,
    { type: 5, name: 'tools', description: 'Enable tools (default: true). Turn off for a direct model reply.' },
    { type: 3, name: 'integrations', description: 'Opt into read-only MCP integrations, e.g. xai_docs,deepwiki', max_length: 200 },
    ...searchOptions,
  ] },
  { name: 'reset', description: 'Clear your Owaua history and saved memories in this channel' },
  { name: 'help', description: 'Show what Owaua can do' },
  personaCommand,
  languageCommand,
  fullCommand,
  memoryCommand,
  jobsCommand, usageCommand,
  knowledgeCommand, speakCommand, transcribeCommand, voiceCommand,
  { name: 'integrations', description: 'Privately list the read-only integrations available to you' },
];
