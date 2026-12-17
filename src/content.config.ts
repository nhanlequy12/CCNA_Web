import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/lessons' }),
  schema: z.object({
    title: z.string(),
    objectiveCode: z.string(),
    objectiveTitleEn: z.string(),
    domainId: z.enum(['stage-0', 'domain-1', 'domain-2', 'domain-3', 'domain-4', 'domain-5']),
    order: z.number(),
    summary: z.string(),
    estimatedMinutes: z.number(),
    labTools: z.array(z.string()),
    keyTerms: z.array(z.string()),
    needsCheck: z.boolean().default(false),
    needsCheckNote: z.string().optional(),
  }),
});

export const collections = { lessons };
