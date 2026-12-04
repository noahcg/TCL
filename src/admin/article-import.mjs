import { randomUUID } from 'node:crypto';
import { marked } from 'marked';
import { parseFragment } from 'parse5';
import { nodeText } from '../build/content.mjs';
import { slugify } from './ai.mjs';

const inlineText = markdown => nodeText(parseFragment(marked.parseInline(markdown))).replace(/\s+/g, ' ').trim();

export function importArticle(input, occupiedSlugs) {
  if (typeof input !== 'string' || !input.trim()) throw new Error('Paste an article to create a draft.');
  if (input.length > 100_000) throw new Error('Paste an article of up to 100,000 characters.');

  let markdown = input.replace(/\r\n?/g, '\n').replace(/^\uFEFF/, '').replace(/^(?:[ \t]*\n)+/, '');
  let tokens = marked.lexer(markdown);
  // A copied Markdown example can wrap the whole article in an outer code fence.
  if (tokens.length === 1 && tokens[0].type === 'code' && /^(markdown|md)$/i.test(tokens[0].lang)) {
    markdown = tokens[0].text.replace(/^(?:[ \t]*\n)+/, '');
    tokens = marked.lexer(markdown);
  }

  const first = tokens[0];
  let title;
  let body;
  if (first?.type === 'heading') {
    title = inlineText(first.text);
    body = markdown.slice(first.raw.length);
  } else if (first?.type === 'paragraph') {
    const [line] = markdown.split('\n', 1);
    title = inlineText(line);
    body = markdown.slice(line.length);
  }
  if (!title || title.length > 200) throw new Error('Start with an article title of up to 200 characters on its own line.');

  const metadata = new Map();
  body = body.replace(/^(?:[ \t]*\n)+/, '');
  for (let field; (field = /^(?:\*\*(Summary|Tags):\*\*|(Summary|Tags):)[ \t]*([^\n]+)(?:\n|$)/i.exec(body));) {
    const key = (field[1] || field[2]).toLowerCase();
    if (metadata.has(key)) break;
    metadata.set(key, field[3]);
    body = body.slice(field[0].length).replace(/^(?:[ \t]*\n)+/, '');
  }
  if (!body.trim()) throw new Error('Include the article body after the title.');

  const firstParagraph = marked.lexer(body).find(token => token.type === 'paragraph');
  const summaryText = inlineText(metadata.get('summary') || firstParagraph?.text || '') || title;
  const summary = summaryText.length > 280 ? summaryText.slice(0, 279).replace(/\s+\S*$/, '') + '…' : summaryText;
  const tags = [...new Set((metadata.get('tags') || '').split(',').map(inlineText).filter(Boolean))];
  const base = slugify(title) || 'article';
  let slug = base;
  for (let suffix = 2; occupiedSlugs.has(slug); suffix++) {
    const ending = `-${suffix}`;
    slug = base.slice(0, 130 - ending.length).replace(/-$/, '') + ending;
  }

  return { id: randomUUID(), origin: 'paste', type: 'article', title, slug, summary, tags, body,
    sources: [], createdAt: new Date().toISOString(), savedAt: null };
}
