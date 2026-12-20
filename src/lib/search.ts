import { Item } from './types';

/** Case-insensitive substring match; works for Thai, which has no spaces between words. */
export function searchItems(items: Item[], q: string): Item[] {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return items.filter((i) => {
    const hay = [i.title, i.summary, i.text, i.tags.join(' '), i.fileName].join(' ').toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
}
