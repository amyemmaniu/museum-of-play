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

// Each object in the museum's collection is a Markdown file in src/content/collections/
const collectionItems = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/collections' }),
	schema: ({ image }) =>
		zod.object({
			title: zod.string(),
			image: image(), // shown on the ItemCard
			'image-alt': zod.string(), // describes the image for screen readers
			status: zod.enum(['On display', 'View by appointment']), // shown on the ItemCard; drives the On display / View by appointment toggles
			category: zod.string(), // drives the Category filter: "Toys", "Board Games", "Card Games", "Video Games"
			'place-of-origin': zod.string(), // drives the Place of Origin filter
			creator: zod.string(), // shown on the ItemCard; drives the Creator filter
			date: zod.string(), // year (or other date text) the object was made; drives the Dates filter
			dimensions: zod.array(zod.string()).default([]), // e.g. "Width: 8.5 in."
			'accession-number': zod.string(), // the museum's catalog number, e.g. "2026.0001"
			'record-url': zod.string().nullish(), // optional link to the full catalog record
		}),
});

export const collections = { blog, 'on-view': onView, collections: collectionItems };
