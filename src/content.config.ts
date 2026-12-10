// src/content.config.ts
// The single content layer for the redesign (plan §4). Everything the owner may
// edit lives in src/content/ as YAML or Markdown — never in components.
//
// Two kinds of content:
//  (a) Draft copy written from confirmed facts → plain strings, status: draft
//  (b) Things that would otherwise be invented → "[NEEDS INPUT: what, how long]"
import { defineCollection, z } from 'astro:content';
import { file, glob } from 'astro/loaders';

const cta = z.object({ label: z.string(), href: z.string() });
const status = z.enum(['draft', 'approved']).default('draft');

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
    legal: z.object({ cin: z.string(), gstin: z.string(), registeredOffice: z.string() }),
    engagementModels: z.array(z.object({ name: z.string(), summary: z.string(), bestFor: z.string() })),
  }),
});

const home = defineCollection({
  loader: file('src/content/home.yaml'),
  schema: z.object({
    status,
    meta: z.object({ title: z.string(), description: z.string() }),
    hero: z.object({
      eyebrow: z.string(),
      headline: z.string(),
      emphasis: z.string(),
      subhead: z.string(),
      primary: cta,
      secondary: cta,
    }),
    proof: z.object({
      logosLabel: z.string(),
      logos: z.array(z.object({ name: z.string(), src: z.string().optional() })),
      stats: z.array(z.object({ value: z.string(), label: z.string() })),
    }),
    services: z.object({ eyebrow: z.string(), heading: z.string(), intro: z.string() }),
    why: z.object({
      eyebrow: z.string(),
      heading: z.string(),
      intro: z.string(),
      items: z.array(z.object({ name: z.string(), title: z.string(), text: z.string() })),
    }),
    process: z.object({
      eyebrow: z.string(),
      heading: z.string(),
      intro: z.string(),
      steps: z.array(z.object({ name: z.string(), text: z.string(), deliverable: z.string() })),
      link: cta,
    }),
    industries: z.object({
      eyebrow: z.string(),
      heading: z.string(),
      intro: z.string(),
      items: z.array(z.object({ name: z.string(), text: z.string() })),
    }),
    tech: z.object({
      eyebrow: z.string(),
      heading: z.string(),
      intro: z.string(),
      groups: z.array(z.object({ name: z.string(), items: z.array(z.string()) })),
    }),
    work: z.object({
      eyebrow: z.string(),
      heading: z.string(),
      intro: z.string(),
      items: z.array(
        z.object({
          title: z.string(),
          client: z.string(),
          industry: z.string(),
          service: z.string(),
          metric: z.object({ value: z.string(), label: z.string() }),
          image: z.string(),
        }),
      ),
    }),
    testimonials: z.object({
      eyebrow: z.string(),
      items: z.array(z.object({ quote: z.string(), name: z.string(), role: z.string(), company: z.string() })),
    }),
    cta: z.object({ heading: z.string(), text: z.string(), primary: cta }),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/services' }),
  schema: z.object({
    status,
    order: z.number().int(),
    title: z.string(),
    shortTitle: z.string(),
    featured: z.boolean().default(false),
    outcome: z.string(),
    summary: z.string(),
    challenges: z.array(z.string()).min(1),
    deliverables: z.array(z.object({ title: z.string(), text: z.string() })).min(1),
    tech: z.array(z.string()).default([]),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    relatedWork: z
      .object({ title: z.string(), metric: z.object({ value: z.string(), label: z.string() }), industry: z.string() })
      .optional(),
    meta: z.object({ title: z.string(), description: z.string() }),
  }),
});

export const collections = { company, home, services };
