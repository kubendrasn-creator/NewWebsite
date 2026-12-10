// src/lib/content.ts
// Typed accessors for the content layer. They fail the build loudly if an entry
// is missing (the YAML loader only logs parse errors), so a broken edit to a
// content file can never ship a half-empty page.
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

async function required<C extends 'company' | 'home'>(collection: C, id: string) {
  const entry = await getEntry(collection, id);
  if (!entry) {
    throw new Error(
      `Content "${collection}" is missing or failed to parse. Check src/content/${collection}.yaml for a YAML error (indentation, quotes).`,
    );
  }
  return entry.data as CollectionEntry<C>['data'];
}

export const getCompany = () => required('company', 'company');
export const getHome = () => required('home', 'home');

export async function getServices() {
  const all = await getCollection('services');
  return all.sort((a, b) => a.data.order - b.data.order);
}

export type Service = CollectionEntry<'services'>;
