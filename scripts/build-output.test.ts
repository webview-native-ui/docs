import { GUIDE_CHAPTERS } from '../shared/guide-navigation';
import assert from 'node:assert/strict';
import { access, readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { JSDOM } from 'jsdom';
import { DOCS_LOCALES, PUBLISHED_DOCS_LOCALES, docsLocalePrefix } from '../shared/docs-locales';
import { projectDefinitions } from './project-manifest';
import { catalog as ionicComponents } from '../projects/docs/src/app/generated/ionic-components/catalog';
import { PROJECTS_EN } from '../projects/docs/src/app/generated/project-catalog.generated';
import {
  CURRENT_SPONSORS,
  PAST_SPONSORS,
} from '../projects/docs/src/app/generated/sponsors.generated';

test('theme preview loads its bundle and styles after the Cloudflare clean URL redirect', async () => {
  const html = await readFile('dist/docs/browser/assets/theme-preview/index.html', 'utf8');
  const { window } = new JSDOM(html, { url: 'https://webview-native-ui.com/assets/theme-preview' });
  try {
    const doc = window.document;
    const script = doc.querySelector('script[src]');
    assert.ok(script);
    for (const file of [script.getAttribute('src')!, 'ios.css', 'md.css']) {
      await access(join('dist/docs/browser', new URL(file, doc.baseURI).pathname));
    }
  } finally {
    window.close();
  }
});

test('split theme and Native UI guides resolve localized links and heading fragments', async () => {
  const ids = projectDefinitions.filter((project) => !project.hostedUrl).map(({ id }) => id);
  for (const { subPath } of PUBLISHED_DOCS_LOCALES) {
    const prefix = subPath ? `/${subPath}` : '';
    const documents = new Map<string, Document>();
    for (const id of ids) {
      const project = projectDefinitions.find((entry) => entry.id === id)!;
      for (const page of project.pages) {
        const route = `${prefix}/projects/${id}/docs/${page.slug}`;
        documents.set(
          route,
          new JSDOM(await readFile(`dist/docs/browser${route}/index.html`, 'utf8')).window.document,
        );
      }
    }
    documents.set(
      `${prefix}/standard-setup`,
      new JSDOM(await readFile(`dist/docs/browser${prefix}/standard-setup/index.html`, 'utf8'))
        .window.document,
    );
    const themeSetup = documents.get(`${prefix}/projects/ionic-theme-ios27/docs/add-native-ui`)!;
    for (const oldAnchor of [
      'optional%3A-vertical-bars',
      'optional-vertical-bars',
      '%E4%BB%BB%E6%84%8F%3A-vertical-bars',
      'facultatif-%3A-vertical-bars',
    ]) {
      assert.ok(
        themeSetup.getElementById(oldAnchor),
        `${prefix}: preserve legacy anchor ${oldAnchor}`,
      );
    }
    for (const chapter of GUIDE_CHAPTERS) {
      const route = `${prefix}/guides/${chapter.id}`;
      documents.set(
        route,
        new JSDOM(await readFile(`dist/docs/browser${route}/index.html`, 'utf8')).window.document,
      );
    }
    for (const [route, document] of documents) {
      for (const marker of document.querySelectorAll('.diff-prefix')) {
        if (!/^[+-]$/.test(marker.textContent ?? '')) continue;
        const line = marker.parentElement?.textContent ?? '';
        if (/^(?:---|\+\+\+) /.test(line)) continue;
        assert.match(line, /^[+-] /, `${route}: diff marker needs a separator: ${line}`);
      }

      for (const link of document.querySelectorAll<HTMLAnchorElement>('main a[href]')) {
        const url = new URL(link.getAttribute('href')!, `https://webview-native-ui.com${route}`);
        if (
          url.origin !== 'https://webview-native-ui.com' ||
          (!ids.some((id) => url.pathname.includes(`/projects/${id}/docs/`)) &&
            !url.pathname.endsWith('/standard-setup'))
        )
          continue;
        assert.ok(
          url.pathname.startsWith(`${prefix}/projects/`) ||
            url.pathname === `${prefix}/standard-setup`,
          `${route}: wrong locale ${url.href}`,
        );
        const target = documents.get(url.pathname.replace(/\/$/, ''));
        assert.ok(target, `${route}: missing guide ${url.href}`);
        if (url.hash) {
          const id = url.hash.slice(1);
          assert.ok(
            target.getElementById(id) || target.getElementById(decodeURIComponent(id)),
            `${route}: missing heading ${url.href}`,
          );
        }
      }
    }
  }
});

test('places locale-specific static 404 pages in the browser output', async () => {
  for (const locale of PUBLISHED_DOCS_LOCALES) {
    const root = join('dist/docs/browser', locale.subPath);
    const html = await readFile(join(root, '404.html'), 'utf8');
    assert.match(html, new RegExp(`<html lang="${locale.code}">`));
    for (const nested of DOCS_LOCALES.filter(({ subPath }) => subPath)) {
      if (locale.subPath || !nested.published) {
        await assert.rejects(access(join(root, nested.subPath)), { code: 'ENOENT' });
      }
    }
  }
});

test('every locale renders all public sponsors in support and the footer', async () => {
  for (const { subPath } of PUBLISHED_DOCS_LOCALES) {
    const root = join('dist/docs/browser', subPath);
    for (const page of ['index.html', 'support/index.html']) {
      const html = await readFile(join(root, page), 'utf8');
      const doc = new JSDOM(html).window.document;
      const footer = [
        ...doc.querySelectorAll<HTMLAnchorElement>('app-footer-sponsors .sponsors__person'),
      ];
      assert.deepEqual(
        footer.map((link) => link.href),
        CURRENT_SPONSORS.map((sponsor) => sponsor.profileUrl),
      );
      assert.doesNotMatch(html, /monthlyPriceInDollars/);
      if (page.startsWith('support')) {
        for (const [id, sponsors] of [
          ['current', CURRENT_SPONSORS],
          ['past', PAST_SPONSORS],
        ] as const) {
          const links = [
            ...doc.querySelectorAll<HTMLAnchorElement>(
              `[aria-labelledby="${id}-sponsors-heading"] li a`,
            ),
          ];
          assert.deepEqual(
            links.map((link) => link.href),
            sponsors.map((sponsor) => sponsor.profileUrl),
          );
        }
      }
    }
  }
});

test('Japanese home prerender uses slashless canonical SEO URLs and clear site navigation', async () => {
  const html = await readFile(
    new URL('../dist/docs/browser/ja/index.html', import.meta.url),
    'utf8',
  );
  assert.match(html, /rel="canonical" href="https:\/\/webview-native-ui\.com\/ja"/);
  assert.match(html, /property="og:url" content="https:\/\/webview-native-ui\.com\/ja"/);
  assert.match(html, /hreflang="ja" href="https:\/\/webview-native-ui\.com\/ja"/);
  assert.doesNotMatch(html, /rel="canonical" href="https:\/\/webview-native-ui\.com\/ja\/"/);
  assert.doesNotMatch(html, /property="og:url" content="https:\/\/webview-native-ui\.com\/ja\/"/);
  assert.doesNotMatch(html, /hreflang="ja" href="https:\/\/webview-native-ui\.com\/ja\/"/);
  assert.match(html, /<a(?=[^>]*\bclass="docs-brand[^"]*")(?=[^>]*\bhref="\/ja")[^>]*>/);
  assert.doesNotMatch(html, /<a[^>]*href="https:\/\/rdlabo\.dev\/"[^>]*target="_blank"[^>]*>/);
  assert.match(html, /class="docs-home-link[^"]*"[^>]*href="\/ja"/);
  assert.match(html, />docs</);
  assert.match(html, /(?:href="\/ja"[^>]*aria-current="page"|aria-current="page"[^>]*href="\/ja")/);
  assert.match(html, /data-rdlabo-json-ld/);
  assert.match(html, /"url":"https:\/\/webview-native-ui\.com\/ja"/);
  assert.match(html, /"inLanguage":"ja"/);
  assert.match(html, /"@type":"WebPage"/);
  assert.match(html, /"@id":"https:\/\/webview-native-ui\.com\/#website"/);
});

test('prerendered docs mark current location and hide empty search hosts', async () => {
  const [home, support, landing, docPage, japaneseLanding] = await Promise.all([
    readFile(new URL('../dist/docs/browser/index.html', import.meta.url), 'utf8'),
    readFile(new URL('../dist/docs/browser/support/index.html', import.meta.url), 'utf8'),
    readFile(
      new URL('../dist/docs/browser/projects/ionic-theme-md3/index.html', import.meta.url),
      'utf8',
    ),
    readFile(
      new URL(
        '../dist/docs/browser/projects/ionic-theme-md3/docs/migration/index.html',
        import.meta.url,
      ),
      'utf8',
    ),
    readFile(
      new URL('../dist/docs/browser/ja/projects/ionic-theme-md3/index.html', import.meta.url),
      'utf8',
    ),
  ]);

  assert.match(home, /(?:href="\/"[^>]*aria-current="page"|aria-current="page"[^>]*href="\/")/);
  assert.match(
    support,
    /(?:href="\/support"[^>]*aria-current="page"|aria-current="page"[^>]*href="\/support")/,
  );
  assert.match(
    landing,
    /(?:href="\/projects\/ionic-theme-md3"[^>]*aria-current="page"|aria-current="page"[^>]*href="\/projects\/ionic-theme-md3")/,
  );
  assert.match(
    docPage,
    /(?:href="\/projects\/ionic-theme-md3\/docs\/migration"[^>]*aria-current="page"|aria-current="page"[^>]*href="\/projects\/ionic-theme-md3\/docs\/migration")/,
  );
  assert.doesNotMatch(
    docPage,
    /href="\/projects\/ionic-theme-md3"(?![^>]*\/docs\/)[^>]*aria-current="page"|aria-current="page"[^>]*href="\/projects\/ionic-theme-md3"(?![^>]*\/docs\/)/,
  );
  assert.match(japaneseLanding, /関連記事/);
  assert.match(japaneseLanding, /related-article-lang[^>]*>英語</);
  assert.match(japaneseLanding, /lang="en"/);
  assert.doesNotMatch(landing, /関連記事/);
  const landingDom = new JSDOM(landing);
  assert.equal(landingDom.window.document.querySelector('.related-article-lang'), null);
  landingDom.window.close();

  const docsStyles = await readFile(
    new URL('../projects/docs/src/styles.css', import.meta.url),
    'utf8',
  );
  assert.match(docsStyles, /pagefind-modal-trigger\.docs-search:empty\s*\{\s*display:\s*none;/);
});

test('prerendered docs shell stays layout-neutral before bootstrap', async () => {
  const html = await readFile(new URL('../dist/docs/browser/index.html', import.meta.url), 'utf8');
  assert.match(html, /data-rdlabo-json-ld/);
  assert.match(html, /"@type":"WebSite"/);
  assert.match(html, /"url":"https:\/\/webview-native-ui\.com\/"/);
  const shell = html.match(/<div\b[^>]*\bclass="[^"]*\bdocs-shell\b[^"]*"[^>]*>/)?.[0];
  assert.ok(shell, 'docs-shell must be present in prerendered index.html');
  assert.doesNotMatch(shell, /\blayout-ready\b/);
  assert.match(shell, /lg:grid-cols-\[304px_minmax\(0,1fr\)\]/);

  const toggle = html.match(/<button\b[^>]*\baria-controls="docs-sidebar"[^>]*>/)?.[0];
  assert.ok(toggle, 'sidebar toggle must be present in prerendered index.html');
  assert.doesNotMatch(toggle, /\baria-expanded\b/);

  const sidebar = html.match(/<aside\b[^>]*\bid="docs-sidebar"[^>]*>/)?.[0];
  assert.ok(sidebar, 'docs-sidebar must be present in prerendered index.html');
  assert.match(sidebar, /lg:translate-x-0/);
  assert.doesNotMatch(sidebar, /\binert\b/);

  const css = await readFile(new URL('../projects/docs/src/app/app.css', import.meta.url), 'utf8');
  assert.match(
    css,
    /@media\s*\(\s*max-width:\s*1023px\s*\)[\s\S]*?\.docs-shell:not\(\.layout-ready\)\s+#docs-sidebar\s*\{[\s\S]*?visibility:\s*hidden;[\s\S]*?transform:\s*translateX\(-100%\);/,
  );
});

test('prerendered docs pages include breadcrumb JSON-LD with canonical HTTPS item URLs', async () => {
  const [docsPage, support] = await Promise.all([
    readFile(
      new URL(
        '../dist/docs/browser/projects/capacitor-native-ui/docs/readme/index.html',
        import.meta.url,
      ),
      'utf8',
    ),
    readFile(new URL('../dist/docs/browser/support/index.html', import.meta.url), 'utf8'),
  ]);

  assert.match(docsPage, /"@type":"BreadcrumbList"/);
  assert.match(docsPage, /"item":"https:\/\/webview-native-ui\.com\/"/);
  assert.match(
    docsPage,
    /"item":"https:\/\/webview-native-ui\.com\/projects\/capacitor-native-ui"/,
  );
  assert.match(
    docsPage,
    /"item":"https:\/\/webview-native-ui\.com\/projects\/capacitor-native-ui\/docs\/readme"/,
  );

  assert.match(support, /"@type":"BreadcrumbList"/);
  assert.match(support, /"item":"https:\/\/webview-native-ui\.com\/support"/);
});

test('visible docs breadcrumbs use canonical locale home paths', async () => {
  const [english, japanese] = await Promise.all([
    readFile(
      new URL(
        '../dist/docs/browser/projects/ionic-theme-md3/docs/migration/index.html',
        import.meta.url,
      ),
      'utf8',
    ),
    readFile(
      new URL(
        '../dist/docs/browser/ja/projects/ionic-theme-md3/docs/migration/index.html',
        import.meta.url,
      ),
      'utf8',
    ),
  ]);
  const englishBreadcrumb = english.match(
    /<nav[^>]*aria-label="Breadcrumb"[^>]*>[\s\S]*?<\/nav>/,
  )?.[0];
  const japaneseBreadcrumb = japanese.match(
    /<nav[^>]*aria-label="パンくずリスト"[^>]*>[\s\S]*?<\/nav>/,
  )?.[0];
  assert.ok(englishBreadcrumb);
  assert.ok(japaneseBreadcrumb);
  assert.match(englishBreadcrumb, /href="\/"/);
  assert.match(japaneseBreadcrumb, /href="\/ja"/);
  assert.doesNotMatch(japaneseBreadcrumb, /href="\/ja\/"/);
});

test('prerendered locales include reusable hydration data', async () => {
  const route = '/projects/capacitor-native-ui/docs/setup';
  const nestedRoute = '/projects/webview-native-ui-engine/docs/getting-started/capacitor';
  const pages = await Promise.all(
    PUBLISHED_DOCS_LOCALES.flatMap(({ subPath }) => {
      const prefix = subPath ? `${subPath}/` : '';
      return [
        [`${prefix}index.html`, '/'],
        [`${prefix}${route.slice(1)}/index.html`, route],
        [`${prefix}${nestedRoute.slice(1)}/index.html`, nestedRoute],
      ];
    }).map(async ([path, initialUrl]) => ({
      html: await readFile(new URL(`../dist/docs/browser/${path}`, import.meta.url), 'utf8'),
      initialUrl,
    })),
  );

  for (const { html, initialUrl } of pages) {
    assert.doesNotMatch(html, /\bngskiphydration\b/);
    assert.match(html, /\bngh="/);

    const serializedState = html.match(
      /<script id="ng-state" type="application\/json">([^<]+)<\/script>/,
    )?.[1];
    assert.ok(serializedState, 'prerendered page must include Angular hydration state');
    const state = JSON.parse(serializedState) as {
      __nghData__?: unknown[];
      'rdlabo-docs-initial-url'?: string;
    };
    const hydrationData = state.__nghData__;
    assert.ok(hydrationData?.length, 'Angular hydration state must include reusable views');
    assert.equal(state['rdlabo-docs-initial-url'], initialUrl);
  }
});

test('prerenders the official Japanese component article with its shared live demos', async () => {
  const html = await readFile('dist/docs/browser/ja/components/action-sheet/index.html', 'utf8');
  const { window } = new JSDOM(html);
  try {
    const article = window.document.querySelector('article')!;
    assert.equal(article.closest('[lang]')?.getAttribute('lang'), 'ja');
    assert.match(article.querySelector('#properties')!.textContent!, /プロパティ/);
    assert.match(article.textContent!, /アクションシート/);
    assert.equal(article.querySelectorAll('app-ionic-component-demo').length, 6);
    assert.equal(
      window.document.querySelector('.source-note a')?.getAttribute('href'),
      'https://ionicframework.com/docs/ja/api/action-sheet',
    );
  } finally {
    window.close();
  }
});

test('includes the Ionic directory and every component in each localized sitemap section', async () => {
  const xml = await readFile('dist/docs/browser/sitemap.xml', 'utf8');
  const urls = new Set(Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]));
  for (const { code } of PUBLISHED_DOCS_LOCALES) {
    const root = 'https://webview-native-ui.com' + docsLocalePrefix(code) + '/components';
    assert.ok(urls.has(root), root);
    for (const { slug } of ionicComponents) {
      assert.ok(urls.has(root + '/' + slug), code + ': ' + slug);
    }
  }
});

test('builds bounded search indexes for every published language with the component UI', async () => {
  const searchDirectory = new URL('../dist/docs/browser/pagefind/', import.meta.url);
  const files = await readdir(searchDirectory, { recursive: true });
  assert.ok(files.includes('pagefind-component-ui.js'));
  assert.ok(files.includes('pagefind-component-ui.css'));
  const canonicalPages = PROJECTS_EN.filter((project) => !project.hostedUrl).reduce(
    (count, project) => count + 1 + project.pages.length,
    4 + GUIDE_CHAPTERS.length + ionicComponents.length, // Home, setup, support, component index and articles.
  );
  for (const { code } of PUBLISHED_DOCS_LOCALES) {
    assert.ok(
      files.some((file) => new RegExp(`^pagefind\\.${code}_.+\\.pf_meta$`).test(file)),
      code,
    );
    assert.equal(
      files.filter((file) => new RegExp(`^fragment/${code}_.+\\.pf_fragment$`).test(file)).length,
      canonicalPages,
      `${code} search index must contain only canonical pages`,
    );
  }
  const indexedNativeUiPages = new Map<
    string,
    { content: string; filters: Record<string, string[]>; meta?: { image?: string } }
  >();
  for (const file of files.filter(
    (file) => file.startsWith('fragment/') && file.endsWith('.pf_fragment'),
  )) {
    const json = gunzipSync(await readFile(join(searchDirectory.pathname, file)))
      .toString('utf8')
      .replace(/^pagefind_dcd/, '');
    const fragment = JSON.parse(json) as {
      url: string;
      content: string;
      filters: Record<string, string[]>;
    };
    if (/\/projects\/capacitor-native-ui(?:\/docs\/setup)?\/$/.test(fragment.url))
      indexedNativeUiPages.set(fragment.url, fragment);
  }
  for (const { subPath, code } of PUBLISHED_DOCS_LOCALES) {
    for (const page of ['', '/docs/setup']) {
      const prefix = subPath ? `${subPath}/` : '';
      const html = await readFile(
        `dist/docs/browser/${prefix}projects/capacitor-native-ui${page}/index.html`,
        'utf8',
      );
      const dom = new JSDOM(html);
      const config = dom.window.document.querySelector('pagefind-config');
      const trigger = dom.window.document.querySelector('pagefind-modal-trigger');
      assert.equal(config?.getAttribute('lang'), code);
      assert.ok(trigger && config && !!(config.compareDocumentPosition(trigger) & 4));
      const indexed = indexedNativeUiPages.get(`/${prefix}projects/capacitor-native-ui${page}/`);
      assert.ok(indexed, `${prefix}${page}: indexed canonical page`);
      assert.deepEqual(indexed.filters['project'], ['capacitor-native-ui']);
      assert.deepEqual(indexed.filters['category'], ['plugins']);
      const sponsorAvatars = Array.from(
        dom.window.document.querySelectorAll('app-footer-sponsors img'),
        (image) => image.getAttribute('src'),
      );
      assert.ok(
        !sponsorAvatars.includes(indexed.meta?.image ?? ''),
        `${prefix}${page}: sponsor avatars must not become document search thumbnails`,
      );
      assert.doesNotMatch(
        indexed.content,
        /category:plugins/,
        `${prefix}${page}: filter metadata must not pollute searchable content or excerpts`,
      );
      dom.window.close();
    }
  }
  const sizes = await Promise.all(
    files.map(async (file) => {
      const entry = await stat(join(searchDirectory.pathname, file));
      return entry.isFile() ? entry.size : 0;
    }),
  );
  assert.ok(
    sizes.reduce((total, size) => total + size, 0) <
      1.525 * PUBLISHED_DOCS_LOCALES.length * 1024 * 1024,
    'Search bundle must stay within its per-language size budget',
  );
});

test('ships the WebView Native UI brand in all published languages and static 404 pages', async () => {
  for (const { code, subPath } of PUBLISHED_DOCS_LOCALES) {
    const prefix = subPath ? `/${subPath}` : '';
    const root = join('dist/docs/browser', subPath);
    const home = new JSDOM(await readFile(join(root, 'index.html'), 'utf8'));
    assert.ok(home.window.document.title.includes('WebView Native UI'), code);
    assert.doesNotMatch(home.window.document.title, /Cloudflare|rdlabo/);
    const brand = home.window.document.querySelector<HTMLAnchorElement>('.docs-brand')!;
    assert.equal(brand.getAttribute('href'), prefix || '/');
    assert.equal(
      brand.querySelector('img')?.getAttribute('src'),
      '/assets/brand/webview-native-ui.svg',
    );
    assert.equal(
      home.window.document.querySelector('link[rel="icon"]')?.getAttribute('href'),
      '/assets/brand/webview-native-ui.svg',
    );
    assert.ok(
      home.window.document.querySelector('footer')?.textContent?.includes('WebView Native UI'),
      code,
    );
    assert.doesNotMatch(
      home.window.document.querySelector('footer')?.textContent ?? '',
      /rdlabo\.dev|association|一般社団法人/,
    );
    const missing = new JSDOM(await readFile(join(root, '404.html'), 'utf8'));
    assert.ok(missing.window.document.title.includes('WebView Native UI'), code);
    assert.equal(
      missing.window.document.querySelector('img')?.getAttribute('src'),
      '/assets/brand/webview-native-ui.svg',
    );
    home.window.close();
    missing.window.close();
  }
});

test('the portal owns combined setup while plugin guides keep feature boundaries', async () => {
  for (const { code, subPath } of PUBLISHED_DOCS_LOCALES) {
    const prefix = subPath ? `/${subPath}` : '';
    const read = async (path: string) =>
      new JSDOM(await readFile(`dist/docs/browser${prefix}${path}/index.html`, 'utf8')).window
        .document;
    const guide = await read('/standard-setup');
    const article = guide.querySelector('article')!;
    for (const name of [
      'enableDynamicColors',
      'enableNativeUI',
      'layoutChange',
      'md3ThemeConfig',
      'ios27ThemeConfig',
    ])
      assert.ok(article.textContent?.includes(name), `${code}: ${name}`);
    assert.ok(
      guide.querySelector(
        `a[href="https://github.com/webview-native-ui/docs/edit/main/projects/docs/src/guides/${code}/standard-setup.md"]`,
      ),
    );
    const single = await read('/projects/capacitor-native-ui/docs/setup');
    assert.ok(single.querySelector('article')?.textContent?.includes('enableNativeUI'));
    assert.ok(!single.querySelector('article')?.textContent?.includes('enableDynamicColors'));
    const entry = await read('/projects/capacitor-native-ui/docs/readme');
    assert.ok(entry.querySelector(`article a[href="${prefix}/standard-setup"]`));
    const home = await read('');
    assert.ok(home.querySelector(`main a[href="${prefix}/standard-setup"]`));
    const selector = home.querySelector('#choose-setup')!;
    assert.ok(selector);
    for (const path of [
      'ionic-theme-ios26/docs/setup',
      'ionic-theme-ios27/docs/setup',
      'ionic-theme-md3/docs/setup',
      'capacitor-native-ui/docs/ionic-vertical-bars',
      'capacitor-native-ui/docs/framework-independent',
    ])
      assert.ok(selector.querySelector(`a[href="${prefix}/projects/${path}"]`), `${code}: ${path}`);
    assert.ok(!selector.querySelector(`a[href="${prefix}/guides/appearance"]`));
    for (const theme of ['ios26', 'ios27', 'md3']) {
      const setup = await read(`/projects/ionic-theme-${theme}/docs/setup`);
      assert.ok(
        !Array.from(setup.querySelectorAll('pre code')).some((node) =>
          /npm install.*capacitor-foldable/.test(node.textContent ?? ''),
        ),
      );
    }
  }
});

test('shared guides lead from the complete setup to localized package details', async () => {
  for (const { code, subPath } of PUBLISHED_DOCS_LOCALES) {
    const prefix = subPath ? `/${subPath}` : '';
    const read = async (path: string) =>
      new JSDOM(await readFile(`dist/docs/browser${path || '/'}/index.html`, 'utf8')).window
        .document;
    const home = await read(prefix);
    assert.ok(home.querySelector('main .guide-chapters'));
    assert.ok(home.querySelector('main #packages'));
    assert.deepEqual(
      [...home.querySelectorAll('.guide-chapters a')].map((a) => a.getAttribute('href')),
      [
        `${prefix}/guides/special-markup`,
        `${prefix}/guides/appearance`,
        `${prefix}/guides/extensions`,
      ],
    );
    assert.ok(home.querySelector(`.support-navigation a[href="${prefix}/support"]`));
    assert.equal(home.querySelector('.guide-navigation a[href$="/support"]'), null);
    const setup = await read(`${prefix}/standard-setup`);
    assert.ok(setup.getElementById('verify-installation'));
    const redirects = await readFile('projects/docs/public/_redirects', 'utf8');
    for (const obsolete of ['native-ui', 'device-layout']) {
      assert.equal(home.querySelector(`a[href="${prefix}/guides/${obsolete}"]`), null);
      assert.ok(
        redirects.includes(
          `${prefix}/guides/${obsolete} https://webview-native-ui.com${prefix}/standard-setup#verify-installation 301`,
        ),
      );
    }
    assert.equal(home.querySelectorAll('.guide-chapters a[href$="/migration"]').length, 0);
    assert.ok(
      home.querySelector(
        `section[aria-labelledby="installation-navigation-title"] a[href="${prefix}/projects/cordova-native-ui/docs/readme"]`,
      ),
    );
    assert.ok(
      home.querySelector(
        'section[aria-labelledby="migration-navigation-title"] a[href$="/migration"]',
      ),
    );
    assert.deepEqual(
      [...home.querySelectorAll('section[aria-labelledby="migration-navigation-title"] a')].map(
        (link) => link.getAttribute('href'),
      ),
      [`${prefix}/guides/migrations`, `${prefix}/guides/migration`],
    );
    assert.ok(home.querySelector('#installation-navigation-title'));
    assert.ok(home.querySelector('#task-navigation-title'));
    assert.ok(home.querySelector('#migration-navigation-title'));
    assert.ok(!home.querySelector('main .eyebrow')?.textContent?.match(/^0[123]$/));
    for (const chapter of GUIDE_CHAPTERS) {
      const path = `${prefix}/guides/${chapter.id}`;
      assert.equal(Boolean(home.querySelector(`main a[href="${path}"]`)), chapter.kind === 'task');
      const doc = await read(path);
      assert.equal(doc.querySelector('h1')?.textContent, chapter.title[code]);
      assert.equal(
        doc.querySelector('link[rel="canonical"]')?.getAttribute('href'),
        `https://webview-native-ui.com${path}`,
      );
      assert.ok(doc.querySelector(`.guide-navigation a[href="${path}"][aria-current="page"]`));
      if (chapter.kind === 'task') {
        assert.ok(doc.querySelector(`main a[href="${prefix}/standard-setup"]`));
      }
      for (const link of doc.querySelectorAll<HTMLAnchorElement>('main a[href]')) {
        const url = new URL(link.getAttribute('href')!, 'https://webview-native-ui.com');
        if (url.origin !== 'https://webview-native-ui.com') continue;
        assert.ok(
          !subPath || url.pathname === prefix || url.pathname.startsWith(`${prefix}/`),
          `${path}: locale lost ${url.pathname}`,
        );
        const target = await read(url.pathname);
        if (url.hash)
          assert.ok(
            target.getElementById(url.hash.slice(1)) ||
              target.getElementById(decodeURIComponent(url.hash.slice(1))),
            `${path}: ${url.href}`,
          );
      }
    }
    for (const chapter of GUIDE_CHAPTERS) {
      const page = await read(`${prefix}/guides/${chapter.id}`);
      if (chapter.id === 'migrations') {
        for (const heading of page.querySelectorAll('article h2[id]')) {
          assert.match(heading.textContent ?? '', /Capacitor.*\d+.*\d+/);
        }
        assert.match(
          page.querySelector('article')?.textContent ?? '',
          /npm uninstall @rdlabo\/capacitor-native-ui\s+npm install @webview-native-ui\/capacitor-plugin@9\b/,
        );
      } else {
        assert.ok(page.querySelectorAll('article h2[id]').length >= 4);
        assert.ok(page.querySelectorAll('article pre code').length >= 2);
      }
      assert.ok(page.querySelector('.setup-toc a'));
    }
    const deepLink = await read(`${prefix}/projects/capacitor-native-ui/docs/configuration`);
    assert.ok(deepLink.querySelector(`app-guide-context a[href="${prefix || '/'}#choose-setup"]`));
  }
});

test('home showcases real app screens and preserves navigation in every locale', async () => {
  for (const { subPath } of PUBLISHED_DOCS_LOCALES) {
    const html = await readFile(join('dist/docs/browser', subPath, 'index.html'), 'utf8');
    const doc = new JSDOM(html).window.document;
    const previews = [...doc.querySelectorAll('main iframe')];
    assert.deepEqual(
      previews.map((frame) => frame.getAttribute('src')),
      ['/assets/theme-preview/index.html#ios', '/assets/theme-preview/index.html#md'],
    );
    for (const file of ['index.html', 'controls.js', 'ios.css', 'md.css']) {
      await access(join('dist/docs/browser/assets/theme-preview', file));
    }
    const images = [...doc.querySelectorAll<HTMLImageElement>('.app-showcase img')];
    assert.equal(images.length, 2);
    for (const image of images) {
      assert.ok(image.alt.length > 20);
      await access(join('dist/docs/browser', image.getAttribute('src')!));
    }
    assert.equal(doc.querySelectorAll('main .category-nav a').length, 3);
    assert.equal(doc.querySelectorAll('#category-plugins .catalog-card').length, 2);
    for (const anchor of [
      'theme-preview-title',
      'theme-demos',
      'category-capacitor-plugins',
      'category-cordova-plugins',
    ])
      assert.ok(doc.getElementById(anchor));
  }
});

test('every recorded source-site redirect retains its destination after docs restructuring', async () => {
  const inventory = JSON.parse(await readFile('migration/redirect-inventory.json', 'utf8')) as {
    routes: { source: string; destination: string }[];
  };
  const redirects = new Map(
    (await readFile('projects/docs/public/_redirects', 'utf8'))
      .split('\n')
      .filter((line) => line.startsWith('/'))
      .map((line) => {
        const [source, destination] = line.split(/\s+/);
        return [source, new URL(destination, 'https://webview-native-ui.com').pathname];
      }),
  );
  assert.equal(inventory.routes.length, 332);
  assert.equal(new Set(inventory.routes.map(({ source }) => source)).size, 332);
  for (const { source, destination } of inventory.routes) {
    let target = destination;
    const visited = new Set<string>();
    while (redirects.has(target)) {
      assert.ok(!visited.has(target), `redirect loop from ${source}`);
      visited.add(target);
      target = redirects.get(target)!;
    }
    await access(join('dist/docs/browser', target, 'index.html'));
    if (source !== destination) assert.equal(redirects.get(source), destination, source);
  }
});

test('ships free Markdown for localized project, guide and component routes', async () => {
  const routes = new Set<string>(
    JSON.parse(await readFile('workers/generated/markdown-routes.json', 'utf8')),
  );
  for (const { subPath } of PUBLISHED_DOCS_LOCALES) {
    const prefix = subPath ? '/' + subPath : '';
    for (const path of [
      '',
      '/support',
      '/guides/migrations',
      '/projects/capacitor-native-ui',
      '/components/button',
    ]) {
      const route = prefix + path || '/';
      assert.ok(routes.has(route), route);
      const markdown = await readFile(join('dist/docs/browser', route, 'index.md'), 'utf8');
      assert.match(markdown, /^---\ntitle: /, route);
      assert.match(markdown, /^# \S/m, route);
      const html = await readFile(join('dist/docs/browser', route, 'index.html'), 'utf8');
      assert.equal(
        /```json\n[\s\S]+\n```\n$/.test(markdown),
        html.includes('type="application/ld+json"'),
        route,
      );
    }
    assert.ok(!routes.has(prefix + '/not-found'));
    assert.ok(!routes.has(prefix + '/capacitor-native-ui'));
  }
});
