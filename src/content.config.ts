import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Все тексты сайта лежат в src/content/ в YAML-файлах.
 * Здесь описано, какие поля в них ожидаются — сборка упадёт с понятной ошибкой,
 * если в контенте опечатка или не хватает обязательного поля.
 */

const link = z.object({ label: z.string(), href: z.string() });

const settings = defineCollection({
  loader: glob({ pattern: 'settings.yaml', base: './src/content/site' }),
  schema: z.object({
    siteName: z.string(),
    defaultTitle: z.string(),
    defaultDescription: z.string(),
    company: z.string(),
    contacts: z.object({
      navPhone: z.string(),
      email: z.string(),
      phone: z.string(),
      address: z.string(),
    }),
    demoButton: z.string(),
  }),
});

const navigation = defineCollection({
  loader: glob({ pattern: 'navigation.yaml', base: './src/content/site' }),
  schema: z.object({
    items: z.array(
      z.object({
        label: z.string(),
        href: z.string().optional(),
        panel: z
          .object({
            eyebrow: z.string(),
            description: z.string(),
            linksTitle: z.string(),
            links: z.array(link),
          })
          .optional(),
      }),
    ),
  }),
});

const footer = defineCollection({
  loader: glob({ pattern: 'footer.yaml', base: './src/content/site' }),
  schema: z.object({
    columns: z.array(z.object({ title: z.string(), links: z.array(link) })),
    legal: z.array(link),
    backToTop: z.string(),
    copyright: z.string(),
    madeBy: z.string(),
  }),
});

const demoForm = defineCollection({
  loader: glob({ pattern: 'demo-form.yaml', base: './src/content/site' }),
  schema: z.object({
    title: z.string(),
    endpoint: z.string(),
    method: z.enum(['POST', 'GET']).default('POST'),
    fields: z.array(
      z.object({
        name: z.string(),
        type: z.enum(['text', 'email', 'tel', 'textarea']),
        label: z.string(),
        placeholder: z.string().default(''),
        required: z.boolean().default(false),
        autocomplete: z.string().optional(),
      }),
    ),
    consent: z.string(),
    submit: z.string(),
    sending: z.string(),
    success: z.object({ title: z.string(), text: z.string() }),
    error: z.object({ text: z.string() }),
    validation: z.object({
      required: z.string(),
      email: z.string(),
      phone: z.string(),
      consent: z.string(),
    }),
    closeLabel: z.string(),
  }),
});

export const collections = { settings, navigation, footer, demoForm };
