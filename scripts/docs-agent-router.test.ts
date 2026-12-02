import { describe, expect, it, vi } from 'vitest';
import { createDocsRouter } from '../workers/docs-agent-router';
import { renderMarkdown } from './generate-agent-markdown.mjs';

const origin = 'https://webview-native-ui.com';
const routes = ['/', '/ja/components/button'];
function setup(options: { assetStatus?: number; policy?: string } = {}) {
  const fetch = vi.fn(async (request: Request) => {
    const url = new URL(request.url);
    const head = request.method === 'HEAD';
    if (url.pathname === '/old') return Response.redirect(origin + '/ja/components/button', 301);
    if (url.pathname === '/ja/components/button/')
      return Response.redirect(origin + '/ja/components/button', 307);
    if (url.pathname === '/assets/logo.svg')
      return new Response('<svg/>', { headers: { 'Content-Type': 'image/svg+xml' } });
    if (routes.includes(url.pathname)) {
      const headers = new Headers({
        'Content-Type': 'text/html',
        Vary: 'Accept-Encoding',
        'Cache-Control': 'public, max-age=3600',
        'X-Frame-Options': 'DENY',
        ETag: '"html"',
        'Last-Modified': 'Tue, 01 Dec 2026 00:00:00 GMT',
        'Content-Length': '8',
      });
      if (options.policy) headers.set('Content-Signal', options.policy);
      if (request.headers.has('If-None-Match')) return new Response(null, { status: 304, headers });
      if (request.headers.has('Range')) return new Response(null, { status: 206, headers });
      return new Response(head ? null : '<h1>Page</h1>', { headers });
    }
    if (url.pathname === '/index.md' || url.pathname === '/ja/components/button/index.md') {
      return new Response(head ? null : '# Page', {
        status: options.assetStatus ?? 200,
        headers: { 'Content-Type': 'text/markdown' },
      });
    }
    return new Response(head ? null : 'Missing', { status: 404 });
  });
  const router = createDocsRouter(routes);
  return {
    fetch,
    get: (path: string, headers: HeadersInit = {}, method = 'GET') =>
      router.fetch(new Request(origin + path, { headers, method }), { DOCS: { fetch } }),
  };
}

describe('free Markdown negotiation', () => {
  it.each(['text/markdown', 'text/markdown, text/html', 'text/html;q=0.2, text/markdown;q=0.9'])(
    'serves Markdown for %s without credentials',
    async (accept) => {
      const { get, fetch } = setup();
      const response = await get('/ja/components/button?lang=ja', {
        accept,
        Range: 'bytes=0-1',
        'If-None-Match': '"html"',
      });
      expect(response.status).toBe(200);
      expect(await response.text()).toBe('# Page');
      expect(response.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8');
      expect(response.headers.get('Content-Signal')).toBe('ai-train=yes, search=yes, ai-input=yes');
      expect(response.headers.get('Vary')).toBe('Accept-Encoding, Accept');
      expect(response.headers.get('Cache-Control')).toBe('public, max-age=3600');
      expect(response.headers.get('X-Frame-Options')).toBe('DENY');
      for (const key of ['ETag', 'Last-Modified', 'Content-Length', 'Payment-Required'])
        expect(response.headers.has(key)).toBe(false);
      expect(fetch.mock.calls.map(([r]) => r.url)).toEqual([
        origin + '/ja/components/button?lang=ja',
        origin + '/ja/components/button/index.md?lang=ja',
      ]);
    },
  );
  it.each([
    '',
    '*/*',
    'text/html',
    'text/html, text/markdown',
    'text/markdown;q=0',
    'text/html;q=1, text/markdown;q=0.5',
  ])('serves HTML for %s', async (accept) => {
    const response = await setup().get('/', { accept });
    expect(await response.text()).toContain('<h1>');
    expect(response.headers.get('ETag')).toBe('"html"');
    expect(response.headers.get('Link')).toContain('</index.md>');
    expect(response.headers.get('Vary')).toContain('Accept');
  });
  it('handles direct URLs and HEAD and keeps the origin content policy', async () => {
    const { get } = setup({ policy: 'ai-train=no' });
    for (const path of ['/index.md', '/ja/components/button/index.md']) {
      expect(await (await get(path)).text()).toBe('# Page');
      const response = await get(path, { accept: 'text/html' }, 'HEAD');
      expect(response.status).toBe(200);
      expect(response.headers.get('Content-Type')).toContain('text/markdown');
      expect(response.headers.get('Content-Signal')).toBe('ai-train=no');
      expect(await response.text()).toBe('');
    }
    expect((await get('/index.md', {}, 'POST')).status).toBe(405);
  });
  it('preserves redirects, static assets, HTML conditionals and missing-page errors', async () => {
    const { get } = setup();
    const headers = { accept: 'text/markdown' };
    expect((await get('/old', headers)).status).toBe(301);
    expect((await get('/ja/components/button/', headers)).status).toBe(307);
    expect((await get('/missing/index.md', headers)).status).toBe(404);
    expect((await get('/missing', headers)).status).toBe(404);
    expect((await get('/assets/logo.svg', headers)).headers.get('Content-Type')).toBe(
      'image/svg+xml',
    );
    expect((await get('/', { 'If-None-Match': '"html"' })).status).toBe(304);
    expect((await get('/', { Range: 'bytes=0-1' })).status).toBe(206);
  });
  it('falls back to HTML when a generated file is missing', async () => {
    const { get } = setup({ assetStatus: 404 });
    expect((await get('/', { accept: 'text/markdown' })).headers.get('Content-Type')).toBe(
      'text/html',
    );
    expect((await get('/index.md')).status).toBe(404);
  });
});

it('converts rendered content, localized links, diff columns and structured data', () => {
  const url = new URL('/ja/guide', origin);
  const html = `<html><head><link rel="canonical" href="${url.href}"><base href="/ja/">
    <meta property="og:title" content="Fallback"><meta name="title" content="ガイド">
    <script type="application/ld+json">{"@type":"Article"}</script></head>
    <body><header>Site menu</header><main data-pagefind-body><h1>ガイド</h1>
    <nav>Nav menu</nav><a href="support">Support</a><a href="#example">Example</a>
    <pre><code><span class="line"><span class="diff-prefix"> </span>  before</span>
<span class="line"><span class="diff-prefix">+</span>   after</span></code></pre></main></body></html>`;
  const markdown = renderMarkdown(html, url);
  expect(markdown).toMatch(/^---\ntitle: "ガイド"\n---\n\n# ガイド/);
  expect(markdown).toContain(origin + '/ja/support');
  expect(markdown).toContain(url.href + '#example');
  expect(markdown).toContain('```diff\n    before\n+   after\n```');
  expect(markdown).toMatch(/```json\n\{"@type":"Article"\}\n```\n$/);
  expect(markdown).not.toMatch(/Site menu|Nav menu/);
  expect(renderMarkdown('<meta http-equiv="refresh" content="0;url=/">', url)).toBeNull();
  expect(renderMarkdown('<meta name="robots" content="noindex,follow">', url)).toBeNull();
});
