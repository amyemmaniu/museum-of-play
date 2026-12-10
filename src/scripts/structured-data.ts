/* Structured data (JSON-LD) that search engines read to understand a page: what the museum is, where it is, and when it is
open. Each function returns a plain object; Head.astro writes it into the page as <script type="application/ld+json">. */
import logo from '../assets/logo_stacked.svg';
import entranceImage from '../assets/images/explore_collections_board-games.jpg';

const MUSEUM_NAME = 'Museum of Play';
const MUSEUM_ADDRESS = {
	'@type': 'PostalAddress',
	streetAddress: '108 Sablecrest Avenue',
	addressLocality: 'Seattle',
	addressRegion: 'WA',
	postalCode: '98105',
	addressCountry: 'US',
};

// Matches the hours on the Plan Your Visit page
const OPENING_HOURS = [
	{
		'@type': 'OpeningHoursSpecification',
		dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
		opens: '09:00',
		closes: '18:00',
	},
	{
		'@type': 'OpeningHoursSpecification',
		dayOfWeek: ['Saturday', 'Sunday'],
		opens: '10:00',
		closes: '17:00',
	},
];

// The full address of a path on the site, e.g. "/blog/" -> "https://example.com/blog/". Images work too (their .src)
export function absoluteUrl(path: string, site: URL | undefined) {
	return new URL(path, site).href;
}

// The address that names the museum wherever it appears, so search engines can tell it is the same one on every page
function museumId(site: URL | undefined) {
	return `${absoluteUrl('/', site)}#museum`;
}

// The organization that publishes the site (a blog post's publisher has to be an Organization, and a Museum is a Place)
export function organizationData(site: URL | undefined) {
	return {
		'@type': 'Organization',
		'@id': `${absoluteUrl('/', site)}#organization`,
		name: MUSEUM_NAME,
		url: absoluteUrl('/', site),
		logo: absoluteUrl(logo.src, site),
	};
}

export function websiteData(site: URL | undefined) {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: MUSEUM_NAME,
		url: absoluteUrl('/', site),
	};
}

// The museum itself. withHours adds its opening hours (for the Plan Your Visit page)
export function museumData(site: URL | undefined, withHours = false) {
	return {
		'@context': 'https://schema.org',
		'@type': 'Museum',
		'@id': museumId(site),
		name: MUSEUM_NAME,
		url: absoluteUrl('/', site),
		logo: absoluteUrl(logo.src, site),
		image: absoluteUrl(entranceImage.src, site),
		address: MUSEUM_ADDRESS,
		parentOrganization: { '@id': organizationData(site)['@id'] },
		...(withHours ? { openingHoursSpecification: OPENING_HOURS } : {}),
	};
}

/* The museum as the place of an event (no "@context": it sits inside another object). It carries the same @id as museumData,
so every page that mentions the museum points at one entity. */
export function museumPlace(site: URL | undefined) {
	return {
		'@type': 'Museum',
		'@id': museumId(site),
		name: MUSEUM_NAME,
		url: absoluteUrl('/', site),
		address: MUSEUM_ADDRESS,
	};
}

// The trail of breadcrumbs for search results. A crumb with no page of its own (an empty Link) is left out, except the current page.
export function breadcrumbData(crumbs: { Title: string; Link: string }[], currentUrl: URL, site: URL | undefined) {
	const lastIndex = crumbs.length - 1;
	const listed = crumbs.filter((crumb, index) => crumb.Link || index === lastIndex);
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: listed.map((crumb, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: crumb.Title,
			item: crumb.Link ? absoluteUrl(crumb.Link, site) : currentUrl.href,
		})),
	};
}
