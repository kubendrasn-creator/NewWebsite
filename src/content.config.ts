// src/content.config.ts
// The single content layer for the redesign. Everything the owner may edit lives
// in src/content/ as YAML or Markdown — never hard-coded in components.
//
// Two kinds of content:
//  (a) Draft copy written from confirmed facts → plain strings, status: draft
//  (b) Things that would otherwise be invented → "[NEEDS INPUT: what, how long]"
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { file, glob } from 'astro/loaders';

const cta = z.object({ label: z.string(), href: z.string() });
const status = z.enum(['draft', 'approved']).default('draft');
const meta = z.object({ title: z.string(), description: z.string() });
const item = z.object({ title: z.string(), text: z.string() });
const header = z.object({ eyebrow: z.string(), heading: z.string(), intro: z.string().optional() });
const faq = z.object({ q: z.string(), a: z.string() });
const closing = z.object({ heading: z.string(), text: z.string() });

const company = defineCollection({
  loader: file('src/content/company.yaml'),
  schema: z.object({
    name: z.string(),
    legalName: z.string(),
    tagline: z.string(),
    founded: z.number().int(),
    metaDescription: z.string(),
    phones: z.array(z.object({ region: z.string(), short: z.string(), number: z.string(), tel: z.string() })),
    emails: z.array(z.object({ label: z.string(), address: z.string().email() })),
    offices: z.array(z.object({ city: z.string(), country: z.string(), lines: z.array(z.string()), postalCode: z.string() })),
    social: z.array(z.object({ name: z.string(), url: z.string().url() })),
    engagementModels: z.array(z.object({ name: z.string(), summary: z.string(), bestFor: z.string() })),
  }),
});

const home = defineCollection({
  loader: file('src/content/home.yaml'),
  schema: z.object({
    status,
    meta,
    hero: z.object({
      eyebrow: z.string(),
      headline: z.string(),
      emphasis: z.string(),
      subhead: z.string(),
      primary: cta,
      secondary: cta,
    }),
    proof: z.object({ stats: z.array(z.object({ value: z.string(), label: z.string() })) }),
    services: header.extend({ intro: z.string(), allLabel: z.string() }),
    why: header.extend({
      intro: z.string(),
      items: z.array(z.object({ name: z.string(), title: z.string(), text: z.string() })),
    }),
    process: header.extend({
      intro: z.string(),
      deliverableLabel: z.string(),
      steps: z.array(z.object({ name: z.string(), text: z.string(), deliverable: z.string() })),
      link: cta,
    }),
    cta: closing,
  }),
});

// ── Service signature modules: one visual section unique to each service ──────
const signature = z.discriminatedUnion('type', [
  header.extend({
    type: z.literal('migration'),
    beforeLabel: z.string(),
    afterLabel: z.string(),
    before: z.array(z.string()).min(2),
    after: z.array(z.string()).min(2),
    steps: z.array(item).min(3),
  }),
  header.extend({
    type: z.literal('lifecycle'),
    ownLabel: z.string(),
    stages: z.array(z.object({ name: z.string(), summary: z.string(), weOwn: z.array(z.string()).min(2) })).min(3),
  }),
  header.extend({
    type: z.literal('platforms'),
    examplesLabel: z.string(),
    tiles: z.array(item.extend({ examples: z.array(z.string()).min(2) })).min(3),
  }),
  header.extend({ type: z.literal('layers'), layers: z.array(item).min(3) }),
  header.extend({ type: z.literal('pipeline'), stages: z.array(item).min(3) }),
  header.extend({
    type: z.literal('data-journey'),
    sourcesLabel: z.string(),
    sources: z.array(z.string()).min(2),
    pipeline: item,
    dashboard: z.object({ label: z.string(), note: z.string(), panels: z.array(z.string()).min(2) }),
  }),
]);

