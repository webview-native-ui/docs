import { afterNextRender, Component, inject, LOCALE_ID, Injector, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ionicComponentGroups } from './ionic-component-groups';

@Component({
  selector: 'app-ionic-components-navigation',
  imports: [RouterLink, RouterLinkActive],
  styleUrl: './project-navigation.css',
  styles: `
    details + details { margin-top: 14px; }
    summary { display: flex; align-items: center; gap: 10px; padding: 8px 12px; color: #172033; font-size: 14px; font-weight: 600; cursor: pointer; }
    summary::-webkit-details-marker { display: none; }
    summary::before { content: ''; width: 7px; height: 7px; border: solid currentColor; border-width: 0 1.5px 1.5px 0; transform: rotate(-45deg); }
    details[open] > summary::before { transform: rotate(45deg); }
    details a { margin-inline-start: 10px; padding-inline-start: 20px; }
  `,
  template: `
    <div class="project-navigation-heading">
      <button type="button" class="project-navigation-back" (click)="back.emit()">
        <span aria-hidden="true">‹</span><span i18n="@@documentation">Documentation</span>
      </button>
      <div class="project-navigation-title"><p>Components</p></div>
    </div>
    <nav class="project-navigation-pages" aria-label="Components">
      <details open>
        <summary>{{ japanese ? 'はじめ方' : 'Getting Started' }}</summary>
        <a #indexLink routerLink="/components" routerLinkActive="is-active" [routerLinkActiveOptions]="{exact:true}"
          ariaCurrentWhenActive="page" (isActiveChange)="reveal($event, indexLink)">{{ japanese ? 'UIコンポーネント' : 'UI Components' }}</a>
      </details>
      @for (group of groups; track group.label) {
        <details open>
          <summary>{{ japanese ? group.ja : group.label }}</summary>
          @for (slug of group.slugs; track slug) {
            <a #link [routerLink]="['/components', slug]" routerLinkActive="is-active"
              ariaCurrentWhenActive="page" (isActiveChange)="reveal($event, link)">ion-{{ slug }}</a>
          }
        </details>
      }
    </nav>
  `,
})
export class IonicComponentsNavigation {
  readonly japanese = inject(LOCALE_ID).split('-')[0] === 'ja';
  readonly groups = ionicComponentGroups;
  readonly back = output<void>();
  readonly #injector = inject(Injector);
  reveal(active: boolean, link: HTMLAnchorElement) {
    if (active) afterNextRender(() => {
      const section = link.closest('details');
      const list = link.closest('nav');
      if (!section || !list) return;
      // ion-icon belongs to both Icons and Media in the official sidebar.
      if (list.querySelector('[aria-current="page"]') !== link) return;
      section.open = true;
      const row = link.getBoundingClientRect();
      const bounds = list.getBoundingClientRect();
      if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom + 12;
      else if (row.top < bounds.top) list.scrollTop -= bounds.top - row.top + 12;
    }, {injector:this.#injector});
  }
}
