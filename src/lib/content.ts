import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export async function getPage(id: string) {
  const page = await getEntry('pages', id);
  if (!page) throw new Error(`Missing page: src/content/pages/${id}.md`);
  return page;
}

/** Published work only. Unpublished entries stay in the repo but are not listed. */
export async function getWork(): Promise<CollectionEntry<'work'>[]> {
  const entries = await getCollection('work', ({ data }) => data.published);
  return entries.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

export async function getOffers(): Promise<CollectionEntry<'offers'>[]> {
  const offers = await getCollection('offers');
  return offers.sort((a, b) => a.data.order - b.data.order);
}
