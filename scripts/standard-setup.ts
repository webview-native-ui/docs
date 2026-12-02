import { addCapacitorReleaseNote } from './capacitor-release-note';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import fm from 'front-matter';
import markdownToHtml from 'zenn-markdown-html';
import { JSDOM } from 'jsdom';
import { format } from 'prettier';
import { PUBLISHED_DOCS_LOCALES } from '../shared/docs-locales';
import { GUIDE_CHAPTERS } from '../shared/guide-navigation';
import { localizedPublicPath } from '../projects/docs/src/app/locale-path';
import { assertReviewedDocsTranslation } from './docs-translation-review';
import { enforceGeneratedHtmlPolicy } from './html-policy';
import { preserveSourceHeadingLinks } from './localized-heading-anchors';
import { addHeadingAliases } from './markdown-headings';

interface GuideContent {
  title: string;
  description: string;
  html?: string;
  headings: { id: string; text: string }[];
  editUrl: string;
  previewSections?: {
    intro: string;
    code: string;
    label: string;
    tallPreview?: boolean;
    themes: 'all' | 'ios' | 'ios26' | 'md';
  }[];
}

async function renderGuide(root: string, slug: string): Promise<Record<string, GuideContent>> {
  const english = await readFile(join(root, `projects/docs/src/guides/en/${slug}.md`), 'utf8');
  const guides: Record<string, GuideContent> = {};
  let englishHtml = '';
  for (const { code } of PUBLISHED_DOCS_LOCALES) {
    const source = `projects/docs/src/guides/${code}/${slug}.md`;
    const raw = await readFile(join(root, source), 'utf8');
    if (code !== 'en') assertReviewedDocsTranslation(english, raw, source);
    const parsed = fm<{
      headingAliases?: Record<string, string>;
      md3OnlyHeadings?: string[];
      ios26OnlyHeadings?: string[];
      iosOnlyHeadings?: string[];
    }>(raw);
    const body = addCapacitorReleaseNote(parsed.body.trim(), code);
    const title = body.match(/^# (.+)$/m)?.[1];
    if (!title) throw new Error(`${source}: title is required`);
    const content = body.replace(/^# .+\n/, '').trim();
    const description = content.split('\n\n')[0];
    const document = new JSDOM(await markdownToHtml(content.slice(description.length).trim()))
      .window.document;
    addHeadingAliases(document, parsed.attributes.headingAliases, source);
    for (const link of document.querySelectorAll('a[href]')) {
      const href = link.getAttribute('href')!;
      if (href.startsWith('#')) {
        const path = slug === 'standard-setup' ? '/standard-setup' : `/guides/${slug}`;
        link.setAttribute('href', `${localizedPublicPath(code, path)}${href}`);
      } else if (href.startsWith('/') && !href.startsWith('//')) {
        link.setAttribute('href', localizedPublicPath(code, href));
      }
    }
    let html = enforceGeneratedHtmlPolicy(document.body.innerHTML, source);
    if (code === 'en') englishHtml = html;
    else html = preserveSourceHeadingLinks(englishHtml, html, source);
    const article = JSDOM.fragment(html);
    const previewSections = [];
    if (slug === 'special-markup') {
      let intro = '';
      let label = '';
      for (const node of article.children) {
        if (node.matches('h2')) label = node.textContent.trim();
        if (node.matches('pre') || node.querySelector('pre')) {
          previewSections.push({
            intro,
            code: node.outerHTML,
            ...(/<ion-(?:alert\b|action-sheet\b|header\b[^>]*\bcollapse="condense")/.test(
              node.textContent,
            )
              ? { tallPreview: true }
              : {}),
            label,
            themes: parsed.attributes.md3OnlyHeadings?.includes(label)
              ? ('md' as const)
              : parsed.attributes.ios26OnlyHeadings?.includes(label)
                ? ('ios26' as const)
                : parsed.attributes.iosOnlyHeadings?.includes(label)
                  ? ('ios' as const)
                  : ('all' as const),
          });
          intro = '';
        } else {
          intro += node.outerHTML;
        }
      }
      if (intro) previewSections.at(-1)!.code += intro;
    }
    guides[code] = {
      ...(previewSections.length ? { previewSections } : {}),
      title,
      description,
      ...(previewSections.length ? {} : { html }),
      headings: Array.from(JSDOM.fragment(html).querySelectorAll('h2[id]')).map((heading) => ({
        id: heading.id,
        text: heading.textContent?.trim() ?? '',
      })),
      editUrl: `https://github.com/webview-native-ui/docs/edit/main/${source}`,
    };
  }
  return guides;
}

/** Setup and task tutorials belong to the portal rather than any single package. */
export async function generateStandardSetup(root: string) {
  const setup = await renderGuide(root, 'standard-setup');
  const chapters: Record<string, Record<string, GuideContent>> = {};
  for (const chapter of GUIDE_CHAPTERS) {
    const rendered = await renderGuide(root, chapter.id);
    for (const { code } of PUBLISHED_DOCS_LOCALES) {
      if (rendered[code].title !== chapter.title[code])
        throw new Error(`guides/${code}/${chapter.id}: title must match navigation`);
    }
    chapters[chapter.id] = rendered;
  }
  const output = join(root, 'projects/docs/src/app/generated');
  const writeModule = async (file: string, source: string) => {
    await writeFile(
      join(output, file),
      await format(`// Generated by scripts/generate-docs.ts. Do not edit.\n${source}\n`, {
        parser: 'typescript',
        singleQuote: true,
        printWidth: 100,
      }),
    );
  };
  await writeModule(
    'standard-setup.generated.ts',
    `export const STANDARD_SETUP = ${JSON.stringify(setup)} as const;`,
  );
  await mkdir(join(output, 'guides'), { recursive: true });
  const loaders = [];
  for (const { code } of PUBLISHED_DOCS_LOCALES) {
    const guides = Object.fromEntries(GUIDE_CHAPTERS.map(({ id }) => [id, chapters[id][code]]));
    await writeModule(
      `guides/${code}.generated.ts`,
      `export const guides = ${JSON.stringify(guides)} as const;`,
    );
    loaders.push(
      `${code}: () => import('./guides/${code}.generated').then(module => module.guides)`,
    );
  }
  await writeModule(
    'guide-content.generated.ts',
    `export const guideLoaders = { ${loaders.join(',\n')} } as const;`,
  );
}
