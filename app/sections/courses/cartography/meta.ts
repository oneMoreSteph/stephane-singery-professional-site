// Title and description of each cartography page. The site's metaForPath reads two levels of address, so every page
// starts from its tags (canonical address, link preview) and gets its own title and description.
import type { MetaDescriptor } from 'react-router';
import { metaForPath } from '~/meta';
import { site } from '~/site';
import type { CartographyPage } from './blocks';

export function cartographyMeta(page: CartographyPage): MetaDescriptor[] {
  const title = `${page.block ? `Block ${page.block}, ${page.name}` : page.name} · Systemic cartography | ${site.name}`;
  return metaForPath(page.path).map((tag) => {
    if ('title' in tag) return { title };
    if ('property' in tag && tag.property === 'og:title') return { ...tag, content: title };
    if (
      ('name' in tag && tag.name === 'description') ||
      ('property' in tag && tag.property === 'og:description')
    )
      return { ...tag, content: page.description };
    return tag;
  });
}
