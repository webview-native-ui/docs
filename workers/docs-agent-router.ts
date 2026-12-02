interface DocsEnvironment {
  DOCS: Pick<Fetcher, 'fetch'>;
}

const bodyHeaders = [
  'Content-Length',
  'Content-Encoding',
  'Content-Range',
  'Transfer-Encoding',
  'ETag',
  'Last-Modified',
  'Accept-Ranges',
];

function prefersMarkdown(accept: string | null): boolean {
  let selected = '';
  let best = 0;
  for (const item of (accept ?? '').toLowerCase().split(',')) {
    const [type, ...parameters] = item.split(';').map((part) => part.trim());
    if (type !== 'text/markdown' && type !== 'text/html') continue;
    const weight = parameters.find((parameter) => /^q\s*=/.test(parameter));
    const quality = weight ? Number(weight.slice(weight.indexOf('=') + 1).trim()) : 1;
    if (quality > best && quality <= 1) {
      best = quality;
      selected = type;
    }
  }
  return selected === 'text/markdown';
}

function varyByAccept(headers: Headers): void {
  const vary = (headers.get('Vary') ?? '')
    .toLowerCase()
    .split(',')
    .map((name) => name.trim());
  if (!vary.includes('accept') && !vary.includes('*')) headers.append('Vary', 'Accept');
}

function htmlVariant(source: Response, alternate: string): Response {
  const response = new Response(source.body, source);
  varyByAccept(response.headers);
  if (source.status === 200 && isHtml(source)) {
    response.headers.append('Link', '<' + alternate + '>; rel="alternate"; type="text/markdown"');
  }
  return response;
}

function isHtml(response: Response): boolean {
  return /^text\/html(?:\s*;|$)/i.test(response.headers.get('Content-Type') ?? '');
}

export function createDocsRouter(routes: readonly string[]) {
  const pages = new Set(routes);
  return {
    async fetch(request: Request, { DOCS }: DocsEnvironment): Promise<Response> {
      const url = new URL(request.url);
      const suffix = '/index.md';
      const direct = url.pathname.endsWith(suffix);
      const route =
        (direct ? url.pathname.slice(0, -suffix.length) : url.pathname.replace(/\/$/, '')) || '/';
      if (!pages.has(route)) return DOCS.fetch(request);
      if (!['GET', 'HEAD'].includes(request.method)) {
        return direct
          ? new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
          : DOCS.fetch(request);
      }
      const alternate = (route === '/' ? '' : route) + suffix;
      if (!direct && !prefersMarkdown(request.headers.get('Accept'))) {
        return htmlVariant(await DOCS.fetch(request), alternate);
      }

      // Fetch the complete source representation. Validators and byte ranges describe HTML.
      const headers = new Headers(request.headers);
      for (const name of [
        'Range',
        'If-Range',
        'If-None-Match',
        'If-Modified-Since',
        'If-Match',
        'If-Unmodified-Since',
      ]) {
        headers.delete(name);
      }
      headers.set('Accept', 'text/html');
      if (direct) url.pathname = route;
      const init = { method: request.method, headers, redirect: 'manual' as const };
      const source = await DOCS.fetch(new Request(url, init));
      if (source.status !== 200 || !isHtml(source)) return source;

      url.pathname = alternate;
      const asset = await DOCS.fetch(
        new Request(url, { method: request.method, redirect: 'manual' }),
      );
      if (asset.status !== 200 || isHtml(asset)) {
        await asset.body?.cancel();
        if (!direct) return htmlVariant(source, alternate);
        await source.body?.cancel();
        return new Response(null, { status: 404 });
      }

      await source.body?.cancel();
      const output = new Headers(source.headers);
      for (const name of bodyHeaders) output.delete(name);
      output.set('Content-Type', 'text/markdown; charset=utf-8');
      varyByAccept(output);
      if (request.method === 'GET' && !output.has('Content-Signal')) {
        output.set('Content-Signal', 'ai-train=yes, search=yes, ai-input=yes');
      }
      const body = asset.body?.pipeThrough(new TransformStream()) ?? null;
      return new Response(body, { headers: output });
    },
  };
}
