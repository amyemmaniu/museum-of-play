import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import zod from 'astro/zod';

// Each blog post is a Markdown file in src/content/blog/
const blog = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
	schema: ({ image }) =>
		zod.object({
			title: zod.string(),
			description: zod.string(), // meta description for search results and link previews; 120-160 characters
			date: zod.coerce.date(),
			author: zod.string(), // shown as "By: <author>" under the date
			category: zod.string().optional(), // drives the Category filter
			keywords: zod.array(zod.string()).default([]), // extra words the search box matches, besides the title
			// At least one image is required; the first one is the BlogPostCard image
			images: zod.array(zod.object({ src: image(), alt: zod.string() })).min(1),
		}),
});

// Each exhibit or event on view is a Markdown file in src/content/on-view/
const onView = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/on-view' }),
	schema: ({ image }) =>
		zod.object({
			title: zod.string(),
			description: zod.string(), // meta description for search results and link previews; 120-160 characters
			date: zod.coerce.date(), // start date (used to order the page, newest first)
			endDate: zod.coerce.date().optional(), // leave out for a single day
			permanent: zod.boolean().default(false), // permanent installations show "Permanent Installation"
			category: zod.enum(['Exhibit', 'Event']).default('Exhibit'), // shown as the card's badge; drives the Type filter
			ageGroups: zod.array(zod.string()).default([]), // drives the Age Group filter: "25+", "18 – 24", "12 – 17", "3 – 11"
			keywords: zod.array(zod.string()).default([]), // extra words the search box matches, besides the title
			// At least one image is required; the first one is the ViewCard image
			images: zod.array(zod.object({ src: image(), alt: zod.string() })).min(1),
			// Optional: the image shown at the top of this item's own page.
			// Leave it out and the page shows the images above instead.
			banner: zod.object({ src: image(), alt: zod.string() }).optional(),
		}),
});

export const collections = { blog, 'on-view': onView };
