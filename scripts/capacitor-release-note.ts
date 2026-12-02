import type { DocsLocale } from '../shared/docs-locales';

const notes: Record<DocsLocale, string> = {
  en: '**Note:** The iOS 27 theme is available on npm under the `next` tag.',
  ja: '**注記**　iOS 27 テーマは npm の `next` タグで公開しています。',
  fr: '**Note :** Le thème iOS 27 est disponible sur npm avec le tag `next`.',
  de: '**Hinweis:** Das iOS-27-Theme ist auf npm unter dem Tag `next` verfügbar.',
  es: '**Nota:** El tema de iOS 27 está disponible en npm con la etiqueta `next`.',
  zh: '**说明**　iOS 27 主题使用 npm 的 `next` 标签发布。',
};

export function addCapacitorReleaseNote(markdown: string, locale: DocsLocale): string {
  return markdown.replace(
    /^([ \t]*)```(?:sh|bash|shell)\s*?\n([\s\S]*?)^\1```[ \t]*$/gm,
    (block, indent, commands) => {
      if (
        !/^\s*npm (?:i|install)\s/m.test(commands) ||
        !/@rdlabo\/ionic-theme-ios27@next\b/.test(commands)
      )
        return block;
      return `${block}\n\n${indent}> ${notes[locale]}`;
    },
  );
}
