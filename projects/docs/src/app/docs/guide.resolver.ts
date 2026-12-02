import { inject, LOCALE_ID } from '@angular/core';
import type { ResolveFn } from '@angular/router';
import { resolveDocsLocale } from '../../../../../shared/docs-locales';
import type { GUIDE_CHAPTERS } from '../../../../../shared/guide-navigation';
import { guideLoaders } from '../generated/guide-content.generated';
import type { GuideContent } from './guide-article';

export const guideResolver: ResolveFn<GuideContent> = async (route) => {
  const chapter = route.data['chapter'] as (typeof GUIDE_CHAPTERS)[number]['id'];
  const guides = await guideLoaders[resolveDocsLocale(inject(LOCALE_ID))]();
  return guides[chapter];
};
