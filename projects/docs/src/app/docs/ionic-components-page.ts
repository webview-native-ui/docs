import { Component, computed, effect, inject, LOCALE_ID, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catalog, revision } from '../generated/ionic-components/catalog';
import { catalog as japaneseCatalog, revision as japaneseRevision } from '../generated/ionic-components/ja/catalog';
import directory from '../generated/ionic-components/directory.json';
import japaneseDirectory from '../generated/ionic-components/ja/directory.json';
import { localizedPublicPath } from '../locale-path';
import { IonicComponentDemo, type IonicDemo } from './ionic-component-demo';
import { docsBreadcrumbStructuredData } from './seo-json-ld';
import { SeoService } from './seo.service';

import { IonicArticleTabs, type ArticleTabs } from './ionic-article-tabs';

type Block = ArticleTabs | IonicDemo | {kind:'html';html:string} | {kind:'heading';id:string;level:number;text:string};

@Component({
  imports: [IonicComponentDemo, IonicArticleTabs, RouterLink, NgTemplateOutlet],
  styleUrls: ['./guide-article.css','./ionic-components-page.css'],
  template: `
    <ng-template #sourceNote>
      <aside class="source-note" [attr.lang]="locale">
        <div class="source-copy">
          <span class="source-title" i18n="@@ionicComponentSourceTitle">From the official Ionic Docs</span>
          <span i18n="@@ionicComponentDemoCredit">Live demos use WebView Native UI themes.</span>
        </div>
        <a [href]="officialUrl()"><span i18n="@@ionicComponentOriginal">View original</span><span aria-hidden="true">↗</span></a>
      </aside>
    </ng-template>
    @if (entry(); as item) {
      <div class="setup-layout" [attr.lang]="articleLocale">
        <header class="setup-header"><ng-container [ngTemplateOutlet]="sourceNote" /><a class="guide-kind" routerLink="/components">Components</a><h1>{{ item.title }}</h1></header>
        <nav class="setup-toc" [attr.aria-label]="contentsLabel"><p>{{ contentsLabel }}</p><ol>
          @for (b of blocks(); track $index) { @if (b.kind==='heading' && b.level===2) {
            <li><a [href]="path()+'#'+b.id">{{ b.text }}</a></li>
          } }
        </ol></nav>
        <article class="docs-page-article znc min-w-0">
          @for (b of blocks(); track $index) {
            @switch (b.kind) {
              @case ('html') { <div [innerHTML]="b.html"></div> }
              @case ('heading') {
                @switch (b.level) {
                  @case (2) {<h2 [id]="b.id">{{ b.text }}</h2>}
                  @case (3) {<h3 [id]="b.id">{{ b.text }}</h3>}
                  @default {<h4 [id]="b.id">{{ b.text }}</h4>}
                }
              }
              @case ('tabs') {<app-ionic-article-tabs [group]="b"/>}
              @case ('demo') {<app-ionic-component-demo [demo]="b"/>}
            }
          }
          <footer><a [href]="source+item.slug+'.mdx'" i18n="@@ionicSourceFile">Source on Ionic Docs</a> · <a href="/assets/ionic-components/LICENSE">Apache 2.0</a> · <a href="/assets/ionic-components/NOTICE.txt" i18n="@@ionicThirdParty">Third-party notices</a></footer>
        </article>
      </div>
    } @else {
      <div class="directory" [attr.lang]="articleLocale"><header class="setup-header">
        <ng-container [ngTemplateOutlet]="sourceNote" />
        <h1>{{ directory.title }}</h1>
        <p>{{ directory.before }}<a routerLink="/components" fragment="api-index">API Index</a>{{ directory.after }}</p>
        </header>
        <ul class="component-cards">
          @for (card of directory.cards; track card.slug) {
            <li [class.featured]="card.featured">
              <a [routerLink]="['/components', card.slug]">
                <img [src]="'/assets/ionic-components'+card.image" alt="" />
                <div><h2>{{ card.title }}</h2><p>{{ card.description }}</p></div>
              </a>
            </li>
          }
        </ul>
        <h2 id="api-index">API Index</h2>
        <input type="search" i18n-aria-label="@@filterIonicComponents" aria-label="Filter components" i18n-placeholder="@@filterIonicComponents" placeholder="Filter components" [value]="query()" (input)="query.set($any($event.target).value)"/>
        <ul class="api-list">@for (item of filtered(); track item.slug) {<li><a [routerLink]="['/components',item.slug]">{{ item.title }}</a></li>}</ul>
      </div>
    }
  `,
})
export class IonicComponentsPage {
  readonly #locale = inject(LOCALE_ID);
  readonly articleLocale = this.#locale.split('-')[0] === 'ja' ? 'ja' : 'en';
  readonly directory = this.articleLocale === 'ja' ? japaneseDirectory : directory;
  readonly catalog = this.articleLocale === 'ja' ? japaneseCatalog : catalog;
  readonly contentsLabel = $localize`:@@onThisPage:On this page`;
  readonly query = signal('');
  readonly filtered = computed(() => this.catalog.filter(item => item.title.toLowerCase().includes(this.query().trim().toLowerCase())));
  readonly source = 'https://github.com/ionic-team/ionic-docs/blob/'+(this.articleLocale === 'ja' ? japaneseRevision : revision)+'/docs/api/';
  readonly #data = toSignal(inject(ActivatedRoute).data);
  readonly entry = computed(() => this.catalog.find(e=>e.slug===this.#data()?.['slug']));
  protected readonly locale = this.#locale;
  readonly officialUrl = computed(() => 'https://ionicframework.com/docs/' + (this.articleLocale === 'ja' ? 'ja/' : '') + (this.entry() ? 'api/' + this.entry()!.slug : 'components'));
  readonly path = computed(() => localizedPublicPath(this.#locale,'/components'+(this.entry()?'/'+this.entry()!.slug:'')));
  readonly blocks = computed(() => {
    const articlePath = this.path();
    const directoryPath = localizedPublicPath(this.#locale, '/components');
    // A fragment in generated HTML otherwise resolves against the site's <base>.
    const localizeLinks = (html: string) => html.replace(
      /(<a\b[^>]*?\shref=")(#|\/components\/)/gi,
      (_, start: string, target: string) => start + (target === '#' ? articlePath + '#' : directoryPath + '/'),
    );
    const blocks = (this.#data()?.['blocks'] ?? []) as Block[];
    return blocks.map(block => {
      if (block.kind === 'html') return { ...block, html: localizeLinks(block.html) };
      if (block.kind === 'tabs') return {
        ...block,
        panels: block.panels.map(panel => ({ ...panel, html: localizeLinks(panel.html) })),
      };
      return block;
    });
  });
  readonly #seo = inject(SeoService);
  constructor() {
    effect(() => {
      const entry = this.entry();
      const path = entry ? '/components/' + entry.slug : '/components';
      const ja = this.articleLocale === 'ja';
      const section = ja ? 'Ionic コンポーネント' : 'Ionic Components';
      const title = entry
        ? entry.title + (ja ? ' の使い方と API | Ionic コンポーネント' : ' API and Usage | Ionic Components')
        : section + (ja ? '一覧とテーマプレビュー' : ' Directory and Theme Previews');
      const description = entry
        ? entry.description.trim() || (ja ? entry.title + ' の使い方と API を確認できます。' : 'Explore the ' + entry.title + ' API and usage in Ionic apps.')
        : ja ? 'Ionic コンポーネントを探して、API と使用例を確認し、iOS と Material Design のテーマをブラウザーで比較できます。'
        : 'Find Ionic components, explore API references and usage examples, and compare iOS and Material Design themes in browser previews.';
      this.#seo.setPage({
        title, description, path,
        structuredData: docsBreadcrumbStructuredData(this.#locale, [
          { name: 'WebView Native UI', path: '/' },
          { name: section, path: '/components' },
          ...(entry ? [{ name: entry.title, path }] : []),
        ]),
      });
    });
  }
}
