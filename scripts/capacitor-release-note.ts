import type { DocsLocale } from '../shared/docs-locales';

const notes: Record<DocsLocale, string> = {
  en: '**Note:** Once the dependencies support Capacitor 9, we’ll integrate those versions and publish the Capacitor 9 release on npm with the `latest` tag.',
  ja: '**注記**　依存パッケージの Capacitor 9 対応が完了次第、その対応版を取り込み、npm の `latest` タグでリリースします。',
  fr: '**Note :** Dès que les dépendances prendront en charge Capacitor 9, nous intégrerons leurs versions compatibles et publierons la version pour Capacitor 9 sur npm avec le tag `latest`.',
  de: '**Hinweis:** Sobald die Abhängigkeiten Capacitor 9 unterstützen, übernehmen wir die kompatiblen Versionen und veröffentlichen die Ausgabe für Capacitor 9 auf npm mit dem Tag `latest`.',
  es: '**Nota:** Cuando las dependencias sean compatibles con Capacitor 9, incorporaremos esas versiones y publicaremos la actualización en npm con la etiqueta `latest`.',
  zh: '**说明**　待依赖包支持 Capacitor 9 后，我们会集成兼容版本，并在 npm 上以 `latest` 标签发布。',
};

export function addCapacitorReleaseNote(markdown: string, locale: DocsLocale): string {
  return markdown.replace(
    /^([ \t]*)```(?:sh|bash|shell)\s*?\n([\s\S]*?)^\1```[ \t]*$/gm,
    (block, indent, commands) => {
      if (
        !/^\s*npm (?:i|install)\s/m.test(commands) ||
        !/@(?:webview-native-ui\/capacitor-plugin|rdlabo\/ionic-theme-ios27)@next\b/.test(commands)
      )
        return block;
      return `${block}\n\n${indent}> ${notes[locale]}`;
    },
  );
}
