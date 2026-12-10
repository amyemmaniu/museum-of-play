// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { fileURLToPath } from 'node:url';

// Absolute path to shared SCSS variables, with forward slashes so Sass accepts it on Windows
const variablesPath = fileURLToPath(new URL('./src/styles/variables.scss', import.meta.url)).replace(/\\/g, '/');
// Same for the shared SCSS mixins
const mixinsPath = fileURLToPath(new URL('./src/styles/mixins.scss', import.meta.url)).replace(/\\/g, '/');

// https://astro.build/config
export default defineConfig({
	site: 'https://museum-of-play.amyemmaniu.workers.dev',
	// Every page lives at one address, with a trailing slash (/blog/), so internal links, canonicals and the sitemap all agree
	trailingSlash: 'always',
	// Writes sitemap-index.xml and sitemap-0.xml at build time, listing every page, so new pages are added on their own
	integrations: [sitemap({ filter: (page) => !page.endsWith('/404/') })],
	vite: {
		css: {
			preprocessorOptions: {
				scss: {
					// Makes every variable and mixin available for all SCSS files and <style lang="scss"> blocks
					additionalData: `@use "${variablesPath}" as *;\n@use "${mixinsPath}" as *;\n`,
				},
			},
		},
	},
});
