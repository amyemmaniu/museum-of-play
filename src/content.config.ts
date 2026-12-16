// Schemas for content collections

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import zod from 'astro/zod';
import { collectionPath } from './scripts/collection-url';

// Each blog post in src/content/blog/
const blog = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
	schema: ({ image }) =>
		zod.object({
			title: zod.string(),
			description: zod.string(), // meta description for search results and link previews; 120-160 characters
			date: zod.coerce.date(),
			updated: zod.coerce.date().optional(), // when the post was last changed; leave it out if it never was (search engines read it as dateModified)
			author: zod.string(), // shown as "By: <author>" under the date
			category: zod.string().optional(), // drives the Category filter
			keywords: zod.array(zod.string()).default([]), // extra words the search box matches, besides the title
			// Optional: the first one is the BlogPostCard image (the banner is used if there are none)
			images: zod.array(zod.object({ src: image(), alt: zod.string() })).default([]),
			// Optional: the image shown at the top of this post's own page.
			// Leave it out and the page shows the images above instead.
			banner: zod.object({ src: image(), alt: zod.string() }).optional(),
		}),
});

// Each exhibit or event on view in src/content/on-view/
const onView = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/on-view' }),
	schema: ({ image }) =>
		zod.object({
			title: zod.string(),
			description: zod.string(), // meta description for search results and link previews; 120-160 characters
			date: zod.coerce.date(), // start date (used to order the page, newest first)
			endDate: zod.coerce.date().optional(),
			permanent: zod.boolean().default(false),
			category: zod.enum(['Exhibit', 'Event']).default('Exhibit'),
			ageGroups: zod.array(zod.string()).default([]), // drives the Age Group filter: "25+", "18 – 24", "12 – 17", "3 – 11"
			keywords: zod.array(zod.string()).default([]), // extra words the search box matches, besides the title
			// Optional: the first one is the ViewCard image (the banner is used if there are none)
			images: zod.array(zod.object({ src: image(), alt: zod.string() })).default([]),
			// Optional: the image shown at the top of this item's own page.
			// Leave it out and the page shows the images above instead.
			banner: zod.object({ src: image(), alt: zod.string() }).optional(),
		}),
});

// Each object in the museum's collection in src/content/collections/
const collectionItems = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/collections' }),
	schema: ({ image }) =>
		zod.object({
			title: zod.string(),
			image: image(), // shown on the ItemCard
			'image-alt': zod.string(),
			status: zod.string(), // shown on the ItemCard; "On display" and "View by appointment" drive the toggles
			category: zod.string(), // drives the Category filter: "Toys", "Board Games", "Card Games", "Video Games"
			'place-of-origin': zod.string(),
			creator: zod.string(),
			date: zod.string(), // year (or other date text) the object was made; drives the Dates filter
			dimensions: zod.array(zod.string()).default([]),
			'accession-number': zod.string(),
			'record-url': zod.string().nullish(), // leave out to use the object's own address; a value here overrides it
		}).transform((data) => ({
			...data,
			// Every object ends up with a record-url: the site address plus /collections/<title as a slug>
			'record-url': data['record-url'] || new URL(collectionPath(data.title), import.meta.env.SITE).href,
		})),
});

// Each card in the carousels on the Support page, in src/content/support-cards/
const supportCards = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/support-cards' }),
	schema: ({ image }) =>
		zod.object({
			group: zod.enum(['areas-that-benefit', 'gifts-in-action']), // which carousel the card appears in
			order: zod.number(), // position within its carousel; lowest first
			title: zod.string(), // wrap a word in *asterisks* to italicize it
			snippet: zod.union([zod.string(), zod.array(zod.string())]).transform((snippet) => (Array.isArray(snippet) ? snippet : [snippet])), // one paragraph, or a list of paragraphs
			image: image(),
			imageAlt: zod.string(),
			link: zod.string().optional(), // the card's "Read more" address
		}),
});

export const collections = { blog, 'on-view': onView, collections: collectionItems, 'support-cards': supportCards };
