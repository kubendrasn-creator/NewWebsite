// src/lib/content.ts
// Typed accessors for the content layer. They fail the build loudly if an entry
// is missing (the YAML loader only logs parse errors), so a broken edit to a
// content file can never ship a half-empty page.
import { getCollection, getEntry, type CollectionEntry, type CollectionKey } from 'astro:content';

type Single = Exclude<CollectionKey, 'services'>;

const FILES: Record<Single, string> = {
  company: 'company.yaml',
  home: 'home.yaml',
  ui: 'ui.yaml',
  servicesIndex: 'pages/services.yaml',
  howWeWork: 'pages/how-we-work.yaml',
  industries: 'pages/industries.yaml',
  about: 'pages/about.yaml',
  careers: 'pages/careers.yaml',
  contact: 'pages/contact.yaml',
  notFound: 'pages/not-found.yaml',
};

async function required<C extends Single>(collection: C, id: string) {
  const entry = await getEntry(collection, id);
  if (!entry) {
    throw new Error(
      `Content "${collection}" is missing or failed to parse. Check src/content/${FILES[collection]} for a YAML error (indentation, quotes).`,
    );
  }
  return entry.data as CollectionEntry<C>['data'];
}

export const getCompany = () => required('company', 'company');
export const getHome = () => required('home', 'home');
export const getUi = () => required('ui', 'ui');
/** Inner pages: every file in src/content/pages/ has the root key `page:`. */
export const getPage = <C extends Exclude<Single, 'company' | 'home' | 'ui'>>(collection: C) => required(collection, 'page');

export async function getServices() {
  const all = await getCollection('services');
  return all.sort((a, b) => a.data.order - b.data.order);
}

export type Service = CollectionEntry<'services'>;
export type Signature = Service['data']['signature'];