const services = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/services' }),
  schema: z.object({
    status,
    order: z.number().int(),
    title: z.string(),
    shortTitle: z.string(),
    subtitle: z.string(),
    featured: z.boolean().default(false),
    summary: z.string(),
    fit: z.string(),
    hero: z.object({ headline: z.string(), subhead: z.string() }),
    problem: header.extend({ items: z.array(item).min(2).max(3) }),
    approach: header.extend({ items: z.array(item).min(3).max(5) }),
    signature,
    // Only for questions that apply to this service alone; general ones live on /how-we-work/.
    faqs: z.array(faq).min(2).optional(),
    relatedWork: z
      .object({ title: z.string(), metric: z.object({ value: z.string(), label: z.string() }), industry: z.string() })
      .optional(),
    meta,
  }),
});

// ── Inner pages: one YAML file each in src/content/pages/ ─────────────────────
const page = <S extends z.ZodRawShape>(name: string, shape: S) =>
  defineCollection({
    loader: file(`src/content/pages/${name}.yaml`),
    schema: z.object({ status, meta, hero: header }).extend(shape),
  });

const servicesIndex = page('services', {
  fitLabel: z.string(),
  cta: closing,
});

const howWeWork = page('how-we-work', {
  delivery: header.extend({ items: z.array(item).min(2) }),
  engagement: header.extend({ bestForLabel: z.string() }),
  faq: header.extend({ groups: z.array(z.object({ topic: z.string(), items: z.array(faq).min(1) })).min(1) }),
  cta: closing,
});

const industries = page('industries', {
  servicesLabel: z.string(),
  problemsLabel: z.string(),
  sectors: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        summary: z.string(),
        problems: z.array(z.string()).min(2),
        services: z.array(z.string()).min(1),
      }),
    )
    .min(1),
  more: closing,
});

const about = page('about', {
  story: header.extend({ paragraphs: z.array(z.string()).min(1) }),
  audience: header.extend({ items: z.array(item.extend({ service: z.string() })).min(2) }),
  where: header.extend({ text: z.string(), officeLabel: z.string(), phoneLabel: z.string() }),
  cta: closing,
});

const careers = page('careers', {
  reasons: header.extend({ items: z.array(item).min(3) }),
  cv: closing.extend({ button: z.string() }),
});

const contact = page('contact', {
  form: z.object({ heading: z.string(), intro: z.string(), privacy: z.string() }),
  direct: z.object({ heading: z.string(), phonesLabel: z.string(), emailsLabel: z.string(), officeLabel: z.string() }),
});

const notFound = page('not-found', {
  links: z.array(z.object({ label: z.string(), href: z.string(), style: z.enum(['solid', 'ghost']) })).min(1),
});

// ── Shared interface copy: navigation, buttons, form labels and messages ─────
const ui = defineCollection({
  loader: file('src/content/ui.yaml'),
  schema: z.object({
    nav: z.object({
      services: z.string(),
      allServices: z.string(),
      items: z.array(z.object({ label: z.string(), href: z.string() })),
      startProject: cta,
      openMenu: z.string(),
      closeMenu: z.string(),
      home: z.string(),
    }),
    footer: z.object({
      blurb: z.string(),
      servicesHeading: z.string(),
      companyHeading: z.string(),
      contactHeading: z.string(),
      companyLabel: z.string(),
      officeLabel: z.string(),
      rights: z.string(),
    }),
    cta: z.object({ primary: cta, sideEyebrow: z.string(), engagementNote: cta }),
    cards: z.object({ featuredEyebrow: z.string(), cta: z.string() }),
    service: z.object({
      breadcrumbServices: z.string(),
      secondaryCta: z.string(),
      faqHeading: z.string(),
      relatedHeading: z.string(),
      nextLabel: z.string(),
    }),
    form: z.object({
      name: z.string(),
      email: z.string(),
      subject: z.string(),
      message: z.string(),
      required: z.string(),
      submit: z.string(),
      submitting: z.string(),
      successTitle: z.string(),
      successText: z.string(),
      mailtoTitle: z.string(),
      mailtoText: z.string(),
      again: z.string(),
      errorMissing: z.string(),
      errorFailed: z.string(),
      errorNetwork: z.string(),
      mailSubject: z.string(),
    }),
    copy: z.object({ label: z.string(), done: z.string() }),
  }),
});

export const collections = { company, home, services, servicesIndex, howWeWork, industries, about, careers, contact, notFound, ui };
